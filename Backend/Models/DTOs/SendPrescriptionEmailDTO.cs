namespace MediFlowN.Models.DTOs
{
    public class SendPrescriptionEmailDTO
    {
        public string Medicine { get; set; } = string.Empty;
        public string Instructions { get; set; } = string.Empty;
        public string Dosage { get; set; } = string.Empty;

        public string? Notes { get; set; } // optional
    }
}

