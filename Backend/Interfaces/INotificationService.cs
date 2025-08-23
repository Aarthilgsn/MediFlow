using MediFlowN.Models;

namespace MediFlowN.Interfaces
{
    public interface INotificationService
    {
        Task<Notifications> CreateAsync(string recipientUsername, string title, string message, string? link = null);
        Task<List<Notifications>> GetForUserAsync(string recipientUsername, bool onlyUnread = false);
        Task MarkReadAsync(int notificationId, string recipientUsername);
    }
}
