using MediFlowN.Interfaces;
using MediFlowN.Models;
using MediFlowN.Models.DTOs;
using MediFlowN.Services;
using Moq;
using NUnit.Framework;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace MediFlow.UnitTests
{
    [TestFixture]
    public class FeedbackServiceTests
    {
        private Mock<IFeedbackRepository> _mockRepo;
        private FeedbackService _service;

        [SetUp]
        public void Setup()
        {
            _mockRepo = new Mock<IFeedbackRepository>();
            _service = new FeedbackService(_mockRepo.Object);
        }

        [Test]
        public async Task AddFeedbackAsync_ShouldReturnFeedback_WhenValidDataProvided()
        {
            // Arrange
            var dto = new FeedbackDTO
            {
                Comments = "Great website!",
                Rating = 5
            };
            var username = "testUser";

            var expectedFeedback = new Feedback
            {
                FeedbackId = 1,
                Comments = dto.Comments,
                Rating = dto.Rating,
                Username = username,
                CreatedAt = DateTime.Now
            };

            _mockRepo.Setup(r => r.AddFeedbackAsync(It.IsAny<Feedback>()))
                     .ReturnsAsync(expectedFeedback);

            // Act
            var result = await _service.AddFeedbackAsync(dto, username);

            // Assert
            Assert.IsNotNull(result);
            Assert.AreEqual(expectedFeedback.Comments, result.Comments);
            Assert.AreEqual(expectedFeedback.Rating, result.Rating);
            Assert.AreEqual(username, result.Username);
            _mockRepo.Verify(r => r.AddFeedbackAsync(It.IsAny<Feedback>()), Times.Once);
        }

        [Test]
        public async Task GetAllFeedbacksAsync_ShouldReturnListOfFeedbacks()
        {
            // Arrange
            var feedbacks = new List<Feedback>
            {
                new Feedback { FeedbackId = 1, Comments = "Good", Rating = 4, Username = "user1", CreatedAt = DateTime.Now },
                new Feedback { FeedbackId = 2, Comments = "Needs improvement", Rating = 3, Username = "user2", CreatedAt = DateTime.Now }
            };

            _mockRepo.Setup(r => r.GetAllFeedbacksAsync()).ReturnsAsync(feedbacks);

            // Act
            var result = await _service.GetAllFeedbacksAsync();

            // Assert
            Assert.IsNotNull(result);
            Assert.AreEqual(2, result.Count());
            Assert.AreEqual("Good", result.First().Comments);
            _mockRepo.Verify(r => r.GetAllFeedbacksAsync(), Times.Once);
        }

        [Test]
        public void AddFeedbackAsync_ShouldThrowException_WhenRepositoryFails()
        {
            // Arrange
            var dto = new FeedbackDTO
            {
                Comments = "Test failure",
                Rating = 2
            };
            var username = "failUser";

            _mockRepo.Setup(r => r.AddFeedbackAsync(It.IsAny<Feedback>()))
                     .ThrowsAsync(new Exception("DB error"));

            // Act & Assert
            Assert.ThrowsAsync<Exception>(async () => await _service.AddFeedbackAsync(dto, username));
        }
    }
}
