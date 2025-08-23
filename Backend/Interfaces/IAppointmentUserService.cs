
using MediFlowN.Models;

namespace MediFlowN.Interfaces
{
    public interface IAppointmentUserService
    {
        public Task<Appointments> GetAppointment(int id);
    }
}