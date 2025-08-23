using MediFlowN.Contexts;
using MediFlowN.Interfaces;
using MediFlowN.Models;
using MediFlowN.Services;
using Microsoft.EntityFrameworkCore;
using Moq;
using NUnit.Framework;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace MediFlow.UnitTests
{
    [TestFixture]
    public class NotificationServiceTests
    {
        private RequestTrackerContext _context;
        private Mock<IRepository<int, Notifications>> _repoMock;
        private NotificationService _service;

        [SetUp]
        public void Setup()
        {
            var options = new DbContextOptionsBuilder<RequestTrackerContext>()
                .UseInMemoryDatabase(databaseName: "NotificationTestDb")
                .Options;

            _context = new RequestTrackerContext(options);
            _repoMock = new Mock<IRepository<int, Notifications>>();
            _service = new NotificationService(_repoMock.Object, _context);

            // Seed data
            _context.Notifications.AddRange(new List<Notifications>
            {
                new Notifications { NotificationId = 1, RecipientUsername = "user1", Title = "Hello", Message = "World", IsRead = false },
                new Notifications { NotificationId = 2, RecipientUsername = "user1", Title = "Unread", Message = "Message", IsRead = false },
                new Notifications { NotificationId = 3, RecipientUsername = "user2", Title = "Other", Message = "Not for user1", IsRead = false }
            });
            _context.SaveChanges();
        }

        [TearDown]
        public void TearDown()
        {
            _context.Database.EnsureDeleted();
            _context.Dispose();
        }

        [Test]
        public async Task CreateAsync_Should_Add_New_Notification()
        {
            // Arrange
            var newNotification = new Notifications
            {
                NotificationId = 10,
                RecipientUsername = "newuser",
                Title = "New",
                Message = "Test"
            };

            _repoMock.Setup(r => r.Add(It.IsAny<Notifications>())).ReturnsAsync(newNotification);

            // Act
            var result = await _service.CreateAsync("newuser", "New", "Test");

            // Assert
            Assert.IsNotNull(result);
            Assert.AreEqual("newuser", result.RecipientUsername);
            Assert.AreEqual("New", result.Title);
        }

        [Test]
        public async Task GetForUserAsync_Should_Return_All_For_User()
        {
            // Act
            var result = await _service.GetForUserAsync("user1");

            // Assert
            Assert.AreEqual(2, result.Count);
            Assert.IsTrue(result.All(n => n.RecipientUsername == "user1"));
        }

        [Test]
        public async Task GetForUserAsync_Should_Return_Only_Unread()
        {
            // Act
            var result = await _service.GetForUserAsync("user1", onlyUnread: true);

            // Assert
            Assert.AreEqual(2, result.Count);
            Assert.IsTrue(result.All(n => !n.IsRead));
        }

        [Test]
        public async Task MarkReadAsync_Should_Mark_As_Read_When_User_Matches()
        {
            // Arrange
            var notif = _context.Notifications.First(n => n.NotificationId == 1);
            _repoMock.Setup(r => r.GetAsync(1)).ReturnsAsync(notif);
            _repoMock.Setup(r => r.Update(It.IsAny<Notifications>())).ReturnsAsync(notif);

            // Act
            await _service.MarkReadAsync(1, "user1");

            // Assert
            Assert.IsTrue(notif.IsRead);
            _repoMock.Verify(r => r.Update(It.Is<Notifications>(n => n.IsRead)), Times.Once);
        }

        [Test]
        public async Task MarkReadAsync_Should_Not_Update_When_User_Does_Not_Match()
        {
            // Arrange
            var notif = _context.Notifications.First(n => n.NotificationId == 1);
            _repoMock.Setup(r => r.GetAsync(1)).ReturnsAsync(notif);

            // Act
            await _service.MarkReadAsync(1, "wrongUser");

            // Assert
            Assert.IsFalse(notif.IsRead);
            _repoMock.Verify(r => r.Update(It.IsAny<Notifications>()), Times.Never);
        }
    }
}
