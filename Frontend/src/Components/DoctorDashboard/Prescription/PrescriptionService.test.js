/**
 * MediFlow HMS - Prescription Service Tests
 * 
 * Unit tests for the PrescriptionService class
 * 
 * @author MediFlow HMS Team
 * @version 1.0.0
 */

import PrescriptionService from './PrescriptionService';

// Mock data for testing
const mockPrescriptions = [
    {
        prescriptionId: 1,
        recordId: 101,
        medicine: 'Amoxicillin',
        dosage: '500mg',
        instructions: 'Take twice daily after meals',
        patientName: 'John Doe',
        appointmentDate: '2024-01-15T10:00:00Z'
    },
    {
        prescriptionId: 2,
        recordId: 102,
        medicine: 'Ibuprofen',
        dosage: '200mg',
        instructions: 'Take as needed for pain',
        patientName: 'Jane Smith',
        appointmentDate: '2024-01-15T14:00:00Z'
    },
    {
        prescriptionId: 3,
        recordId: 103,
        medicine: 'Amoxicillin',
        dosage: '250mg',
        instructions: 'Take three times daily',
        patientName: 'Bob Johnson',
        appointmentDate: '2024-01-14T09:00:00Z'
    }
];

describe('PrescriptionService', () => {
    
    describe('getPrescriptionStatistics', () => {
        test('should calculate correct statistics', () => {
            const stats = PrescriptionService.getPrescriptionStatistics(mockPrescriptions);
            
            expect(stats.totalPrescriptions).toBe(3);
            expect(stats.uniqueMedicines).toBe(2); // Amoxicillin and Ibuprofen
            expect(stats.uniquePatients).toBe(3);
            expect(stats.recentPrescriptions).toHaveLength(3);
            expect(stats.topMedicines).toHaveProperty('Amoxicillin', 2);
            expect(stats.topMedicines).toHaveProperty('Ibuprofen', 1);
        });

        test('should handle empty prescription array', () => {
            const stats = PrescriptionService.getPrescriptionStatistics([]);
            
            expect(stats.totalPrescriptions).toBe(0);
            expect(stats.uniqueMedicines).toBe(0);
            expect(stats.uniquePatients).toBe(0);
            expect(stats.recentPrescriptions).toHaveLength(0);
            expect(Object.keys(stats.topMedicines)).toHaveLength(0);
        });
    });

    describe('searchAndFilterPrescriptions', () => {
        test('should filter by search query - medicine name', () => {
            const filtered = PrescriptionService.searchAndFilterPrescriptions(
                mockPrescriptions, 
                'amoxicillin', 
                'all'
            );
            
            expect(filtered).toHaveLength(2);
            expect(filtered.every(p => p.medicine.toLowerCase().includes('amoxicillin'))).toBe(true);
        });

        test('should filter by search query - patient name', () => {
            const filtered = PrescriptionService.searchAndFilterPrescriptions(
                mockPrescriptions, 
                'john', 
                'all'
            );
            
            expect(filtered).toHaveLength(2); // John Doe and Bob Johnson
        });

        test('should filter by search query - instructions', () => {
            const filtered = PrescriptionService.searchAndFilterPrescriptions(
                mockPrescriptions, 
                'twice daily', 
                'all'
            );
            
            expect(filtered).toHaveLength(1);
            expect(filtered[0].instructions).toContain('twice daily');
        });

        test('should sort by medicine when filterType is byMedicine', () => {
            const filtered = PrescriptionService.searchAndFilterPrescriptions(
                mockPrescriptions, 
                '', 
                'byMedicine'
            );
            
            expect(filtered[0].medicine).toBe('Amoxicillin');
            expect(filtered[2].medicine).toBe('Ibuprofen');
        });

        test('should sort by patient when filterType is byPatient', () => {
            const filtered = PrescriptionService.searchAndFilterPrescriptions(
                mockPrescriptions, 
                '', 
                'byPatient'
            );
            
            expect(filtered[0].patientName).toBe('Bob Johnson');
            expect(filtered[2].patientName).toBe('John Doe');
        });

        test('should limit results when filterType is recent', () => {
            const manyPrescriptions = Array.from({ length: 25 }, (_, i) => ({
                ...mockPrescriptions[0],
                prescriptionId: i + 1,
                appointmentDate: new Date(Date.now() - i * 24 * 60 * 60 * 1000).toISOString()
            }));

            const filtered = PrescriptionService.searchAndFilterPrescriptions(
                manyPrescriptions, 
                '', 
                'recent'
            );
            
            expect(filtered).toHaveLength(20);
        });

        test('should filter today\'s prescriptions', () => {
            const today = new Date().toISOString();
            const todayPrescriptions = [
                { ...mockPrescriptions[0], appointmentDate: today },
                { ...mockPrescriptions[1], appointmentDate: '2024-01-01T10:00:00Z' }
            ];

            const filtered = PrescriptionService.searchAndFilterPrescriptions(
                todayPrescriptions, 
                '', 
                'today'
            );
            
            expect(filtered).toHaveLength(1);
        });

        test('should handle case-insensitive search', () => {
            const filtered = PrescriptionService.searchAndFilterPrescriptions(
                mockPrescriptions, 
                'AMOXICILLIN', 
                'all'
            );
            
            expect(filtered).toHaveLength(2);
        });

        test('should handle empty search query', () => {
            const filtered = PrescriptionService.searchAndFilterPrescriptions(
                mockPrescriptions, 
                '', 
                'all'
            );
            
            expect(filtered).toHaveLength(3);
        });

        test('should handle whitespace-only search query', () => {
            const filtered = PrescriptionService.searchAndFilterPrescriptions(
                mockPrescriptions, 
                '   ', 
                'all'
            );
            
            expect(filtered).toHaveLength(3);
        });
    });

    describe('Edge Cases', () => {
        test('should handle prescriptions with missing data', () => {
            const incompleteData = [
                {
                    prescriptionId: 1,
                    recordId: 101,
                    medicine: null,
                    dosage: undefined,
                    instructions: '',
                    patientName: 'John Doe',
                    appointmentDate: null
                }
            ];

            const stats = PrescriptionService.getPrescriptionStatistics(incompleteData);
            expect(stats.totalPrescriptions).toBe(1);
            expect(stats.uniqueMedicines).toBe(0);
            expect(stats.todaysPrescriptions).toBe(0);

            const filtered = PrescriptionService.searchAndFilterPrescriptions(
                incompleteData, 
                'john', 
                'all'
            );
            expect(filtered).toHaveLength(1);
        });

        test('should handle null/undefined input arrays', () => {
            expect(() => {
                PrescriptionService.getPrescriptionStatistics(null);
            }).not.toThrow();

            expect(() => {
                PrescriptionService.searchAndFilterPrescriptions(null, 'test', 'all');
            }).not.toThrow();
        });
    });
});

// Integration test examples (these would require actual API setup)
describe('PrescriptionService Integration Tests', () => {
    // These tests would require a test database and API server
    // They are commented out as they need actual backend integration
    
    /*
    test('should fetch all prescriptions from API', async () => {
        // Mock sessionStorage
        Object.defineProperty(window, 'sessionStorage', {
            value: {
                getItem: jest.fn(() => 'mock-token')
            }
        });

        // This would require actual API or mocked axios
        // const prescriptions = await PrescriptionService.getAllPrescriptions();
        // expect(Array.isArray(prescriptions)).toBe(true);
    });

    test('should create prescription via API', async () => {
        const prescriptionData = {
            recordId: 101,
            medicine: 'Test Medicine',
            dosage: '100mg',
            instructions: 'Test instructions'
        };

        // const result = await PrescriptionService.createPrescription(prescriptionData);
        // expect(result).toBeDefined();
    });
    */
});

// Performance tests
describe('PrescriptionService Performance', () => {
    test('should handle large datasets efficiently', () => {
        // Create a large dataset
        const largePrescriptionSet = Array.from({ length: 10000 }, (_, i) => ({
            prescriptionId: i + 1,
            recordId: i + 1,
            medicine: `Medicine ${i % 100}`,
            dosage: '100mg',
            instructions: `Instructions ${i}`,
            patientName: `Patient ${i % 1000}`,
            appointmentDate: new Date(Date.now() - i * 60000).toISOString()
        }));

        const startTime = performance.now();
        
        const stats = PrescriptionService.getPrescriptionStatistics(largePrescriptionSet);
        const filtered = PrescriptionService.searchAndFilterPrescriptions(
            largePrescriptionSet, 
            'Medicine 1', 
            'byMedicine'
        );

        const endTime = performance.now();
        const executionTime = endTime - startTime;

        expect(stats.totalPrescriptions).toBe(10000);
        expect(filtered.length).toBeGreaterThan(0);
        expect(executionTime).toBeLessThan(1000); // Should complete within 1 second
    });
});

export default {};
