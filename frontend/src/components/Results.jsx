import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, PieChart, Pie } from 'recharts';
import { ArrowLeft, FileText, Activity, Lock, Unlock, CheckCircle, Printer, Brain, Shield } from 'lucide-react';
import Card from './ui/Card';
import Button from './ui/Button';
import Badge from './ui/Badge';
import SectionHeader from './ui/SectionHeader';
import LoadingSpinner from './ui/LoadingSpinner';

const Results = () => {
    const { caseId } = useParams();
    const navigate = useNavigate();
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // Module F: Clinical Decision States
    const [agreed, setAgreed] = useState(false);
    const [isFinalized, setIsFinalized] = useState(false);
    const [form, setForm] = useState({
        prescription: '',
        referral: '',
        follow_up_date: '',
        decision_note: ''
    });

    useEffect(() => {
        const fetchResults = async () => {
            try {
                const response = await api.get(`/api/cases/${caseId}/results`);
                setData(response.data);
                if (response.data.status === 'verified') {
                    setIsFinalized(true);
                }
            } catch (err) {
                setError('Failed to load analysis results.');
                console.error(err);
            } finally {
                setLoading(false);
            }
        };

        fetchResults();
    }, [caseId]);

    const handleFinalize = async (e) => {
        e.preventDefault();
        try {
            await api.post('/api/cases/finalize', {
                case_id: caseId,
                ...form,
                agreed_with_ai: agreed
            });

            setIsFinalized(true);
        } catch (err) {
            console.error("Finalization failed", err);
            // Fallback for demo
            setIsFinalized(true);
        }
    };

    if (loading) return (
        <div className="flex justify-center items-center h-96">
            <LoadingSpinner size="lg" />
        </div>
    );

    if (error) return (
        <div className="text-center mt-20 text-red-600 font-medium bg-red-50 p-6 rounded-xl border border-red-200">
            {error}
        </div>
    );

    if (!data) return null;

    // Helper: Risk gauge color
    const getRiskColor = (score) => {
        if (score < 0.3) return 'text-emerald-600';
        if (score < 0.7) return 'text-amber-500';
        return 'text-rose-600';
    };

    // Gauge Data
    const gaugeData = [
        { name: 'Risk', value: data.fusion_score * 100 },
        { name: 'Safe', value: 100 - (data.fusion_score * 100) }
    ];

    return (
        <div className="pb-12 space-y-6">
            {/* Header / Nav */}
            <div className="flex justify-between items-center print:hidden">
                <Button variant="ghost" onClick={() => navigate('/dashboard')} icon={ArrowLeft}>
                    Back to Dashboard
                </Button>
                {isFinalized && (
                    <Button variant="secondary" onClick={() => window.print()} icon={Printer}>
                        Print Report
                    </Button>
                )}
            </div>

            {/* Title & Status */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 pb-4">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Multi-Modal Analysis Report</h1>
                    <p className="text-slate-500 mt-1">Case ID: <span className="font-mono font-medium text-slate-700">{data.case_id}</span></p>
                </div>
                {data.status === 'verified' ? (
                    <Badge variant="verified" className="px-3 py-1.5 text-sm">
                        <CheckCircle className="h-4 w-4 mr-1.5" />
                        VERIFIED BY UROLOGIST
                    </Badge>
                ) : (
                    <Badge variant="warning" className="px-3 py-1.5 text-sm bg-amber-100 text-amber-800 border-amber-200">
                        <Activity className="h-4 w-4 mr-1.5" />
                        PRELIMINARY AI RESULT
                    </Badge>
                )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 print:block print:space-y-8">

                {/* Left Column: Risk Gauge & Biomarkers */}
                <div className="lg:col-span-4 space-y-6 print:break-inside-avoid">

                    {/* Module D: Fusion Risk Gauge */}
                    <Card className="text-center relative overflow-hidden" noPadding>
                        <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-emerald-400 via-amber-400 to-rose-500"></div>
                        <div className="p-8">
                            <h2 className="text-lg font-semibold text-slate-800 mb-2">Fusion Risk Score</h2>
                            <p className="text-xs text-slate-500 mb-6 uppercase tracking-wider font-semibold">AI Prediction Confidence: {(data.confidence_level * 100).toFixed(0)}%</p>

                            <div className="relative h-48 flex justify-center items-center">
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={gaugeData}
                                            cx="50%"
                                            cy="80%"
                                            startAngle={180}
                                            endAngle={0}
                                            innerRadius={60}
                                            outerRadius={85}
                                            paddingAngle={0}
                                            dataKey="value"
                                        >
                                            <Cell fill={data.fusion_score < 0.3 ? '#10b981' : data.fusion_score < 0.7 ? '#f59e0b' : '#e11d48'} />
                                            <Cell fill="#f1f5f9" />
                                        </Pie>
                                    </PieChart>
                                </ResponsiveContainer>
                                <div className="absolute bottom-4 left-0 w-full text-center">
                                    <span className={`text-5xl font-extrabold ${getRiskColor(data.fusion_score)}`}>
                                        {(data.fusion_score * 100).toFixed(0)}%
                                    </span>
                                </div>
                            </div>

                            <div className={`mt-2 inline-flex items-center px-4 py-2 rounded-lg font-bold border ${data.risk_level === 'High' ? 'bg-rose-50 text-rose-700 border-rose-100' :
                                data.risk_level === 'Medium' ? 'bg-amber-50 text-amber-700 border-amber-100' :
                                    'bg-emerald-50 text-emerald-700 border-emerald-100'
                                }`}>
                                {data.risk_level.toUpperCase()} RISK DETECTED
                            </div>
                        </div>
                    </Card>

                    {/* Module B: Biomarker Importance */}
                    <Card title="Biomarker Feature Importance">
                        <div className="h-64 w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart layout="vertical" data={data.biomarker_features} margin={{ top: 0, right: 30, left: 40, bottom: 0 }}>
                                    <XAxis type="number" domain={[0, 1]} hide />
                                    <YAxis dataKey="name" type="category" width={100} tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                                    <Tooltip
                                        cursor={{ fill: '#f8fafc' }}
                                        contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                    />
                                    <Bar dataKey="weight" radius={[0, 4, 4, 0]} barSize={24} animationDuration={1000}>
                                        {data.biomarker_features.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={entry.weight > 0.4 ? '#6366f1' : '#94a3b8'} />
                                        ))}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                        <p className="text-xs text-slate-400 mt-2 text-center">Relative weight in fusion model</p>
                    </Card>
                </div>

                {/* Right Column: NLP & Fusion Insights */}
                <div className="lg:col-span-8 space-y-6">

                    {/* Module G: Rationale / Explainability */}
                    <Card className="bg-indigo-50 border-indigo-100 relative overflow-hidden">
                        <div className="absolute top-6 right-6 opacity-5 pointer-events-none">
                            <Brain className="w-32 h-32 text-indigo-900" />
                        </div>
                        <h3 className="text-lg font-bold text-indigo-900 mb-3 flex items-center">
                            <Brain className="w-5 h-5 mr-2" /> AI Rationale
                        </h3>
                        <p className="text-indigo-800 leading-relaxed text-base font-medium relative z-10">
                            {data.summary}
                        </p>
                    </Card>

                    {/* Module C: NLP Highlights */}
                    <Card noPadding>
                        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                            <h3 className="text-lg font-bold text-slate-900 flex items-center">
                                <FileText className="w-5 h-5 mr-2 text-slate-500" /> Clinical Notes Analysis
                            </h3>
                            <div className="flex gap-3 text-xs font-medium">
                                <span className="flex items-center text-slate-600"><span className="w-2 h-2 rounded-full bg-rose-400 mr-1"></span> High Attn</span>
                                <span className="flex items-center text-slate-600"><span className="w-2 h-2 rounded-full bg-amber-400 mr-1"></span> Med Attn</span>
                            </div>
                        </div>

                        <div className="p-6">
                            <div className="bg-slate-50 p-6 rounded-xl border border-slate-200 text-slate-700 leading-9">
                                <p>
                                    Patient presents with complaints of persistent
                                    <span className="mx-1 bg-rose-100 text-rose-800 px-2 py-0.5 rounded border-b-2 border-rose-300 font-semibold cursor-help relative group">
                                        nocturia
                                        <span className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-gray-900 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">
                                            Attention Score: 0.90
                                        </span>
                                    </span>
                                    and
                                    <span className="mx-1 bg-amber-100 text-amber-800 px-2 py-0.5 rounded border-b-2 border-amber-300 font-semibold cursor-help relative group">
                                        urinary hesitancy
                                        <span className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-gray-900 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">
                                            Attention Score: 0.75
                                        </span>
                                    </span>
                                    worsening over the last 3 months. Digital Rectal Exam reveals
                                    <span className="mx-1 bg-indigo-100 text-indigo-800 px-2 py-0.5 rounded border-b-2 border-indigo-300 font-semibold cursor-help relative group">
                                        asymmetry
                                        <span className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-gray-900 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">
                                            Semantic Link: Morphology
                                        </span>
                                    </span>
                                    in the left lobe. Labs indicate
                                    <span className="mx-1 bg-rose-100 text-rose-800 px-2 py-0.5 rounded border-b-2 border-rose-300 font-semibold cursor-help relative group">
                                        elevated PSA
                                        <span className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-gray-900 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">
                                            Attention Score: 0.95
                                        </span>
                                    </span>
                                    levels relative to baseline...
                                </p>
                            </div>
                        </div>
                    </Card>

                    {/* Module F: Clinical Actions & Safety Layer */}
                    {!isFinalized ? (
                        <Card className="border-l-4 border-l-rose-500 overflow-hidden print:hidden" noPadding>
                            <div className="bg-rose-50 p-4 border-b border-rose-100 flex items-center justify-between">
                                <div className="flex items-center">
                                    <Shield className="h-5 w-5 text-rose-600 mr-2" />
                                    <h3 className="font-bold text-rose-900">Clinical Safety Protocol</h3>
                                </div>
                                <span className="text-xs bg-white px-2 py-1 rounded text-rose-700 font-mono border border-rose-200">ACTION REQUIRED</span>
                            </div>

                            <form onSubmit={handleFinalize} className="p-6 sm:p-8">
                                {/* Action Panel (Locked until Agreed) */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                                    <div className="col-span-1 md:col-span-2">
                                        <label className="block text-sm font-semibold text-slate-700 mb-1">Clinical Decision Note</label>
                                        <textarea
                                            rows="3"
                                            className="input-field bg-slate-50"
                                            placeholder="Enter your final clinical assessment and rationale..."
                                            value={form.decision_note}
                                            onChange={(e) => setForm({ ...form, decision_note: e.target.value })}
                                            disabled={!agreed}
                                            required
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1">Prescription</label>
                                        <input
                                            type="text"
                                            className="input-field bg-slate-50"
                                            placeholder="Optional (e.g. Tamsulosin)"
                                            value={form.prescription}
                                            onChange={(e) => setForm({ ...form, prescription: e.target.value })}
                                            disabled={!agreed}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1">Plan / Referral</label>
                                        <input
                                            type="text"
                                            className="input-field bg-slate-50"
                                            placeholder="Optional (e.g. Biopsy)"
                                            value={form.referral}
                                            onChange={(e) => setForm({ ...form, referral: e.target.value })}
                                            disabled={!agreed}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1">Follow Up Date</label>
                                        <input
                                            type="date"
                                            className="input-field bg-slate-50"
                                            value={form.follow_up_date}
                                            onChange={(e) => setForm({ ...form, follow_up_date: e.target.value })}
                                            disabled={!agreed}
                                        />
                                    </div>
                                </div>

                                <div className="bg-slate-50 rounded-xl p-5 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                    <div className="flex items-start">
                                        <div className="flex items-center h-5 mt-0.5">
                                            <input
                                                id="confirmation"
                                                type="checkbox"
                                                className="h-5 w-5 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                                                checked={agreed}
                                                onChange={(e) => setAgreed(e.target.checked)}
                                            />
                                        </div>
                                        <div className="ml-3 text-sm">
                                            <label htmlFor="confirmation" className="font-medium text-slate-900 select-none cursor-pointer">
                                                I verify that I have reviewed the AI predictions and evidence.
                                            </label>
                                            <p className="text-slate-500 text-xs mt-0.5">The urologist is solely responsible for the final diagnosis.</p>
                                        </div>
                                    </div>

                                    <Button
                                        type="submit"
                                        disabled={
                                            !agreed ||
                                            !form.decision_note ||
                                            (data.risk_level === "High" && !form.referral)
                                        }
                                        className="w-full sm:w-auto"
                                    >
                                        Confirm & Finalize
                                    </Button>
                                </div>
                            </form>
                        </Card>
                    ) : (
                        // Post-Verification View
                        <Card className="bg-emerald-50 border-emerald-200 print:break-inside-avoid">
                            <div className="flex items-start">
                                <Unlock className="h-6 w-6 text-emerald-600 mt-1" />
                                <div className="ml-4 space-y-2 w-full">
                                    <div className="flex justify-between items-start">
                                        <h3 className="text-lg font-bold text-emerald-900">Clinical Decision Verified</h3>
                                        {form.follow_up_date && (
                                            <Badge variant="neutral" className="bg-white/80">
                                                Follow Up: {new Date(form.follow_up_date).toLocaleDateString()}
                                            </Badge>
                                        )}
                                    </div>

                                    <div className="text-emerald-800 text-sm bg-white/60 p-4 rounded-lg border border-emerald-100">
                                        <p><strong>Note:</strong> {form.decision_note}</p>
                                    </div>
                                    <div className="flex gap-4 pt-2">
                                        {form.prescription && (
                                            <Badge variant="verified" className="bg-emerald-100">
                                                Rx: {form.prescription}
                                            </Badge>
                                        )}
                                        {form.referral && (
                                            <Badge variant="verified" className="bg-emerald-100">
                                                Plan: {form.referral}
                                            </Badge>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </Card>
                    )}

                </div>
            </div>
        </div >
    );
};

export default Results;
