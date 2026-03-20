// src/pages/ParentDashboard.jsx

import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';
import AnalysisResultModal from '../components/AnalysisResultModal';
import ParentRoutineForm from '../components/ParentRoutineForm';

function ParentDashboard() {
    const { logout } = useAuth();
    const [children, setChildren] = useState([]);
    const [analyses, setAnalyses] = useState({});
    const [observations, setObservations] = useState({});
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const [selectedAnalysis, setSelectedAnalysis] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);

    const [selectedChildId, setSelectedChildId] = useState(null);
    const [isRoutineFormOpen, setIsRoutineFormOpen] = useState(false);

    const fetchData = async () => {
        setLoading(true);
        try {
            // 1. Fetch Students (Children)
            const studentsRes = await api.get('/students');
            const childrenData = studentsRes.data;
            setChildren(childrenData);

            // 2. Fetch Data for each child
            const analysisMap = {};
            const obsMap = {};

            await Promise.all(childrenData.map(async (child) => {
                try {
                    // Fetch Analysis
                    const analysisRes = await api.get(`/analysis/student/${child.id}`);
                    if (analysisRes.data && analysisRes.data.length > 0) {
                        analysisMap[child.id] = analysisRes.data[0]; // Latest analysis
                    }

                    // Fetch Recent Observations
                    const obsRes = await api.get(`/observations/student/${child.id}`);
                    obsMap[child.id] = obsRes.data.slice(0, 3); // Top 3 recent
                } catch (err) {
                    console.error(`Failed to load data for child ${child.id}`, err);
                }
            }));

            setAnalyses(analysisMap);
            setObservations(obsMap);
        } catch (err) {
            console.error("Dashboard load failed", err);
            setError("Failed to load your dashboard.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const viewAnalysis = (childId) => {
        const analysis = analyses[childId];
        if (analysis) {
            setSelectedAnalysis(analysis);
            setIsModalOpen(true);
        }
    };

    if (loading) return <div className="text-white text-center p-10">Loading Dashboard...</div>;

    return (
        <>
            <div className="min-h-screen bg-gray-900 text-white p-8">
                <div className="max-w-4xl mx-auto">
                    <div className="flex justify-between items-center mb-8">
                        <div>
                            <h1 className="text-3xl font-bold text-green-400">Parent Dashboard</h1>
                            <p className="text-gray-400">Welcome, viewing your children's progress</p>
                        </div>
                        <button onClick={logout} className="px-4 py-2 bg-red-600 hover:bg-red-700 rounded-md font-semibold">
                            Logout
                        </button>
                    </div>

                    {error && <div className="bg-red-900/50 p-4 rounded text-red-200 mb-6">{error}</div>}

                    {children.length === 0 ? (
                        <div className="bg-gray-800 p-8 rounded-lg text-center">
                            <h2 className="text-xl text-gray-300">No students linked to your account.</h2>
                            <p className="text-gray-500 mt-2">Please ask the teacher to add your email ({localStorage.getItem('user_email')}) to the student profile.</p>
                        </div>
                    ) : (
                        <div className="space-y-8">
                            {children.map(child => {
                                const latestAnalysis = analyses[child.id];
                                const recentObs = observations[child.id] || [];

                                return (
                                    <div key={child.id} className="bg-gray-800 rounded-lg shadow-xl overflow-hidden border border-gray-700">
                                        <div className="bg-gray-750 p-6 border-b border-gray-700 flex justify-between items-start">
                                            <div>
                                                <h2 className="text-2xl font-bold text-white">{child.name}</h2>
                                                <p className="text-gray-400 text-sm">Class: {child.class_name || 'N/A'} | Age: {child.age}</p>
                                            </div>
                                            {latestAnalysis ? (
                                                <div className="text-right">
                                                    <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${latestAnalysis.risk_level === 'High' ? 'bg-red-900 text-red-200' :
                                                        latestAnalysis.risk_level === 'Medium' ? 'bg-yellow-900 text-yellow-200' :
                                                            'bg-green-900 text-green-200'
                                                        }`}>
                                                        Risk: {latestAnalysis.risk_level || 'Unknown'}
                                                    </span>
                                                    <p className="text-xs text-gray-500 mt-1">Last Analysis: {new Date(latestAnalysis.timestamp || latestAnalysis.analysis_date).toLocaleDateString()}</p>
                                                </div>
                                            ) : (
                                                <span className="text-gray-500 text-sm italic">No analysis generated yet</span>
                                            )}
                                        </div>

                                        <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                                            {/* Recent Observations */}
                                            <div>
                                                <h3 className="text-lg font-semibold text-cyan-400 mb-3">Recent Observations</h3>
                                                {recentObs.length > 0 ? (
                                                    <ul className="space-y-3">
                                                        {recentObs.map(obs => (
                                                            <li key={obs.id} className="bg-gray-700/50 p-3 rounded text-sm">
                                                                <div className="flex justify-between text-gray-400 text-xs mb-1">
                                                                    <span>{new Date(obs.date).toLocaleDateString()}</span>
                                                                    <span>{obs.attention_behavior ? 'Attention' : 'General'}</span>
                                                                </div>
                                                                <p className="text-gray-300 line-clamp-2">
                                                                    {obs.notes || obs.attention_behavior || "Observation logged."}
                                                                </p>
                                                            </li>
                                                        ))}
                                                    </ul>
                                                ) : (
                                                    <p className="text-gray-500 text-sm">No recent observations.</p>
                                                )}
                                            </div>

                                            {/* AI Insights Snippet */}
                                            <div>
                                                <h3 className="text-lg font-semibold text-purple-400 mb-3">Weekly AI Insights</h3>
                                                {latestAnalysis ? (
                                                    <div className="bg-gray-800 border border-gray-600 p-4 rounded-lg h-full flex flex-col shadow-sm relative">
                                                        <div className="mb-4 flex-grow">
                                                            <div className="text-sm text-gray-300 line-clamp-4 leading-relaxed">
                                                                {latestAnalysis.explanation || "No specific details available."}
                                                            </div>
                                                        </div>
                                                        <div className="mt-auto pt-2 grid grid-cols-2 gap-2">
                                                            <button
                                                                onClick={() => { setSelectedChildId(child.id); setIsRoutineFormOpen(true); }}
                                                                className="w-full py-2.5 bg-cyan-600 hover:bg-cyan-700 rounded text-sm font-bold text-white transition shadow-md hover:shadow-lg"
                                                            >
                                                                Log Home Routine
                                                            </button>
                                                            <button
                                                                onClick={() => viewAnalysis(child.id)}
                                                                className="w-full py-2.5 bg-purple-600 hover:bg-purple-700 rounded text-sm font-bold text-white transition shadow-md hover:shadow-lg"
                                                            >
                                                                View Full Report
                                                            </button>
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <div className="flex flex-col items-center justify-center h-full bg-gray-800/50 rounded border border-gray-700 border-dashed p-6 text-center">
                                                        <p className="text-gray-500 text-sm italic mb-4">No AI Report yet.</p>
                                                        <button
                                                            onClick={() => { setSelectedChildId(child.id); setIsRoutineFormOpen(true); }}
                                                            className="px-4 py-2 bg-purple-600 hover:bg-purple-700 rounded text-sm font-bold text-white transition shadow"
                                                        >
                                                            Log Home Behavior for Teacher
                                                        </button>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>

            <AnalysisResultModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                result={selectedAnalysis}
                isParentView={true}
            />

            {isRoutineFormOpen && (
                <ParentRoutineForm
                    studentId={selectedChildId}
                    onClose={() => setIsRoutineFormOpen(false)}
                    onRefresh={fetchData}
                />
            )}
        </>
    );
}

export default ParentDashboard;