using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace MediFlowN.Models
{
    public class Notifications
    {
        [Key]
        public int NotificationId { get; set; }

        // We link directly to Users by Username 
       
        public string? RecipientUsername { get; set; }

        [Required]
        [MaxLength(120)]
        public string Title { get; set; } = string.Empty;

        [Required]
        [MaxLength(500)]
        public string Message { get; set; } = string.Empty;

        public string? Link { get; set; } // e.g. /prescriptions/xyz

        public bool IsRead { get; set; } = false;

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
       

    }
}
