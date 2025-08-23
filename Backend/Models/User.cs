using MediFlowN.Models;
using System.ComponentModel.DataAnnotations;
using System.Numerics;

namespace MediFlowN.Models
{
    public class User
    {
        [Key]

        [Required]
        public string Username { get; set; }

        [Required]
        public byte[] Password { get; set; }
        public string? Role { get; set; }
        public byte[]? Key { get; set; }

        //  NEW: email for notifications / login recovery
        [EmailAddress]
        public string? Email { get; set; }


        public Patients? Patient { get; set; }

        public Doctors? Doctors { get; set; }
        public bool IsDeleted { get; set; } = false;

    }
}