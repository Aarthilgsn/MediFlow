using MediFlowN.Exceptions;
using MediFlowN.Interfaces;
using MediFlowN.Models;
using MediFlowN.Services;
using Moq;
using NUnit.Framework;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace MediFlowN.Tests.Services
{
    [TestFixture]
    public class PrescriptionServiceTests
    {
        private Mock<IRepository<int, Prescriptions>> _repoMock;
        private Mock<IPrescriptionRepository> _prescriptionRepoMock;
        private PrescriptionService _service;

        [SetUp]
        public void Setup()
        {
            _repoMock = new Mock<IRepository<int, Prescriptions>>();
            _prescriptionRepoMock = new Mock<IPrescriptionRepository>();
            _service = new PrescriptionService(_repoMock.Object, _prescriptionRepoMock.Object);
        }

        [Test]
        public async Task AddPrescription_ValidPrescription_ReturnsPrescription()
        {
            // Arrange
            var validPrescription = new Prescriptions { PrescriptionId = 1, RecordId = 100 };

            _repoMock.Setup(repo => repo.Add(It.IsAny<Prescriptions>()))
                     .ReturnsAsync(validPrescription);

            // Act
            var result = await _service.AddPrescription(validPrescription);

            // Assert
            Assert.IsNotNull(result);
            Assert.AreEqual(validPrescription, result);
        }

        [Test]
        public async Task GetPrescriptionList_ReturnsListOfPrescriptions()
        {
            // Arrange
            var allPrescriptions = new List<Prescriptions>
            {
                new Prescriptions { PrescriptionId = 1 },
                new Prescriptions { PrescriptionId = 2 }
            };

            _repoMock.Setup(repo => repo.GetAsync()).ReturnsAsync(allPrescriptions);

            // Act
            var result = await _service.GetPrescriptionList();

            // Assert
            Assert.IsNotNull(result);
            Assert.IsInstanceOf<List<Prescriptions>>(result);
            CollectionAssert.AreEqual(allPrescriptions, result);
        }

        [Test]
        public async Task GetPrescriptionById_ValidPrescriptionId_ReturnsPrescription()
        {
            // Arrange
            var validPrescriptionId = 1;
            var validPrescription = new Prescriptions { PrescriptionId = validPrescriptionId };

            _repoMock.Setup(repo => repo.GetAsync(validPrescriptionId))
                     .ReturnsAsync(validPrescription);

            // Act
            var result = await _service.GetPrescriptionById(validPrescriptionId);

            // Assert
            Assert.IsNotNull(result);
            Assert.AreEqual(validPrescription, result);
        }

        [Test]
        public async Task UpdatePrescription_ExistingPrescription_ReturnsUpdatedPrescription()
        {
            // Arrange
            var existingPrescription = new Prescriptions { PrescriptionId = 1 };

            _repoMock.Setup(repo => repo.GetAsync(existingPrescription.PrescriptionId))
                     .ReturnsAsync(existingPrescription);

            _repoMock.Setup(repo => repo.Update(existingPrescription))
                     .ReturnsAsync(existingPrescription);

            // Act
            var result = await _service.UpdatePrescription(existingPrescription);

            // Assert
            Assert.IsNotNull(result);
            Assert.AreEqual(existingPrescription, result);
        }

        [Test]
        public void UpdatePrescription_NonExistingPrescription_ThrowsNoSuchPrescriptionException()
        {
            // Arrange
            var nonExistingPrescription = new Prescriptions { PrescriptionId = 99 };

            _repoMock.Setup(repo => repo.GetAsync(nonExistingPrescription.PrescriptionId))
                     .ReturnsAsync((Prescriptions)null);

            // Act & Assert
            Assert.ThrowsAsync<NoSuchPrescriptionException>(
                () => _service.UpdatePrescription(nonExistingPrescription));
        }

        [Test]
        public async Task GetPrescriptionsByRecordId_ValidRecordId_ReturnsListOfPrescriptions()
        {
            // Arrange
            var validRecordId = 10;
            var prescriptionsByRecordId = new List<Prescriptions>
            {
                new Prescriptions { PrescriptionId = 1, RecordId = validRecordId },
                new Prescriptions { PrescriptionId = 2, RecordId = validRecordId }
            };

            _prescriptionRepoMock.Setup(repo => repo.GetByRecordIdAsync(validRecordId))
                                 .ReturnsAsync(prescriptionsByRecordId);

            // Act
            var result = await _service.GetPrescriptionsByRecordId(validRecordId);

            // Assert
            Assert.IsNotNull(result);
            Assert.IsInstanceOf<List<Prescriptions>>(result);
            CollectionAssert.AreEqual(prescriptionsByRecordId, result);
        }
    }
}
