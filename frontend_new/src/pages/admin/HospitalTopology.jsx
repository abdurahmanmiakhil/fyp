import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { API_BASE } from '../../config';
import SectionHeader from '../../components/ui/SectionHeader';
import Button from '../../components/ui/Button';
import { Plus, Trash2, MapPin, Activity, Save } from 'lucide-react';

const HospitalTopology = () => {
    const [hospitals, setHospitals] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isAdding, setIsAdding] = useState(false);
    const [newHospital, setNewHospital] = useState({ name: '', location: '', mobile_app_url: '', weightage: 1.0 });

    useEffect(() => {
        fetchHospitals();
    }, []);

    const fetchHospitals = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get(`${API_BASE}/api/admin/hospitals`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setHospitals(response.data);
            setLoading(false);
        } catch (err) {
            console.error("Failed to fetch hospitals", err);
            setLoading(false);
        }
    };

    const handleAddHospital = async () => {
        try {
            const token = localStorage.getItem('token');
            await axios.post(`${API_BASE}/api/admin/hospitals`, newHospital, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setIsAdding(false);
            setNewHospital({ name: '', location: '', mobile_app_url: '', weightage: 1.0 });
            fetchHospitals();
        } catch (err) {
            alert("Failed to add hospital");
        }
    };

    const handleUpdateWeight = async (id, newWeight) => {
        try {
            const token = localStorage.getItem('token');
            await axios.put(`${API_BASE}/api/admin/hospitals/${id}/weight?weight=${newWeight}`, {}, {
                headers: { Authorization: `Bearer ${token}` }
            });
            fetchHospitals();
        } catch (err) {
            alert("Failed to update weight");
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <SectionHeader title="Hospital Topology" subtitle="Manage participating hospitals in the Federated Learning network" />
                <Button onClick={() => setIsAdding(!isAdding)}>
                    {isAdding ? 'Cancel' : '+ Add Hospital'}
                </Button>
            </div>

            {isAdding && (
                <div className="bg-white p-6 rounded-lg shadow-md border border-medical-100 mb-6 animate-in fade-in slide-in-from-top-4">
                    <h3 className="text-lg font-medium mb-4">Add New Node</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <input
                            type="text"
                            placeholder="Hospital Name"
                            className="p-2 border rounded"
                            value={newHospital.name}
                            onChange={e => setNewHospital({ ...newHospital, name: e.target.value })}
                        />
                        <input
                            type="text"
                            placeholder="Location (City, Country)"
                            className="p-2 border rounded"
                            value={newHospital.location}
                            onChange={e => setNewHospital({ ...newHospital, location: e.target.value })}
                        />
                        <input
                            type="text"
                            placeholder="Mobile App URL (Optional)"
                            className="p-2 border rounded"
                            value={newHospital.mobile_app_url}
                            onChange={e => setNewHospital({ ...newHospital, mobile_app_url: e.target.value })}
                        />
                        <div className="flex items-center space-x-2">
                            <label className="text-sm text-gray-600">Initial Weight:</label>
                            <input
                                type="number"
                                step="0.1"
                                className="p-2 border rounded w-24"
                                value={newHospital.weightage}
                                onChange={e => setNewHospital({ ...newHospital, weightage: parseFloat(e.target.value) })}
                            />
                        </div>
                    </div>
                    <div className="mt-4 flex justify-end">
                        <Button onClick={handleAddHospital}>Save Node</Button>
                    </div>
                </div>
            )}

            {loading ? (
                <div>Loading topology...</div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {hospitals.map(hospital => (
                        <div key={hospital.id} className="bg-white rounded-lg shadow-sm border border-slate-200 p-5 hover:border-medical-300 transition-colors">
                            <div className="flex justify-between items-start mb-4">
                                <div className="bg-blue-50 p-2 rounded-lg">
                                    <Activity className="h-6 w-6 text-blue-500" />
                                </div>
                                <div className={`px-2 py-1 rounded text-xs font-bold ${hospital.is_active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                    {hospital.is_active ? 'ONLINE' : 'OFFLINE'}
                                </div>
                            </div>
                            <h3 className="font-bold text-lg text-slate-800">{hospital.name}</h3>
                            <div className="flex items-center text-slate-500 text-sm mt-1 mb-4">
                                <MapPin size={14} className="mr-1" /> {hospital.location}
                            </div>

                            <div className="border-t pt-4">
                                <div className="flex justify-between items-center mb-2">
                                    <span className="text-sm text-slate-600">Vote Weight:</span>
                                    <span className="font-mono font-bold text-slate-900">{hospital.weightage.toFixed(1)}</span>
                                </div>
                                <input
                                    type="range"
                                    min="0.1"
                                    max="2.0"
                                    step="0.1"
                                    value={hospital.weightage}
                                    onChange={(e) => handleUpdateWeight(hospital.id, e.target.value)}
                                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                                />
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default HospitalTopology;
