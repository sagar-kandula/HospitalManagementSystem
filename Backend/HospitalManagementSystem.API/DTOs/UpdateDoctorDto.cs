using System.ComponentModel.DataAnnotations;

namespace HospitalManagementSystem.API.DTOs
{
    public class UpdateDoctorDto
    {
        public int DoctorId { get; set; }

        [Required] 
        public string Name { get; set; } = string.Empty;

        [Required] 
        public string Specialization { get; set; } = string.Empty;

        [Range(0, 60)]
        public int Experience { get; set; }

        [Required] 
        public string Phone { get; set; } = string.Empty;

        [Required]
        [EmailAddress]
        public string Email { get; set; } = string.Empty;

    }
}
