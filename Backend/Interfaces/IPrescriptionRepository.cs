
using MediFlowN.Models;

namespace MediFlowN.Interfaces
{
    public interface IPrescriptionRepository
    {
        public Task<List<Prescriptions>> GetByRecordIdAsync(int recordId);
    }
}