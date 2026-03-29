import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { Activity, Shield, Server, Database, Play, Lock, Terminal, Radio, Cpu, Network } from 'lucide-react';
import { API_BASE } from '../config';

const FLDashboard = () => {
    const navigate = useNavigate();
    const [status, setStatus] = useState(null);
    const [hospitals, setHospitals] = useState([]);
    const [loading, setLoading] = useState(true);
    const [aggregating, setAggregating] = useState(false);
    const [logs, setLogs] = useState([
        "[INFO] System initialized. Waiting for nodes...",
        "[INFO] Secure Aggregation Protocol: Active",
        "[INFO] Differential Privacy Budget: \u03B5 = 4.2"
    ]);
    const logEndRef = useRef(null);

    useEffect(() => {
        fetchStatus();
        fetchHospitals();
        const interval = setInterval(fetchStatus, 5000); // Poll status every 5s
        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        logEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [logs]);

    const fetchStatus = async () => {
        try {
            const token = localStorage.getItem('token');
            if (!token) { navigate('/login'); return; }

            const response = await axios.get(`${API_BASE}/api/fl/status`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            setStatus(response.data);
            setLoading(false);
        } catch (error) {
            console.error("Failed to fetch FL status", error);
            if (error.response?.status === 401) {
                localStorage.removeItem('token');
                navigate('/login');
            }
        }
    };

    const fetchHospitals = async () => {
        try {
            // Public endpoint or authenticated
            const token = localStorage.getItem('token');
            const response = await axios.get(`${API_BASE}/api/admin/hospitals`, { // Assuming public or user access
                headers: { 'Authorization': `Bearer ${token}` }
            });
            setHospitals(response.data);
        } catch (error) {
            console.error("Failed to fetch hospitals", error);
        }
    };

    const triggerAggregation = async () => {
        if (aggregating) return;
        setAggregating(true);
        addLog("[CMD] Initiating Federated Averaging (FedAvg)...");

        try {
            const token = localStorage.getItem('token');

            // Simulate steps for each hospital
            hospitals.forEach((h, index) => {
                setTimeout(() => addLog(`[NET] Requesting encrypted weights from Node ${index + 1} (${h.name})...`), (index + 1) * 200);
            });

            setTimeout(async () => {
                try {
                    const response = await axios.post(`${API_BASE}/api/fl/aggregate`, {}, {
                        headers: { 'Authorization': `Bearer ${token}` }
                    });
                    addLog(`[SUCCESS] Aggregation Complete. New Global Model: ${response.data.global_version}`);
                    addLog(`[INFO] Distributing update ${response.data.global_version} to all active nodes.`);
                    fetchStatus();
                    setAggregating(false);
                } catch (error) {
                    addLog("[ERROR] Aggregation Failed.");
                    setAggregating(false);
                }
            }, hospitals.length * 200 + 500);

        } catch (error) {
            addLog("[ERROR] Aggregation Failed.");
            setAggregating(false);
        }
    };

    const addLog = (msg) => {
        setLogs(prev => [...prev, `${new Date().toLocaleTimeString()} ${msg}`]);
    };

    // Calculate node position based on index and total nodes (Circular Layout)
    const getNodeStyle = (index, total) => {
        const angle = (index / total) * 2 * Math.PI - (Math.PI / 2); // Start from top
        const radius = 35; // % distance from center
        const left = 50 + radius * Math.cos(angle);
        const top = 50 + radius * Math.sin(angle);
        return { top: `${top}%`, left: `${left}%` };
    };

    if (loading) return (
        <div className="bg-slate-950 h-screen text-cyan-500 flex flex-col justify-center items-center font-mono">
            <Activity className="animate-spin h-12 w-12 mb-4" />
            <span className="text-xl tracking-widest">ESTABLISHING SECURE CONNECTION...</span>
        </div>
    );

    return (
        <div className="min-h-screen bg-slate-950 text-slate-300 font-sans selection:bg-cyan-900 selection:text-cyan-100">
            {/* Header */}
            <header className="bg-slate-900/80 backdrop-blur-md border-b border-slate-800 sticky top-0 z-50">
                <div className="container mx-auto px-6 py-4 flex justify-between items-center">
                    <div className="flex items-center space-x-4">
                        <div className="bg-cyan-500/10 p-2 rounded-lg border border-cyan-500/30">
                            <Activity className="h-6 w-6 text-cyan-400" />
                        </div>
                        <div>
                            <h1 className="text-xl font-bold text-white tracking-widest">FL <span className="text-cyan-400">COORDINATOR</span></h1>
                            <div className="flex items-center text-xs text-slate-500 space-x-2">
                                <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                                <span>SYSTEM ONLINE</span>
                                <span>|</span>
                                <span>{status?.global_version || 'v2.1.0'}</span>
                            </div>
                        </div>
                    </div>
                    <div className="flex items-center space-x-4">
                        <div className="hidden md:flex items-center bg-slate-800 rounded-full px-4 py-1.5 border border-slate-700">
                            <Shield className="h-3 w-3 text-emerald-400 mr-2" />
                            <span className="text-xs font-mono text-emerald-400">E2E ENCRYPTED (TLS 1.3)</span>
                        </div>
                        <button onClick={() => navigate('/dashboard')} className="text-sm bg-slate-800 hover:bg-slate-700 text-slate-300 px-4 py-2 rounded-lg border border-slate-700 transition-colors">
                            Exit to Clinical View
                        </button>
                    </div>
                </div>
            </header>

            <main className="container mx-auto p-6 grid grid-cols-1 xl:grid-cols-4 gap-6">

                {/* Left Column: Network Map & Stats */}
                <div className="xl:col-span-3 space-y-6">

                    {/* Top Stats Row */}
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <div className="bg-slate-900/50 p-4 rounded-xl border border-slate-800">
                            <div className="flex justify-between items-start mb-2">
                                <span className="text-slate-500 text-xs font-medium uppercase tracking-wider">Current Round</span>
                                <Radio className="h-4 w-4 text-cyan-500" />
                            </div>
                            <div className="text-3xl font-bold text-white font-mono">#{status?.current_round}</div>
                        </div>
                        <div className="bg-slate-900/50 p-4 rounded-xl border border-slate-800">
                            <div className="flex justify-between items-start mb-2">
                                <span className="text-slate-500 text-xs font-medium uppercase tracking-wider">Active Nodes</span>
                                <Network className="h-4 w-4 text-emerald-500" />
                            </div>
                            <div className="text-3xl font-bold text-white font-mono">{status?.active_nodes}<span className="text-slate-600 text-sm ml-2">/ {status?.total_nodes}</span></div>
                        </div>
                        <div className="bg-slate-900/50 p-4 rounded-xl border border-slate-800">
                            <div className="flex justify-between items-start mb-2">
                                <span className="text-slate-500 text-xs font-medium uppercase tracking-wider">Model Version</span>
                                <Cpu className="h-4 w-4 text-indigo-500" />
                            </div>
                            <div className="text-3xl font-bold text-white font-mono">{status?.global_version}</div>
                        </div>
                        <div className="bg-slate-900/50 p-4 rounded-xl border border-slate-800 relative overflow-hidden group">
                            <div className="absolute inset-0 bg-rose-500/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                            <div className="flex justify-between items-start mb-2">
                                <span className="text-slate-500 text-xs font-medium uppercase tracking-wider">Privacy Budget (\u03B5)</span>
                                <Lock className="h-4 w-4 text-rose-500" />
                            </div>
                            <div className="text-3xl font-bold text-white font-mono">{status?.privacy_budget_epsilon?.toFixed(2)}</div>
                        </div>
                    </div>

                    {/* Network Topology Map */}
                    <div className="bg-slate-900 rounded-2xl border border-slate-800 p-8 relative overflow-hidden h-96 flex justify-center items-center shadow-inner">
                        <div className="absolute inset-0 bg-[linear-gradient(rgba(15,23,42,0.9)_1px,transparent_1px),linear-gradient(90deg,rgba(15,23,42,0.9)_1px,transparent_1px)] bg-[size:40px_40px] opacity-20"></div>

                        <div className="absolute top-4 left-4 flex items-center space-x-2 bg-slate-950/80 px-3 py-1 rounded border border-slate-800 z-20">
                            <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
                            <span className="text-xs font-mono text-emerald-500">LIVE TOPOLOGY</span>
                        </div>

                        {/* Central Aggregator */}
                        <div className="z-10 relative group">
                            <div className="absolute inset-0 bg-cyan-500 blur-xl opacity-20 group-hover:opacity-40 transition-opacity"></div>
                            <div className="bg-slate-800 p-6 rounded-full border-2 border-cyan-500 shadow-[0_0_30px_rgba(6,182,212,0.3)] relative">
                                <Database className="h-10 w-10 text-cyan-400" />
                            </div>
                            <div className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 whitespace-nowrap">
                                <span className="text-sm font-bold text-cyan-400 tracking-wider">AGGREGATOR</span>
                            </div>
                        </div>

                        {/* Dynamic Nodes */}
                        <div className="absolute w-full h-full pointer-events-none">
                            {hospitals.map((hospital, index) => {
                                const style = getNodeStyle(index, hospitals.length);
                                const isOnline = hospital.is_active;
                                return (
                                    <div key={hospital.id} className="absolute flex flex-col items-center group pointer-events-auto transition-all duration-500" style={style}>
                                        {/* Connection Line (Simplified: Assume center is 50%, 50%) - CSS rotation tricky here, skipping specific line rotation for now, or use SVG lines */}
                                        {/* Use a simple dot/line visual or just the node */}

                                        <div className={`bg-slate-800 p-3 rounded-xl border ${isOnline ? 'border-slate-700 group-hover:border-emerald-500' : 'border-slate-800 opacity-60'} transition-colors z-10 w-44 text-center shadow-lg transform -translate-x-1/2 -translate-y-1/2`}>
                                            <div className="text-xs text-slate-500 mb-1">NODE {String(index + 1).padStart(2, '0')}</div>
                                            <div className="font-bold text-white text-sm truncate">{hospital.name}</div>
                                            <div className={`flex items-center justify-center mt-2 text-[10px] ${isOnline ? 'text-emerald-400' : 'text-slate-500'}`}>
                                                <div className={`w-1.5 h-1.5 ${isOnline ? 'bg-emerald-500' : 'bg-slate-500'} rounded-full mr-1`}></div>
                                                {isOnline ? 'ONLINE' : 'OFFLINE'}
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}

                            {hospitals.length === 0 && (
                                <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 mt-20 text-slate-500 text-xs">
                                    No active nodes found. Add hospitals via Admin Panel.
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Accuracy Chart */}
                    <div className="bg-slate-900 rounded-2xl border border-slate-800 p-6">
                        <h2 className="text-lg font-bold text-white mb-6 flex items-center">
                            <Activity className="h-5 w-5 mr-2 text-indigo-400" /> Global Model Accuracy
                        </h2>
                        <div className="h-72 w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={status?.global_accuracy_history || []}>
                                    <defs>
                                        <linearGradient id="colorAccuracy" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                                            <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                                    <XAxis dataKey="round" stroke="#64748b" tick={{ fill: '#64748b' }} />
                                    <YAxis stroke="#64748b" tick={{ fill: '#64748b' }} domain={[0.5, 1]} />
                                    <Tooltip
                                        contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#f8fafc' }}
                                        itemStyle={{ color: '#818cf8' }}
                                    />
                                    <Area type="monotone" dataKey="accuracy" stroke="#6366f1" strokeWidth={2} fillOpacity={1} fill="url(#colorAccuracy)" />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </div>

                {/* Right Column: Console & Controls */}
                <div className="xl:col-span-1 space-y-6">

                    {/* Controls */}
                    <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700 shadow-lg">
                        <h3 className="text-white font-bold mb-4">Manual Override</h3>
                        <p className="text-sm text-slate-400 mb-6">Initiate asynchronous aggregation of encrypted gradients from all active nodes.</p>

                        <button
                            onClick={triggerAggregation}
                            disabled={aggregating}
                            className={`w-full flex justify-center items-center space-x-2 py-4 px-4 rounded-xl font-bold transition-all ${aggregating ? 'bg-indigo-900/50 text-indigo-400 cursor-wait' : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg hover:shadow-indigo-500/25'}`}
                        >
                            {aggregating ? (
                                <>
                                    <Activity className="w-5 h-5 animate-spin" />
                                    <span>AGGREGATING...</span>
                                </>
                            ) : (
                                <>
                                    <Play className="w-5 h-5 fill-current" />
                                    <span>START AGGREGATION</span>
                                </>
                            )}
                        </button>
                    </div>

                    {/* Console Logs */}
                    <div className="bg-black rounded-2xl border border-slate-800 overflow-hidden flex flex-col h-[500px]">
                        <div className="bg-slate-900/50 p-3 border-b border-slate-800 flex items-center justify-between">
                            <div className="flex items-center text-slate-400 text-xs font-mono">
                                <Terminal className="w-3 h-3 mr-2" /> SYSTEM_LOGS
                            </div>
                            <div className="flex space-x-1.5">
                                <div className="w-2.5 h-2.5 rounded-full bg-rose-500/20 border border-rose-500/50"></div>
                                <div className="w-2.5 h-2.5 rounded-full bg-amber-500/20 border border-amber-500/50"></div>
                                <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/20 border border-emerald-500/50"></div>
                            </div>
                        </div>
                        <div className="flex-1 overflow-y-auto p-4 font-mono text-xs space-y-2 custom-scrollbar bg-black/90">
                            {logs.map((log, i) => (
                                <div key={i} className="break-words leading-relaxed border-l-2 border-slate-800 pl-3 py-0.5">
                                    <span className="text-slate-600 mr-2">{log.split(' ')[0]}</span>
                                    <span className={log.includes('[ERROR]') ? 'text-rose-400' : log.includes('[CMD]') ? 'text-cyan-400' : log.includes('[SUCCESS]') ? 'text-emerald-400' : 'text-slate-300'}>
                                        {log.substring(log.indexOf(' ') + 1)}
                                    </span>
                                </div>
                            ))}
                            <div ref={logEndRef} />
                        </div>
                    </div>

                    {/* Protocol Info */}
                    <div className="p-4 rounded-xl bg-slate-900/50 border border-slate-800 text-xs text-slate-500 space-y-2">
                        <div className="flex justify-between">
                            <span>Protocol:</span>
                            <span className="text-slate-300 font-mono">FedAvg</span>
                        </div>
                        <div className="flex justify-between">
                            <span>Encryption:</span>
                            <span className="text-slate-300 font-mono">Homomorphic (Paillier)</span>
                        </div>
                        <div className="flex justify-between">
                            <span>Compression:</span>
                            <span className="text-slate-300 font-mono">Sparse Top-k (1%)</span>
                        </div>
                    </div>

                </div>

            </main>
        </div>
    );
};

export default FLDashboard;
