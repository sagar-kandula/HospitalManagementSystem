namespace HospitalManagementSystem.API.Models
{
    public class Appointment
    {
        public int AppointmentId { get; set; }
        public int PatientId { get; set;  }
        public int DoctorId { get; set; }
        public DateTime AppointmentDate { get; set; }
        public TimeSpan AppointmentTime { get; set; }
        public string Status { get; set; } = string.Empty;
    }
}
