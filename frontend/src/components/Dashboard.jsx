import React, { useState } from 'react';
import { API_BASE } from '../config';
import { useNavigate } from 'react-router-dom';
import StatCard from './ui/StatCard';
import SectionHeader from './ui/SectionHeader';
import Card from './ui/Card';
import Badge from './ui/Badge';
import Button from './ui/Button';
import SubmitCaseModal from './SubmitCaseModal';
import { Users, AlertTriangle, CheckCircle, Clock, Trash2, Shield, Info } from 'lucide-react';
import AnnouncementBanner from './AnnouncementBanner';

import api from '../api/axios';

const Dashboard = () => {
    const navigate = useNavigate();
    const [cases, setCases] = useState([]);
    const [statsData, setStatsData] = useState({
        total_cases: 0,
        processed_decisions: 0,
        total_users: 0,
        announcements_count: 0
    });
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    const [userRole, setUserRole] = useState(null);

    React.useEffect(() => {
        const token = localStorage.getItem('token');
        if (token) {
            try {
                const payload = JSON.parse(atob(token.split('.')[1]));
                setUserRole(payload.role);
            } catch (e) {
                console.error("Failed to decode token", e);
            }
        }
    }, []);

    const fetchStats = async () => {
        try {
            const response = await api.get('/api/dashboard/summary');
            setStatsData({
                total_cases: response.data.total_cases || 0,
                processed_decisions: response.data.processed_decisions || 0,
                total_users: response.data.total_users || 0,
                announcements_count: response.data.announcements_count || 0
            });
        } catch (err) {
            console.error("Dashboard: Error fetching stats:", err);
        }
    };

    const fetchRecentCases = async () => {
        try {
            setIsLoading(true);
            const response = await api.get('/api/cases/recent');
            setCases(response.data.cases || []);
        } catch (err) {
            console.error("Dashboard: Error fetching cases:", err);
            setError("Failed to fetch recent cases");
        } finally {
            setIsLoading(false);
        }
    };

    const handleDelete = async (e, caseId) => {
        e.stopPropagation();
        if (!window.confirm("Are you sure you want to delete this case?")) return;

        try {
            await api.delete(`/api/cases/${caseId}`);
            fetchRecentCases(); // Refresh only cases
            fetchStats(); // Refresh stats too
        } catch (err) {
            console.error("Failed to delete", err);
            alert("Failed to delete case");
        }
    };

    React.useEffect(() => {
        fetchStats();
        fetchRecentCases();
    }, []);

    const stats = [
        { title: 'Total Cases', value: statsData.total_cases, icon: Users, trend: 'neutral', trendValue: '', trendLabel: 'Total records' },
        { title: 'Processed Decisions', value: statsData.processed_decisions, icon: CheckCircle, trend: 'neutral', trendValue: '', trendLabel: 'Clinical decisions' },
        { title: 'System Users', value: statsData.total_users, icon: Shield, trend: 'neutral', trendValue: '', trendLabel: 'Active accounts' },
        { title: 'Announcements', value: statsData.announcements_count, icon: Info, trend: 'neutral', trendValue: '', trendLabel: 'Active notices' },
    ];

    return (
        <div className="space-y-6">
            <SectionHeader
                title="Dashboard"
                subtitle="Overview of patient cases and system status."
                action={
                    <Button onClick={() => setIsModalOpen(true)}>+ Submit New Case</Button>
                }
            />

            <AnnouncementBanner />

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {stats.map((stat, index) => (
                    <StatCard key={index} {...stat} />
                ))}
            </div>

            {/* Recent Cases Section */}
            <div className="mt-8">
                <SectionHeader title="Recent Cases" />
                {isLoading && (
                    <div className="text-center py-12">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-medical-600 mx-auto"></div>
                        <p className="mt-2 text-slate-500">Loading cases...</p>
                    </div>
                )}

                {!isLoading && error && (
                    <div className="text-center py-12 text-red-500">
                        Error: {error}
                    </div>
                )}

                {!isLoading && !error && cases.length === 0 && (
                    <div className="text-center py-12 bg-white rounded-lg shadow-sm border border-slate-200">
                        <Users className="h-12 w-12 text-slate-300 mx-auto mb-3" />
                        <h3 className="text-lg font-medium text-slate-900">No cases found</h3>
                        <p className="text-slate-500">Submit a new case to get started.</p>
                    </div>
                )}

                {!isLoading && !error && cases.length > 0 && (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {cases.map((patient) => (
                            <Card key={patient.id} className="hover:border-medical-300 cursor-pointer group" noPadding>
                                <div className="p-5">
                                    <div className="flex justify-between items-start mb-4">
                                        <div className="bg-slate-100 p-2 rounded-lg text-slate-600 font-mono text-xs font-bold">
                                            {patient.patient_id}
                                        </div>
                                        <Badge variant={patient.risk || 'medium'}>{(patient.risk || 'Processing').toUpperCase()}</Badge>
                                    </div>
                                    <div className="space-y-1 mb-4">
                                        <p className="text-sm text-slate-500">Submitted: <span className="font-medium text-slate-900">{new Date(patient.created_at * 1000).toLocaleDateString()}</span></p>
                                        <p className="text-sm text-slate-500">Status: <span className="font-medium text-slate-900">{patient.status}</span></p>
                                    </div>
                                    <div className="flex items-center justify-between mt-4 pt-4 border-t border-slate-100">
                                        <Badge variant={patient.status}>{patient.status}</Badge>
                                        <div className="flex items-center space-x-2">
                                            <Button
                                                variant="ghost"
                                                className="text-medical-600 hover:text-medical-700 p-0 h-auto font-medium"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    navigate(`/results/${patient.id}`);
                                                }}
                                            >
                                                View &rarr;
                                            </Button>
                                            {userRole === 'admin' && (
                                                <button
                                                    onClick={(e) => handleDelete(e, patient.id)}
                                                    className="p-1 text-slate-400 hover:text-red-600 transition-colors"
                                                    title="Delete Case"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </Card>
                        ))}
                    </div>
                )}
            </div>

            <SubmitCaseModal
                isOpen={isModalOpen}
                onClose={() => {
                    setIsModalOpen(false);
                    fetchDashboardData(); // Refresh list on close
                }}
            />
        </div >
    );
};

export default Dashboard;
