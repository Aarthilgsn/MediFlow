using MediFlowN.Interfaces;
using MediFlowN.Models;
using MediFlowN.Repositories;
using MediFlowN.Contexts;
using Microsoft.EntityFrameworkCore;

namespace MediFlowN.Services
{
    public class NotificationService : INotificationService
    {
        private readonly IRepository<int, Notifications> _repo;
        private readonly RequestTrackerContext _ctx;

        public NotificationService(IRepository<int, Notifications> repo, RequestTrackerContext ctx)
        {
            _repo = repo;
            _ctx = ctx;
        }

        public async Task<Notifications> CreateAsync(string recipientUsername, string title, string message, string? link = null)
        {
            var n = new Notifications
            {
                RecipientUsername = recipientUsername,
                Title = title,
                Message = message,
                Link = link
            };
            return await _repo.Add(n);
        }

        public async Task<List<Notifications>> GetForUserAsync(string recipientUsername, bool onlyUnread = false)
        {
            var q = _ctx.Notifications.AsQueryable()
                       .Where(n => n.RecipientUsername == recipientUsername);
            if (onlyUnread) q = q.Where(n => !n.IsRead);
            return await q.OrderByDescending(n => n.CreatedAt).ToListAsync();
        }

        public async Task MarkReadAsync(int notificationId, string recipientUsername)
        {
            var n = await _repo.GetAsync(notificationId);
            if (n == null || !string.Equals(n.RecipientUsername, recipientUsername, StringComparison.OrdinalIgnoreCase))
                return;

            n.IsRead = true;
            await _repo.Update(n);
        }
    }
}

