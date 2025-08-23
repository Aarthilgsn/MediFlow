using MediFlowN.Interfaces;
using MediFlowN.Models;
using Microsoft.EntityFrameworkCore;
using MediFlowN.Contexts;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace MediFlowN.Repositories
{
    public class FeedbackRepository : IFeedbackRepository
    {
        private readonly RequestTrackerContext _context;

        public FeedbackRepository(RequestTrackerContext context)
        {
            _context = context;
        }

        public async Task<Feedback> AddFeedbackAsync(Feedback feedback)
        {
            _context.Feedbacks.Add(feedback);
            await _context.SaveChangesAsync();
            return feedback;
        }

        public async Task<IEnumerable<Feedback>> GetAllFeedbacksAsync()
        {
            return await _context.Feedbacks.ToListAsync();
        }
    }
}
