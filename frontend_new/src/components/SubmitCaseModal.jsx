import React, { useState } from 'react';
import axios from 'axios';
import { UploadCloud, CheckCircle, Info, X, Activity, FileText, User, AlertCircle } from 'lucide-react';
import { API_BASE } from '../config';
import Button from './ui/Button';
import LoadingSpinner from './ui/LoadingSpinner';

const steps = [
    { id: 1, name: 'Patient Info', icon: User },
    { id: 2, name: 'Lab Results', icon: Activity },
    { id: 3, name: 'Clinical Notes', icon: FileText },
];

const SubmitCaseModal = ({ isOpen, onClose }) => {
    const [currentStep, setCurrentStep] = useState(1);
    const [formData, setFormData] = useState({
        patient_id: '',
        age: '',
        gender: 'Male',
        medical_history: '',
        clinical_notes: '',
        is_deidentified: false,
        psa_level: '',
        pca3_score: '',
        tmprss2_erg_score: '',
    });
    const [file, setFile] = useState(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [progress, setProgress] = useState(0);
    const [caseId, setCaseId] = useState(null);
    const [error, setError] = useState('');

    if (!isOpen) return null;

    const handleChange = (e) => {
        const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
        setFormData({ ...formData, [e.target.name]: value });
    };

    const handleFileChange = (e) => {
        setFile(e.target.files[0]);
    };

    const handleSubmit = async () => {
        setIsSubmitting(true);
        setError('');

        // Simulate local AI preprocessing
        for (let i = 0; i <= 100; i += 10) {
            setProgress(i);
            await new Promise(r => setTimeout(r, 100));
        }

        const data = new FormData();
        Object.keys(formData).forEach(key => {
            if (formData[key] !== '' && formData[key] !== null && formData[key] !== undefined) {
                data.append(key, formData[key]);
            }
        });

        if (file) data.append('biomarker_file', file);

        try {
            const token = localStorage.getItem('token');

            // ...

            const response = await axios.post(`${API_BASE}/api/cases/submit`, data, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                    'Authorization': `Bearer ${token}`
                }
            });
            setCaseId(response.data.case_id);
        } catch (err) {
            console.error("Submission Error:", err);
            setError(err.response?.data?.detail || 'Submission failed. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    };

    const nextStep = () => setCurrentStep((prev) => Math.min(prev + 1, 3));
    const prevStep = () => setCurrentStep((prev) => Math.max(prev - 1, 1));
    const closeModal = () => {
        // Reset state on close
        setCaseId(null);
        setCurrentStep(1);
        setFormData({
            patient_id: '',
            age: '',
            gender: 'Male',
            medical_history: '',
            clinical_notes: '',
            is_deidentified: false,
            psa_level: '',
            pca3_score: '',
            tmprss2_erg_score: '',
        });
        setFile(null);
        setError('');
        onClose();
    };

    if (caseId) {
        return (
            <div className="fixed inset-0 z-50 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
                <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
                    <div className="fixed inset-0 bg-slate-900/75 transition-opacity" onClick={closeModal} aria-hidden="true"></div>
                    <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>
                    <div className="inline-block align-bottom bg-white rounded-2xl px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full sm:p-6 animate-in fade-in zoom-in duration-300">
                        <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-emerald-100">
                            <CheckCircle className="h-6 w-6 text-emerald-600" />
                        </div>
                        <div className="mt-3 text-center sm:mt-5">
                            <h3 className="text-lg leading-6 font-bold text-slate-900" id="modal-title">Data Ingestion Successful</h3>
                            <div className="mt-2">
                                <p className="text-sm text-slate-500">
                                    Case ID: <span className="font-mono font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded">{caseId}</span><br />
                                    Local preprocessing for Modules B and C has been initialized.
                                </p>
                            </div>
                        </div>
                        <div className="mt-5 sm:mt-6">
                            <Button className="w-full" onClick={closeModal}>
                                Return to Dashboard
                            </Button>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="fixed inset-0 z-50 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
            <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
                <div className="fixed inset-0 bg-slate-900/75 transition-opacity backdrop-blur-sm" aria-hidden="true"></div>
                <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>

                <div className="inline-block align-bottom bg-white rounded-2xl text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-2xl sm:w-full">
                    {/* Header */}
                    <div className="bg-slate-900 px-4 py-4 sm:px-6 flex justify-between items-center border-b border-slate-800">
                        <div className="flex items-center space-x-2">
                            <div className="bg-medical-600 p-1 rounded-md">
                                <Activity className="h-4 w-4 text-white" />
                            </div>
                            <h3 className="text-lg leading-6 font-bold text-white">Ingest New Patient Data</h3>
                        </div>
                        <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors p-1 rounded-full hover:bg-slate-800">
                            <X className="h-5 w-5" />
                        </button>
                    </div>

                    {/* Progress Bar / Stepper */}
                    <div className="bg-slate-50 px-4 py-4 sm:px-6 border-b border-slate-200">
                        <nav aria-label="Progress">
                            <ol role="list" className="flex items-center w-full">
                                {steps.map((step, stepIdx) => (
                                    <li key={step.name} className={`${stepIdx !== steps.length - 1 ? 'pr-8 sm:pr-20 flex-1' : ''} relative`}>
                                        <div className="flex items-center group">
                                            <div className={`${step.id <= currentStep ? 'bg-medical-600 shadow-md shadow-medical-500/30' : 'bg-slate-200'} h-8 w-8 rounded-full flex items-center justify-center transition-colors duration-200`}>
                                                <step.icon className={`h-4 w-4 ${step.id <= currentStep ? 'text-white' : 'text-slate-500'}`} />
                                            </div>
                                            <span className={`ml-2 text-sm font-medium ${step.id <= currentStep ? 'text-medical-900' : 'text-slate-500'}`}>{step.name}</span>
                                        </div>
                                        {stepIdx !== steps.length - 1 && (
                                            <div className="absolute top-4 w-full h-0.5 bg-slate-200 left-0 -ml-px" style={{ left: '2rem', width: 'calc(100% - 2rem)' }}>
                                                <div className={`h-full bg-medical-600 transition-all duration-300 ${step.id < currentStep ? 'w-full' : 'w-0'}`}></div>
                                            </div>
                                        )}
                                    </li>
                                ))}
                            </ol>
                        </nav>
                    </div>

                    {/* Body */}
                    <div className="px-6 py-6 min-h-[400px]">

                        {/* Step 1: Patient Info */}
                        {currentStep === 1 && (
                            <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
                                <h4 className="text-lg font-bold text-slate-800 border-b border-slate-100 pb-2">Step 1: Patient Demographics</h4>
                                <div className="grid grid-cols-1 gap-y-6 gap-x-6 sm:grid-cols-2">
                                    <div>
                                        <label className="block text-sm font-semibold text-slate-700 mb-1">Patient ID (De-identified)</label>
                                        <input type="text" name="patient_id" required value={formData.patient_id} onChange={handleChange} className="input-field" placeholder="e.g. PAT-HASH-882" />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-semibold text-slate-700 mb-1">Age</label>
                                        <input type="number" name="age" required value={formData.age} onChange={handleChange} className="input-field" />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-semibold text-slate-700 mb-1">Gender</label>
                                        <select name="gender" value={formData.gender} onChange={handleChange} className="input-field">
                                            <option>Male</option>
                                            <option>Female</option>
                                            <option>Other</option>
                                        </select>
                                    </div>
                                    <div className="sm:col-span-2">
                                        <label className="block text-sm font-semibold text-slate-700 mb-1">Significant Medical History</label>
                                        <textarea name="medical_history" rows={3} value={formData.medical_history} onChange={handleChange} className="input-field" placeholder="Family history, previous biopsies..." />
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Step 2: Lab Results */}
                        {currentStep === 2 && (
                            <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
                                <h4 className="text-lg font-bold text-slate-800 border-b border-slate-100 pb-2">Step 2: Urine Biomarkers (Module B Input)</h4>
                                <div className="grid grid-cols-1 gap-y-6 gap-x-6 sm:grid-cols-3">
                                    <div>
                                        <label className="block text-sm font-semibold text-slate-700 mb-1">PSA Level (ng/mL)</label>
                                        <input type="number" step="0.1" name="psa_level" value={formData.psa_level} onChange={handleChange} className="input-field" />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-semibold text-slate-700 mb-1">PCA3 Score</label>
                                        <input type="number" step="0.1" name="pca3_score" value={formData.pca3_score} onChange={handleChange} className="input-field" />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-semibold text-slate-700 mb-1">TMPRSS2:ERG</label>
                                        <input type="number" step="0.1" name="tmprss2_erg_score" value={formData.tmprss2_erg_score} onChange={handleChange} className="input-field" />
                                    </div>
                                </div>
                                <div className="mt-6">
                                    <label className="block text-sm font-semibold text-slate-700 mb-2">Upload Lab Data / Spectrometry Image</label>
                                    <div className="border-2 border-dashed border-slate-300 rounded-xl p-8 text-center hover:border-medical-500 hover:bg-slate-50 transition-all cursor-pointer relative group">
                                        <input id="file-upload" name="file-upload" type="file" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" onChange={handleFileChange} />
                                        <div className="bg-slate-100 p-3 rounded-full inline-block mb-3 group-hover:scale-110 transition-transform">
                                            <UploadCloud className="h-6 w-6 text-slate-500" />
                                        </div>
                                        <p className="text-sm font-medium text-slate-900">Click to upload or drag and drop</p>
                                        <p className="text-xs text-slate-500 mt-1">SVG, PNG, JPG or GIF (max. 800x400px)</p>
                                        {file && (
                                            <div className="mt-4 inline-flex items-center px-3 py-1 bg-medical-50 text-medical-700 rounded-full text-sm font-medium border border-medical-100">
                                                <CheckCircle className="h-4 w-4 mr-1.5" />
                                                Selected: {file.name}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Step 3: Clinical Notes */}
                        {currentStep === 3 && (
                            <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
                                <h4 className="text-lg font-bold text-slate-800 border-b border-slate-100 pb-2">Step 3: Clinical Notes (Module C Input)</h4>
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-1">Clinical Observations</label>
                                    <textarea name="clinical_notes" rows={6} value={formData.clinical_notes} onChange={handleChange} className="input-field font-mono text-sm leading-relaxed" placeholder="Patient reports nocturia x3, weak stream..." />
                                </div>

                                <div className="bg-amber-50 p-4 rounded-xl border border-amber-100 flex items-start">
                                    <Info className="flex-shrink-0 h-5 w-5 text-amber-500 mt-0.5" />
                                    <div className="ml-3">
                                        <h3 className="text-sm font-bold text-amber-800">Compliance Check</h3>
                                        <div className="mt-2 text-sm text-amber-700 flex items-center">
                                            <input id="deid" name="is_deidentified" type="checkbox" className="focus:ring-medical-500 h-4 w-4 text-medical-600 border-gray-300 rounded mr-2" checked={formData.is_deidentified} onChange={handleChange} />
                                            <label htmlFor="deid" className="font-medium cursor-pointer select-none">I confirm that all PII has been removed from text and images.</label>
                                        </div>
                                    </div>
                                </div>

                                {isSubmitting && (
                                    <div className="mt-6 space-y-3 bg-slate-50 p-4 rounded-xl border border-slate-100">
                                        <div className="flex justify-between text-sm font-bold text-slate-700">
                                            <span>Processing Pipeline...</span>
                                            <span>{progress}%</span>
                                        </div>
                                        <div className="w-full bg-slate-200 rounded-full h-2">
                                            <div className="bg-medical-600 h-2 rounded-full transition-all duration-200" style={{ width: `${progress}%` }}></div>
                                        </div>
                                        <div className="flex justify-center">
                                            <span className="text-xs font-mono text-slate-500 bg-white px-2 py-1 rounded border border-slate-200">
                                                {progress < 50 ? 'Normalization & Cleaning...' : 'Tokenizing Clinical Text...'}
                                            </span>
                                        </div>
                                    </div>
                                )}

                                {error && (
                                    <div className="flex items-center p-4 bg-red-50 text-red-700 rounded-xl border border-red-100 text-sm font-medium">
                                        <AlertCircle className="h-5 w-5 mr-2 flex-shrink-0" />
                                        {error}
                                    </div>
                                )}
                            </div>
                        )}

                    </div>

                    {/* Footer / Buttons */}
                    <div className="bg-slate-50 px-6 py-4 sm:flex sm:flex-row-reverse border-t border-slate-200">
                        {!isSubmitting && (
                            <>
                                {currentStep === 3 ? (
                                    <Button
                                        onClick={handleSubmit}
                                        disabled={!formData.is_deidentified || !file || !formData.patient_id}
                                        className="w-full sm:w-auto sm:ml-3"
                                    >
                                        Submit Case
                                    </Button>
                                ) : (
                                    <Button onClick={nextStep} className="w-full sm:w-auto sm:ml-3">
                                        Next
                                    </Button>
                                )}

                                {currentStep > 1 && (
                                    <Button variant="secondary" onClick={prevStep} className="w-full sm:w-auto sm:ml-3 mt-3 sm:mt-0">
                                        Back
                                    </Button>
                                )}
                            </>
                        )}
                        <Button variant="ghost" onClick={onClose} className="w-full sm:w-auto sm:ml-3 mt-3 sm:mt-0">
                            Cancel
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SubmitCaseModal;
