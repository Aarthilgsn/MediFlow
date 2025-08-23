using MediFlowN.Models;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace MediFlowN.Interfaces
{
    public interface IFeedbackRepository
    {
        Task<Feedback> AddFeedbackAsync(Feedback feedback);
        Task<IEnumerable<Feedback>> GetAllFeedbacksAsync();
    }
}
