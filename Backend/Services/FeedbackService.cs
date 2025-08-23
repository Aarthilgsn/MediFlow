using MediFlowN.Interfaces;
using MediFlowN.Models;
using MediFlowN.Models.DTOs;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace MediFlowN.Services
{
    public class FeedbackService
    {
        private readonly IFeedbackRepository _repository;

        public FeedbackService(IFeedbackRepository repository)
        {
            _repository = repository;
        }

        public async Task<Feedback> AddFeedbackAsync(FeedbackDTO dto, string username)
        {
            var feedback = new Feedback
            {
                Comments = dto.Comments,
                Rating = dto.Rating,
                Username = username,
                CreatedAt = DateTime.Now
            };

            return await _repository.AddFeedbackAsync(feedback);
        }

        public async Task<IEnumerable<Feedback>> GetAllFeedbacksAsync()
        {
            return await _repository.GetAllFeedbacksAsync();
        }
    }
}
