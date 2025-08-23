using MediFlowN.Contexts;
using MediFlowN.Interfaces;
using MediFlowN.Models;
using Microsoft.EntityFrameworkCore;

namespace MediFlowN.Repositories
{
    public class NotificationRepository : IRepository<int, Notifications>
    {
        private readonly RequestTrackerContext _context;

        public NotificationRepository(RequestTrackerContext context)
        {
            _context = context;
        }

        public async Task<Notifications> Add(Notifications item)
        {
            _context.Notifications.Add(item);
            _context.SaveChanges();
            return item;
        }

        public async Task<Notifications?> Delete(int key)
        {
            var n = await GetAsync(key);
            if (n != null)
            {
                _context.Notifications.Remove(n);
                _context.SaveChanges();
                return n;
            }
            return null;
        }

        public async Task<List<Notifications>> GetAsync()
        {
            return await _context.Notifications
                .OrderByDescending(n => n.CreatedAt)
                .ToListAsync();
        }

        public async Task<Notifications?> GetAsync(int key)
        {
            return await _context.Notifications
                .FirstOrDefaultAsync(n => n.NotificationId == key);
        }

        public async Task<Notifications> Update(Notifications item)
        {
            _context.Notifications.Update(item);
            _context.SaveChanges();
            return item;
        }
    }
}
