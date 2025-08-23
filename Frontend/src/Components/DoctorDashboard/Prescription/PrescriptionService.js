/**
 * MediFlow HMS - Prescription Service
 * 
 * Centralized service for handling all prescription-related API calls
 * 
 * @author MediFlow HMS Team
 * @version 1.0.0
 */

import axios from 'axios';

const BASE_URL = 'https://localhost:7283';

const getAuthHeaders = () => {
    const token = sessionStorage.getItem('token');
    return {
        headers: {
            Authorization: `Bearer ${token}`
        }
    };
};

/**
 * Prescription Service Class
 * Handles all prescription-related API operations
 */
class PrescriptionService {
    
    /**
     * Fetch all prescriptions
     * @returns {Promise<Array>} Array of prescriptions
     */
    static async getAllPrescriptions() {
        try {
            // Try the endpoint with /api/Prescription/ prefix first
            let response;
            try {
                response = await axios.get(`${BASE_URL}/api/Prescription/ViewAllPrescriptions`, getAuthHeaders());
            } catch (error) {
                // If that fails, try without the prefix (like other working endpoints)
                console.log('Trying alternative endpoint...');
                response = await axios.get(`${BASE_URL}/ViewAllPrescriptions`, getAuthHeaders());
            }
            return response.data || [];
        } catch (error) {
            console.error('Error fetching all prescriptions:', error);
            // If direct API fails, try getting prescriptions from all medical records
            return await this.getAllPrescriptionsFromRecords();
        }
    }

    /**
     * Alternative method: Get all prescriptions by fetching from all medical records
     * @returns {Promise<Array>} Array of prescriptions
     */
    static async getAllPrescriptionsFromRecords() {
        try {
            console.log('Fetching prescriptions from all medical records...');

            // Get all medical records
            const medicalRecords = await this.getAllMedicalRecords();
            console.log('Found medical records:', medicalRecords.length);

            if (!medicalRecords || medicalRecords.length === 0) {
                return [];
            }

            // Get prescriptions for each record
            const allPrescriptions = [];
            for (const record of medicalRecords) {
                try {
                    const prescriptions = await this.getPrescriptionsByRecordId(record.recordId);
                    if (prescriptions && prescriptions.length > 0) {
                        allPrescriptions.push(...prescriptions);
                    }
                } catch (error) {
                    console.error(`Error fetching prescriptions for record ${record.recordId}:`, error);
                }
            }

            console.log('Total prescriptions found:', allPrescriptions.length);
            return allPrescriptions;
        } catch (error) {
            console.error('Error fetching prescriptions from records:', error);
            return [];
        }
    }

    /**
     * Get all prescriptions for a specific doctor
     * @param {string} doctorId - Doctor ID
     * @returns {Promise<Array>} Array of prescriptions for the doctor's patients
     */
    static async getPrescriptionsByDoctorId(doctorId) {
        try {
            console.log('Fetching prescriptions for doctor:', doctorId);

            // First, get all appointments for this doctor
            const appointmentsResponse = await axios.get(`${BASE_URL}/ViewAppointmentsByDoctorId?doctorId=${doctorId}`, getAuthHeaders());
            const doctorAppointments = appointmentsResponse.data;

            if (!doctorAppointments || doctorAppointments.length === 0) {
                console.log('No appointments found for doctor:', doctorId);
                return [];
            }

            // Get appointment IDs for this doctor
            const appointmentIds = doctorAppointments.map(apt => apt.appointmentId);
            console.log('Found appointment IDs:', appointmentIds);

            // Get all medical records for these appointments
            const allMedicalRecords = await this.getAllMedicalRecords();
            const doctorMedicalRecords = allMedicalRecords.filter(record =>
                appointmentIds.includes(record.appointmentId)
            );

            console.log('Found medical records for doctor:', doctorMedicalRecords.length);

            // Get prescriptions for each medical record
            const doctorPrescriptions = [];
            for (const record of doctorMedicalRecords) {
                try {
                    const prescriptions = await this.getPrescriptionsByRecordId(record.recordId);
                    if (prescriptions && prescriptions.length > 0) {
                        doctorPrescriptions.push(...prescriptions);
                    }
                } catch (error) {
                    console.error(`Error fetching prescriptions for record ${record.recordId}:`, error);
                }
            }

            console.log('Total prescriptions found for doctor:', doctorPrescriptions.length);
            return doctorPrescriptions;
        } catch (error) {
            console.error('Error fetching prescriptions for doctor:', error);
            return [];
        }
    }

    /**
     * Fetch prescriptions by record ID
     * @param {string} recordId - Medical record ID
     * @returns {Promise<Array>} Array of prescriptions for the record
     */
    static async getPrescriptionsByRecordId(recordId) {
        try {
            const response = await axios.get(`${BASE_URL}/ViewPrescriptionByRecordId?recordId=${recordId}`, getAuthHeaders());
            return response.data;
        } catch (error) {
            console.error('Error fetching prescriptions by record ID:', error);
            throw error;
        }
    }

    /**
     * Create a new prescription
     * @param {Object} prescriptionData - Prescription data
     * @returns {Promise<Object>} Created prescription
     */
    static async createPrescription(prescriptionData) {
        try {
            const response = await axios.post(`${BASE_URL}/api/Prescription/AddPrescription`, prescriptionData, getAuthHeaders());
            return response.data;
        } catch (error) {
            console.error('Error creating prescription:', error);
            throw error;
        }
    }

    /**
     * Update a prescription
     * @param {Object} prescriptionData - Updated prescription data
     * @returns {Promise<Object>} Updated prescription
     */
    static async updatePrescription(prescriptionData) {
        try {
            const response = await axios.put(`${BASE_URL}/UpdatewholePrescription`, prescriptionData, getAuthHeaders());
            return response.data;
        } catch (error) {
            console.error('Error updating prescription:', error);
            throw error;
        }
    }

    /**
     * Send prescription email to patient
     * @param {number} appointmentId - Appointment ID
     * @param {Object} prescriptionData - Prescription email data
     * @returns {Promise<Object>} Response from server
     */
    static async sendPrescriptionEmail(appointmentId, prescriptionData) {
        try {
            const response = await axios.post(
                `${BASE_URL}/api/Prescription/${appointmentId}/email`,
                prescriptionData,
                getAuthHeaders()
            );
            return response.data;
        } catch (error) {
            console.error('Error sending prescription email:', error);
            throw error;
        }
    }

    /**
     * Download prescription PDF
     * @param {number} appointmentId - Appointment ID
     * @returns {Promise<void>} Downloads the PDF file
     */
    static async downloadPrescriptionPDF(appointmentId) {
        try {
            const response = await axios.get(
                `${BASE_URL}/api/Prescription/${appointmentId}/pdf`,
                {
                    ...getAuthHeaders(),
                    responseType: 'blob' // Important for file downloads
                }
            );

            // Create blob link to download
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;

            // Extract filename from response headers or create default
            const contentDisposition = response.headers['content-disposition'];
            let filename = `Prescription_${appointmentId}_${new Date().toISOString().slice(0, 10)}.pdf`;

            if (contentDisposition) {
                const filenameMatch = contentDisposition.match(/filename="(.+)"/);
                if (filenameMatch) {
                    filename = filenameMatch[1];
                }
            }

            link.setAttribute('download', filename);
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.URL.revokeObjectURL(url);

        } catch (error) {
            console.error('Error downloading prescription PDF:', error);
            throw error;
        }
    }



    /**
     * Fetch medical record by ID
     * @param {string} recordId - Medical record ID
     * @returns {Promise<Object>} Medical record data
     */
    static async getMedicalRecordById(recordId) {
        try {
            const response = await axios.get(`${BASE_URL}/ViewMedicalRecordById?id=${recordId}`, getAuthHeaders());
            return response.data;
        } catch (error) {
            console.error('Error fetching medical record:', error);
            throw error;
        }
    }

    /**
     * Fetch appointment by ID
     * @param {string} appointmentId - Appointment ID
     * @returns {Promise<Object>} Appointment data
     */
    static async getAppointmentById(appointmentId) {
        try {
            const response = await axios.get(`${BASE_URL}/ViewAppointmentByAppointmentId?id=${appointmentId}`, getAuthHeaders());
            return response.data;
        } catch (error) {
            console.error('Error fetching appointment:', error);
            throw error;
        }
    }

    /**
     * Fetch patient by ID
     * @param {string} patientId - Patient ID
     * @returns {Promise<Object>} Patient data
     */
    static async getPatientById(patientId) {
        try {
            const response = await axios.get(`${BASE_URL}/ViewPatientById?id=${patientId}`, getAuthHeaders());
            return response.data;
        } catch (error) {
            console.error('Error fetching patient:', error);
            throw error;
        }
    }

    /**
     * Fetch all medical records
     * @returns {Promise<Array>} Array of medical records
     */
    static async getAllMedicalRecords() {
        try {
            const response = await axios.get(`${BASE_URL}/ViewAllMedicalRecords`, getAuthHeaders());
            return response.data;
        } catch (error) {
            console.error('Error fetching all medical records:', error);
            throw error;
        }
    }

    /**
     * Fetch enriched prescription data with patient and appointment details
     * @param {Array} prescriptions - Array of basic prescription data
     * @returns {Promise<Array>} Array of enriched prescriptions
     */
    static async enrichPrescriptionsWithDetails(prescriptions) {
        try {
            // If no prescriptions, return empty array
            if (!prescriptions || prescriptions.length === 0) {
                console.log('No prescriptions to enrich');
                return [];
            }

            console.log('Starting enrichment for', prescriptions.length, 'prescriptions');

            const enrichedPrescriptions = await Promise.all(
                prescriptions.map(async (prescription) => {
                    try {
                        // Skip enrichment if prescription doesn't have recordId
                        if (!prescription.recordId) {
                            console.log('Prescription missing recordId, returning as-is:', prescription);
                            return prescription;
                        }

                        // Fetch medical record details
                        const medicalRecord = await this.getMedicalRecordById(prescription.recordId);

                        // Fetch appointment details
                        const appointment = await this.getAppointmentById(medicalRecord.appointmentId);

                        // Fetch patient details
                        const patient = await this.getPatientById(appointment.patientId);

                        return {
                            ...prescription,
                            patientName: patient.patientName,
                            patientEmail: patient.patientEmail,
                            patientPhone: patient.patientPhone,
                            appointmentId: medicalRecord.appointmentId,
                            appointmentDate: appointment.appointmentDate,
                            appointmentTime: appointment.appointmentTime,
                            currentSymptoms: medicalRecord.currentSymptoms,
                            physicalExamination: medicalRecord.physicalExamination,
                            treatmentPlan: medicalRecord.treatmentPlan,
                            recommendedTests: medicalRecord.recommendedTests,
                            doctorName: appointment.doctorName
                        };
                    } catch (error) {
                        console.error(`Error enriching prescription ${prescription.prescriptionId}:`, error);
                        // Return original prescription if enrichment fails
                        return prescription;
                    }
                })
            );

            return enrichedPrescriptions;
        } catch (error) {
            console.error('Error enriching prescriptions:', error);
            throw error;
        }
    }

    /**
     * Get prescription statistics
     * @param {Array} prescriptions - Array of prescriptions
     * @returns {Object} Statistics object
     */
    static getPrescriptionStatistics(prescriptions) {
        if (!prescriptions || prescriptions.length === 0) {
            return {
                totalPrescriptions: 0,
                uniqueMedicines: 0,
                uniquePatients: 0,
                todaysPrescriptions: 0,
                recentPrescriptions: [],
                topMedicines: {}
            };
        }

        const stats = {
            totalPrescriptions: prescriptions.length,
            uniqueMedicines: new Set(prescriptions.map(p => p.medicine || p.medicineName).filter(Boolean)).size,
            uniquePatients: new Set(prescriptions.map(p => p.patientName).filter(Boolean)).size,
            todaysPrescriptions: 0,
            recentPrescriptions: [],
            topMedicines: {}
        };

        // Calculate today's prescriptions
        const today = new Date().toDateString();
        stats.todaysPrescriptions = prescriptions.filter(p => {
            if (p.appointmentDate) {
                const prescDate = new Date(p.appointmentDate).toDateString();
                return today === prescDate;
            }
            return false;
        }).length;

        // Get recent prescriptions (last 10)
        stats.recentPrescriptions = prescriptions
            .sort((a, b) => new Date(b.appointmentDate) - new Date(a.appointmentDate))
            .slice(0, 10);

        // Calculate top medicines
        prescriptions.forEach(p => {
            if (p.medicine) {
                stats.topMedicines[p.medicine] = (stats.topMedicines[p.medicine] || 0) + 1;
            }
        });

        return stats;
    }

    /**
     * Search prescriptions by various criteria
     * @param {Array} prescriptions - Array of prescriptions to search
     * @param {string} searchQuery - Search query
     * @param {string} filterType - Filter type (all, recent, byMedicine, byPatient)
     * @returns {Array} Filtered prescriptions
     */
    static searchAndFilterPrescriptions(prescriptions, searchQuery, filterType) {
        let filtered = [...prescriptions];

        // Apply search filter
        if (searchQuery && searchQuery.trim()) {
            const query = searchQuery.toLowerCase();
            filtered = filtered.filter(prescription => 
                prescription.medicine?.toLowerCase().includes(query) ||
                prescription.patientName?.toLowerCase().includes(query) ||
                prescription.instructions?.toLowerCase().includes(query) ||
                prescription.dosage?.toLowerCase().includes(query)
            );
        }

        // Apply type filter
        switch (filterType) {
            case 'recent':
                filtered = filtered
                    .sort((a, b) => new Date(b.appointmentDate) - new Date(a.appointmentDate))
                    .slice(0, 20);
                break;
            case 'byMedicine':
                filtered = filtered.sort((a, b) => a.medicine?.localeCompare(b.medicine));
                break;
            case 'byPatient':
                filtered = filtered.sort((a, b) => a.patientName?.localeCompare(b.patientName));
                break;
            case 'today':
                const today = new Date().toDateString();
                filtered = filtered.filter(p => {
                    if (p.appointmentDate) {
                        const prescDate = new Date(p.appointmentDate).toDateString();
                        return today === prescDate;
                    }
                    return false;
                });
                break;
            default:
                // Show all - no additional filtering
                break;
        }

        return filtered;
    }
}

export default PrescriptionService;
