import React, { useState } from 'react';
import axios from 'axios';

function DoctorIdDebug() {
    const [username, setUsername] = useState('johnsmith');
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);

    const testDoctorId = async () => {
        setLoading(true);
        setResult(null);
        
        const token = sessionStorage.getItem('token');
        console.log('=== TESTING DOCTOR ID API ===');
        console.log('Username:', username);
        console.log('Token exists:', !!token);

        try {
            // Test the exact API call
            const url = `https://localhost:7283/api/Doctors/GetDoctorIdByUsername?username=${encodeURIComponent(username)}`;
            console.log('API URL:', url);

            const response = await axios.get(url, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            console.log('✅ SUCCESS');
            console.log('Response status:', response.status);
            console.log('Response data:', response.data);
            console.log('Response data type:', typeof response.data);

            setResult({
                success: true,
                status: response.status,
                data: response.data,
                dataType: typeof response.data,
                keys: typeof response.data === 'object' ? Object.keys(response.data) : null,
                values: typeof response.data === 'object' ? Object.values(response.data) : null
            });

        } catch (error) {
            console.log('❌ ERROR');
            console.log('Error status:', error.response?.status);
            console.log('Error data:', error.response?.data);
            console.log('Error message:', error.message);

            setResult({
                success: false,
                status: error.response?.status || 'Network Error',
                error: error.message,
                errorData: error.response?.data
            });
        }

        setLoading(false);
    };

    const testAllDoctors = async () => {
        setLoading(true);
        const token = sessionStorage.getItem('token');

        try {
            const response = await axios.get('https://localhost:7283/ViewAllDoctors', {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            console.log('All doctors:', response.data);
            
            // Find doctors with similar usernames
            const doctors = response.data || [];
            const matchingDoctors = doctors.filter(doc => 
                doc.username && doc.username.toLowerCase().includes(username.toLowerCase())
            );

            setResult({
                success: true,
                allDoctors: doctors,
                matchingDoctors: matchingDoctors,
                totalDoctors: doctors.length
            });

        } catch (error) {
            console.error('Error fetching all doctors:', error);
            setResult({
                success: false,
                error: error.message
            });
        }

        setLoading(false);
    };

    return (
        <div className="container mt-5">
            <div className="row">
                <div className="col-12">
                    <h2>Doctor ID Debug Tool</h2>
                    <p>Test the GetDoctorIdByUsername API for specific usernames</p>
                    
                    <div className="mb-3">
                        <label className="form-label">Username to test:</label>
                        <input 
                            type="text" 
                            className="form-control" 
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            placeholder="Enter username (e.g., johnsmith)"
                        />
                    </div>
                    
                    <div className="mb-3">
                        <button 
                            className="btn btn-primary me-2" 
                            onClick={testDoctorId}
                            disabled={loading}
                        >
                            {loading ? 'Testing...' : 'Test GetDoctorIdByUsername'}
                        </button>
                        <button 
                            className="btn btn-info" 
                            onClick={testAllDoctors}
                            disabled={loading}
                        >
                            {loading ? 'Loading...' : 'Get All Doctors'}
                        </button>
                    </div>
                    
                    {result && (
                        <div className="mt-4">
                            <h4>Test Results:</h4>
                            <div className={`card ${result.success ? 'border-success' : 'border-danger'}`}>
                                <div className="card-header">
                                    <span className={`badge ${result.success ? 'bg-success' : 'bg-danger'}`}>
                                        {result.success ? 'SUCCESS' : 'ERROR'}
                                    </span>
                                    {result.status && <span className="ms-2">Status: {result.status}</span>}
                                </div>
                                <div className="card-body">
                                    <pre className="bg-light p-3" style={{fontSize: '12px', maxHeight: '400px', overflow: 'auto'}}>
                                        {JSON.stringify(result, null, 2)}
                                    </pre>
                                </div>
                            </div>
                        </div>
                    )}
                    
                    <div className="mt-4">
                        <h5>Session Storage Data:</h5>
                        <div className="card">
                            <div className="card-body">
                                <p><strong>Token:</strong> {sessionStorage.getItem('token') ? 'Present' : 'Missing'}</p>
                                <p><strong>Username:</strong> {sessionStorage.getItem('username') || 'Not set'}</p>
                                <p><strong>Role:</strong> {sessionStorage.getItem('role') || 'Not set'}</p>
                                <p><strong>Doctor ID:</strong> {sessionStorage.getItem('doctorId') || 'Not set'}</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default DoctorIdDebug;
