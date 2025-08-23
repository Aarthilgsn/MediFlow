import React, { useState } from 'react';
import axios from 'axios';

function ApiTest() {
    const [results, setResults] = useState([]);
    const [loading, setLoading] = useState(false);

    const testEndpoints = async () => {
        setLoading(true);
        setResults([]);
        const token = sessionStorage.getItem('token');
        const username = sessionStorage.getItem('username');
        
        const tests = [
            {
                name: 'Backend Health Check',
                url: 'https://localhost:7283/api/health',
                method: 'GET'
            },
            {
                name: 'Get All Doctors',
                url: 'https://localhost:7283/ViewAllDoctors',
                method: 'GET'
            },
            {
                name: 'Get Doctor ID by Username',
                url: `https://localhost:7283/api/Doctors/GetDoctorIdByUsername?username=${username}`,
                method: 'GET'
            },
            {
                name: 'Get All Appointments',
                url: 'https://localhost:7283/ViewAllTheAppointments',
                method: 'GET'
            }
        ];

        for (const test of tests) {
            try {
                console.log(`Testing: ${test.name}`);
                const response = await axios({
                    method: test.method,
                    url: test.url,
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    },
                    timeout: 5000
                });
                
                setResults(prev => [...prev, {
                    name: test.name,
                    status: 'SUCCESS',
                    statusCode: response.status,
                    data: response.data,
                    url: test.url
                }]);
                
            } catch (error) {
                console.error(`Failed: ${test.name}`, error);
                setResults(prev => [...prev, {
                    name: test.name,
                    status: 'ERROR',
                    statusCode: error.response?.status || 'Network Error',
                    error: error.message,
                    details: error.response?.data || 'No response data',
                    url: test.url
                }]);
            }
        }
        setLoading(false);
    };

    const checkSessionData = () => {
        const sessionData = {
            token: sessionStorage.getItem('token'),
            username: sessionStorage.getItem('username'),
            role: sessionStorage.getItem('role'),
            doctorId: sessionStorage.getItem('doctorId'),
            patientId: sessionStorage.getItem('patientId')
        };
        
        console.log('Session Storage Data:', sessionData);
        alert('Check console for session storage data');
    };

    return (
        <div className="container mt-5">
            <div className="row">
                <div className="col-12">
                    <h2>API Connection Test</h2>
                    <div className="mb-3">
                        <button 
                            className="btn btn-primary me-2" 
                            onClick={testEndpoints}
                            disabled={loading}
                        >
                            {loading ? 'Testing...' : 'Test API Endpoints'}
                        </button>
                        <button 
                            className="btn btn-info" 
                            onClick={checkSessionData}
                        >
                            Check Session Data
                        </button>
                    </div>
                    
                    {results.length > 0 && (
                        <div className="mt-4">
                            <h4>Test Results:</h4>
                            {results.map((result, index) => (
                                <div key={index} className={`card mb-2 ${result.status === 'SUCCESS' ? 'border-success' : 'border-danger'}`}>
                                    <div className="card-header">
                                        <strong>{result.name}</strong>
                                        <span className={`badge ms-2 ${result.status === 'SUCCESS' ? 'bg-success' : 'bg-danger'}`}>
                                            {result.status} - {result.statusCode}
                                        </span>
                                    </div>
                                    <div className="card-body">
                                        <p><strong>URL:</strong> {result.url}</p>
                                        {result.status === 'SUCCESS' ? (
                                            <div>
                                                <strong>Response Data:</strong>
                                                <pre className="bg-light p-2 mt-2" style={{fontSize: '12px', maxHeight: '200px', overflow: 'auto'}}>
                                                    {JSON.stringify(result.data, null, 2)}
                                                </pre>
                                            </div>
                                        ) : (
                                            <div>
                                                <p><strong>Error:</strong> {result.error}</p>
                                                <strong>Details:</strong>
                                                <pre className="bg-light p-2 mt-2" style={{fontSize: '12px', maxHeight: '200px', overflow: 'auto'}}>
                                                    {JSON.stringify(result.details, null, 2)}
                                                </pre>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default ApiTest;
