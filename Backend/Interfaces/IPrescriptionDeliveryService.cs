using MediFlowN.Models.DTOs;

namespace MediFlowN.Interfaces
{
    public interface IPrescriptionDeliveryService
    {
        /// <summary>
        /// Sends a prescription email to the patient for a given appointment,
        /// and stores a notification for the patient.
        /// </summary>
        Task SendPrescriptionEmailAsync(int appointmentId, SendPrescriptionEmailDTO dto, string doctorUsername);
    }
}
