using System;
using System.Linq;
using System.Collections.Generic;
using System.Security.Claims;
using System.Threading.Tasks;
using MediFlowN.Contexts;
using MediFlowN.Interfaces;
using MediFlowN.Models;
using MediFlowN.Models.DTOs;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Cors;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using QuestPDF.Fluent;
using QuestPDF.Helpers;
using QuestPDF.Infrastructure;

namespace MediFlowN.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [EnableCors("ReactPolicy")]
    public class PrescriptionController : ControllerBase
    {
        private readonly IPrescriptionService _prescriptionService;
        private readonly IPrescriptionDeliveryService _delivery;
        private readonly RequestTrackerContext _ctx;
        public PrescriptionController(IPrescriptionService prescriptionService, IPrescriptionDeliveryService delivery, RequestTrackerContext ctx)
        {
            _delivery = delivery;
            _prescriptionService = prescriptionService;
            _ctx = ctx;
        }

        // NEW: Doctor sends prescription email for a specific appointment
        [Authorize(Roles = "Doctor")]
        [HttpPost("{appointmentId:int}/email")]
        public async Task<IActionResult> SendPrescriptionEmail([FromRoute] int appointmentId, [FromBody] SendPrescriptionEmailDTO dto)
        {
            // Try to read the username from token claims
            var username = User?.Claims?.FirstOrDefault(c =>
                c.Type == ClaimTypes.Name || c.Type == "unique_name" || c.Type == ClaimTypes.NameIdentifier)?.Value;

            if (string.IsNullOrWhiteSpace(username))
                return Unauthorized("Username not present in token.");

            await _delivery.SendPrescriptionEmailAsync(appointmentId, dto, username);
            return Ok(new { message = "Prescription emailed to patient and notification stored." });
        }

        // Secure download endpoint - regenerates PDF on demand
        [Authorize]
        [HttpGet("{appointmentId:int}/pdf")]
        public async Task<IActionResult> DownloadPrescriptionPdf([FromRoute] int appointmentId)
        {
            // 1) load appointment
            var appt = await _ctx.Appointments
                .AsNoTracking()
                .FirstOrDefaultAsync(a => a.AppointmentId == appointmentId);

            if (appt == null)
                return NotFound("Appointment not found.");

            // 2) caller username (try a few common claim names)
            var username = User?.FindFirst(ClaimTypes.NameIdentifier)?.Value
                       ?? User?.FindFirst(ClaimTypes.Name)?.Value
                       ?? User?.FindFirst("unique_name")?.Value
                       ?? User?.FindFirst("name")?.Value;

            if (string.IsNullOrWhiteSpace(username))
                return Unauthorized();

            // 3) load doctor & patient linked to appointment
            var doctor = await _ctx.Doctors
                .AsNoTracking()
                .FirstOrDefaultAsync(d => d.DoctorId == appt.DoctorId);

            var patient = await _ctx.Patients
                .AsNoTracking()
                .FirstOrDefaultAsync(p => p.PatientId == appt.PatientId);

            // 4) only the appointment's doctor OR the appointment's patient can download
            if (!string.Equals(username, doctor?.Username, StringComparison.OrdinalIgnoreCase) &&
                !string.Equals(username, patient?.Username, StringComparison.OrdinalIgnoreCase))
            {
                return Forbid();
            }

            // 5) find the relevant medical record(s) for the appointment
            //    (MedicalRecords.AppointmentId references Appointments.AppointmentId)
            var medicalRecord = await _ctx.MedicalRecords
                .AsNoTracking()
                .Where(m => m.AppointmentId == appointmentId && !m.IsDeleted)
                .OrderByDescending(m => m.RecordId)   // pick latest if more than one
                .FirstOrDefaultAsync();

            if (medicalRecord == null)
                return NotFound("No medical record found for this appointment.");

            // 6) load prescriptions that belong to that medical record (RecordId)
            var prescriptions = await _ctx.Prescriptions
                .AsNoTracking()
                .Where(p => p.RecordId == medicalRecord.RecordId && !p.IsDeleted)
                .ToListAsync();

            if (prescriptions == null || prescriptions.Count == 0)
                return NotFound("No prescription found for this appointment/medical record.");

            // 7) Generate PDF in-memory (QuestPDF) including all prescriptions for that record
            var document = Document.Create(container =>
            {
                container.Page(page =>
                {
                    page.Size(PageSizes.A4);
                    page.Margin(20);

                    page.Header().Text($"Prescription - Appointment #{appointmentId}")
                        .FontSize(18).SemiBold();

                    page.Content().Column(column =>
                    {
                        column.Item().Text($"Patient: {patient?.PatientName} ({patient?.Username})");
                        column.Item().Text($"Doctor: {doctor?.DoctorName} ({doctor?.Username})");
                        column.Item().Text($"Date: {DateTime.UtcNow:dd MMM yyyy HH:mm} UTC");

                        column.Item().Text(string.Empty); // blank line
                        column.Item().Text("Prescription Details").FontSize(14).Bold();

                        var idx = 1;
                        foreach (var pres in prescriptions)
                        {
                            column.Item().Text($"{idx}. Medicine: {pres.Medicine}");
                            column.Item().Text($"   Dosage: {pres.Dosage}");
                            column.Item().Text($"   Instructions: {pres.Instructions}");
                            column.Item().Text(string.Empty);
                            idx++;
                        }

                        column.Item().Text(string.Empty);
                        column.Item().AlignRight().Text("— MediFlow").FontSize(10);
                    });

                    page.Footer().AlignCenter().Text("Generated by MediFlow");
                });
            });

            var pdfBytes = document.GeneratePdf();
            var fileName = $"Prescription_{appointmentId}_{DateTime.UtcNow:yyyyMMddHHmmss}.pdf";

            // 8) return the generated PDF (no disk I/O)
            return File(pdfBytes, "application/pdf", fileName);
        }

        [Authorize(Roles = "Admin,Patient")]
        [Route("ViewAllPrescriptions")]
        [HttpGet]
        public async Task<List<Prescriptions>> GetPrescription()
        {
            var prescriptions = await _prescriptionService.GetPrescriptionList();
            return prescriptions;
        }


        [Authorize(Roles = "Doctor")]
        [Route("AddPrescription")]
        [HttpPost]
        public async Task<Prescriptions> PostMedicalRecord(Prescriptions prescriptions)
        {
            prescriptions = await _prescriptionService.AddPrescription(prescriptions);
            return prescriptions;
        }



        [Authorize(Roles = "Doctor")]
        [Route("/UpdatewholePrescription")]

        [HttpPut]
        public async Task<Prescriptions> UpdatePrescription(Prescriptions prescriptions)
        {
            var prescription = await _prescriptionService.UpdatePrescription(prescriptions);
            return prescription;
        }


        [Authorize]
        [Route("/ViewPrescriptionByRecordId")]

        [HttpGet]
        public async Task<List<Prescriptions>> GetPrescriptionsByRecordId(int recordId)
        {
            var prescriptions = await _prescriptionService.GetPrescriptionsByRecordId(recordId);
            return prescriptions;
        }
    }
}
