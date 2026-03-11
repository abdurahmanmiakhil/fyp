import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { UserPlus, Activity, AlertCircle } from 'lucide-react';
import Button from './ui/Button';

const Register = () => {
    const [formData, setFormData] = useState({
        full_name: '',
        hospital_name: '',
        license_number: '',
        email: '',
        password: '',
    });
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleRegister = async (e) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);
        try {
            await axios.post('http://localhost:8000/auth/register', formData);
            navigate('/login');
        } catch (err) {
            console.error("Registration Error:", err);
            setError(err.response?.data?.detail || 'Registration failed. Please check your details.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8 bg-[url('https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?ixlib=rb-1.2.1&auto=format&fit=crop&w=2850&q=80')] bg-cover bg-center bg-no-repeat bg-blend-overlay bg-white/90">
            <div className="sm:mx-auto sm:w-full sm:max-w-md">
                <div className="flex justify-center">
                    <div className="bg-medical-600 p-3 rounded-xl shadow-lg">
                        <Activity className="h-10 w-10 text-white" />
                    </div>
                </div>
                <h2 className="mt-6 text-center text-3xl font-extrabold text-slate-900 tracking-tight">
                    Join the Registry
                </h2>
                <p className="mt-2 text-center text-sm text-slate-600">
                    Create your clinician credentials
                </p>
            </div>

            <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
                <div className="bg-white py-8 px-4 shadow-xl shadow-slate-200/50 sm:rounded-xl sm:px-10 border border-slate-100">
                    <form className="space-y-5" onSubmit={handleRegister}>
                        {/* Full Name */}
                        <div>
                            <label className="block text-sm font-semibold text-slate-700">Full Name</label>
                            <div className="mt-1">
                                <input name="full_name" type="text" placeholder="Dr. Jane Doe" required value={formData.full_name} onChange={handleChange} className="input-field" />
                            </div>
                        </div>

                        {/* Hospital Name */}
                        <div>
                            <label className="block text-sm font-semibold text-slate-700">Hospital / Clinic</label>
                            <div className="mt-1">
                                <input name="hospital_name" type="text" placeholder="General Hospital" required value={formData.hospital_name} onChange={handleChange} className="input-field" />
                            </div>
                        </div>

                        {/* License */}
                        <div>
                            <label className="block text-sm font-semibold text-slate-700">Medical License Number</label>
                            <div className="mt-1">
                                <input name="license_number" type="text" placeholder="MD-12345-67" required value={formData.license_number} onChange={handleChange} className="input-field" />
                            </div>
                        </div>

                        {/* Email */}
                        <div>
                            <label className="block text-sm font-semibold text-slate-700">Email address</label>
                            <div className="mt-1">
                                <input name="email" type="email" placeholder="doctor@hospital.org" required value={formData.email} onChange={handleChange} className="input-field" />
                            </div>
                        </div>

                        {/* Password */}
                        <div>
                            <label className="block text-sm font-semibold text-slate-700">Password</label>
                            <div className="mt-1">
                                <input name="password" type="password" placeholder="••••••••" required value={formData.password} onChange={handleChange} className="input-field" />
                            </div>
                        </div>

                        {error && (
                            <div className="flex items-center p-3 text-sm text-red-600 bg-red-50 rounded-lg border border-red-100">
                                <AlertCircle className="h-4 w-4 mr-2 flex-shrink-0" />
                                {error}
                            </div>
                        )}

                        <div>
                            <Button
                                type="submit"
                                className="w-full"
                                isLoading={isLoading}
                            >
                                Register Account
                            </Button>
                        </div>
                    </form>

                    <div className="mt-6">
                        <div className="relative">
                            <div className="absolute inset-0 flex items-center">
                                <div className="w-full border-t border-slate-200" />
                            </div>
                            <div className="relative flex justify-center text-sm">
                                <span className="px-2 bg-white text-slate-500">
                                    Already have an account?
                                </span>
                            </div>
                        </div>

                        <div className="mt-6">
                            <Link to="/login" className="w-full flex justify-center py-2 px-4 border border-slate-300 rounded-lg shadow-sm text-sm font-medium text-slate-700 bg-white hover:bg-slate-50 transition-colors">
                                Sign In Instead
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Register;
