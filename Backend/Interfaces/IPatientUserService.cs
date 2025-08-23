
using MediFlowN.Models;

namespace MediFlowN.Interfaces
{
    public interface IPatientUserService
    {
        public Task<Patients> GetPatient(int id);

    }
}