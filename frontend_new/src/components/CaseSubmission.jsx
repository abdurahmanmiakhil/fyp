import React, { useState } from 'react';
import Stepper from './Stepper';
import api from '../api/axios';
import { UploadCloud, CheckCircle, AlertTriangle, Info } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const steps = [
    { id: '01', name: 'Patient Info', description: 'Demographics & History' },
    { id: '02', name: 'Lab Results', description: 'Biomarkers & Images' },
    { id: '03', name: 'Clinical Notes', description: 'Symptoms & Observations' },
];

const CaseSubmission = () => {
    const navigate = useNavigate();
    const [currentStep, setCurrentStep] = useState(1);
    const [formData, setFormData] = useState({
        patient_id: '',
        age: '',
        gender: 'Male',
        medical_history: '',
        clinical_notes: '',
        is_deidentified: false,
    });
    const [file, setFile] = useState(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [progress, setProgress] = useState(0);
    const [caseId, setCaseId] = useState(null);

    const handleChange = (e) => {
        const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
        setFormData({ ...formData, [e.target.name]: value });
    };

    const handleFileChange = (e) => {
        setFile(e.target.files[0]);
    };

    const handleSubmit = async () => {
        setIsSubmitting(true);
        // Simulate local AI preprocessing (Normalization/Tokenization)
        for (let i = 0; i <= 100; i += 10) {
            setProgress(i);
            await new Promise(r => setTimeout(r, 200));
        }

        const data = new FormData();
        data.append('patient_id', formData.patient_id);
        data.append('age', parseInt(formData.age) || 0);
        data.append('gender', formData.gender);
        data.append('medical_history', formData.medical_history || "None");
        data.append('clinical_notes', formData.clinical_notes || "None");
        data.append('is_deidentified', formData.is_deidentified);

        // Use selected file or create a dummy one for testing
        let fileToUpload = file;
        if (!fileToUpload) {
            const blob = new Blob(["dummy content"], { type: "text/csv" });
            fileToUpload = new File([blob], "dummy_biomarkers.csv", { type: "text/csv" });
        }
        data.append('biomarker_file', fileToUpload);

        try {
            const response = await api.post('/api/cases/submit', data, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                }
            });
            setCaseId(response.data.case_id);
        } catch (error) {
            console.error(error);
            alert("Submission failed: " + (error.response?.data?.detail || error.message));
        } finally {
            setIsSubmitting(false);
        }
    };

    const nextStep = () => setCurrentStep((prev) => Math.min(prev + 1, 3));
    const prevStep = () => setCurrentStep((prev) => Math.max(prev - 1, 1));

    if (caseId) {
        return (
            <div className="max-w-3xl mx-auto py-12 px-4 sm:px-6 lg:px-8 text-center bg-white shadow rounded-lg mt-10">
                <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
                <h2 className="text-3xl font-extrabold text-gray-900">Case Submitted Successfully</h2>
                <p className="mt-4 text-lg text-gray-500">
                    The case has been ingested and the Case ID is: <span className="font-mono font-bold text-gray-900">{caseId}</span>
                </p>
                <div className="mt-8">
                    <button onClick={() => navigate('/dashboard')} className="btn-primary w-auto inline-flex items-center">
                        Return to Dashboard
                    </button>
                    <button onClick={() => window.location.reload()} className="ml-4 text-medical-600 hover:text-medical-800 font-medium">
                        Submit Another Case
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto py-8">
            <h1 className="text-2xl font-bold text-medical-900 mb-6">New Case Submission</h1>
            <Stepper steps={steps} currentStep={currentStep} />

            <div className="mt-8 bg-white shadow sm:rounded-lg p-6">
                {currentStep === 1 && (
                    <div className="space-y-6">
                        <div className="grid grid-cols-1 gap-y-6 gap-x-4 sm:grid-cols-6">
                            <div className="sm:col-span-3">
                                <label className="block text-sm font-medium text-gray-700">Patient ID (De-identified)</label>
                                <div className="mt-1 relative rounded-md shadow-sm">
                                    <input type="text" name="patient_id" required value={formData.patient_id} onChange={handleChange} className="input-field" placeholder="e.g. PAT-2024-001" />
                                    <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                                        <Info className="h-5 w-5 text-gray-400" aria-hidden="true" title="Use internal hash or de-identified ID only" />
                                    </div>
                                </div>
                            </div>
                            <div className="sm:col-span-3">
                                <label className="block text-sm font-medium text-gray-700">Age</label>
                                <input type="number" name="age" required value={formData.age} onChange={handleChange} className="input-field" />
                            </div>
                            <div className="sm:col-span-3">
                                <label className="block text-sm font-medium text-gray-700">Gender</label>
                                <select name="gender" value={formData.gender} onChange={handleChange} className="input-field">
                                    <option>Male</option>
                                    <option>Female</option>
                                    <option>Other</option>
                                </select>
                            </div>
                            <div className="sm:col-span-6">
                                <label className="block text-sm font-medium text-gray-700">Significant Medical History</label>
                                <textarea name="medical_history" rows={3} value={formData.medical_history} onChange={handleChange} className="input-field" placeholder="Previous diagnoses, surgeries, etc." />
                            </div>
                        </div>
                        <div className="flex justify-end">
                            <button onClick={nextStep} className="btn-primary w-auto">Next: Lab Results</button>
                        </div>
                    </div>
                )}

                {currentStep === 2 && (
                    <div className="space-y-6">
                        <div className="border-2 border-dashed border-gray-300 rounded-lg p-12 text-center hover:border-medical-500 transition-colors">
                            <UploadCloud className="mx-auto h-12 w-12 text-gray-400" />
                            <div className="mt-4 flex text-sm text-gray-600 justify-center">
                                <label htmlFor="file-upload" className="relative cursor-pointer bg-white rounded-md font-medium text-medical-600 hover:text-medical-500 focus-within:outline-none">
                                    <span>Upload a file</span>
                                    <input id="file-upload" name="file-upload" type="file" className="sr-only" onChange={handleFileChange} accept=".csv,.xlsx,.png,.jpg,.jpeg" />
                                </label>
                                <p className="pl-1">or drag and drop</p>
                            </div>
                            <p className="text-xs text-gray-500">CSV, Excel (Biomarkers) or PNG, JPG (Microscopy)</p>
                            {file && <p className="mt-2 text-sm font-semibold text-medical-700">Selected: {file.name}</p>}
                        </div>
                        <div className="bg-yellow-50 p-4 rounded-md flex items-start">
                            <Info className="flex-shrink-0 h-5 w-5 text-yellow-400" />
                            <p className="ml-3 text-sm text-yellow-700">Urine biomarkers uploaded here will be processed by <strong>Module B</strong> for prediction.</p>
                        </div>
                        <div className="flex justify-between">
                            <button onClick={prevStep} className="text-gray-600 font-medium px-4 py-2 hover:text-gray-900">Back</button>
                            <button onClick={nextStep} className="btn-primary w-auto">Next: Clinical Notes</button>
                        </div>
                    </div>
                )}

                {currentStep === 3 && (
                    <div className="space-y-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Clinical Notes (NLP Input)</label>
                            <div className="mt-1">
                                <textarea name="clinical_notes" rows={8} value={formData.clinical_notes} onChange={handleChange} className="input-field font-mono text-sm" placeholder="Paste de-identified clinical notes here..." />
                            </div>
                        </div>

                        <div className="flex items-start">
                            <div className="flex items-center h-5">
                                <input id="deid" name="is_deidentified" type="checkbox" className="focus:ring-medical-500 h-4 w-4 text-medical-600 border-gray-300 rounded" checked={formData.is_deidentified} onChange={handleChange} />
                            </div>
                            <div className="ml-3 text-sm">
                                <label htmlFor="deid" className="font-medium text-gray-700">I confirm that this data contains No PII</label>
                                <p className="text-gray-500">All patient identifiers have been removed or masked.</p>
                            </div>
                        </div>

                        {isSubmitting ? (
                            <div className="space-y-2">
                                <div className="flex justify-between text-sm font-medium text-gray-900">
                                    <span>Processing Case...</span>
                                    <span>{progress}%</span>
                                </div>
                                <div className="w-full bg-gray-200 rounded-full h-2.5">
                                    <div className="bg-medical-600 h-2.5 rounded-full transition-all duration-200" style={{ width: `${progress}%` }}></div>
                                </div>
                                <p className="text-xs text-gray-500 text-center">
                                    {progress < 50 ? 'Normalizing Data...' : 'Tokenizing Clinical Notes...'}
                                </p>
                            </div>
                        ) : (
                            <div className="flex justify-between">
                                <button onClick={prevStep} className="text-gray-600 font-medium px-4 py-2 hover:text-gray-900">Back</button>
                                <button
                                    onClick={handleSubmit}
                                    className={`btn-primary w-auto ${(!formData.is_deidentified || !formData.patient_id) ? 'opacity-50 cursor-not-allowed' : ''}`}
                                    disabled={!formData.is_deidentified || !formData.patient_id}
                                >
                                    Submit Case
                                </button>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default CaseSubmission;
