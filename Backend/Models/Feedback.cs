using System;
using System.ComponentModel.DataAnnotations;

namespace MediFlowN.Models
{
    public class Feedback
    {
        [Key]
        public int FeedbackId { get; set; }

        [Required]
        [StringLength(500)]
        public string Comments { get; set; }

        [Range(1, 5)]
        public int Rating { get; set; } // 1 to 5 rating

        [Required]
        public string Username { get; set; }
        public DateTime CreatedAt { get; set; } = DateTime.Now;
    }
}
