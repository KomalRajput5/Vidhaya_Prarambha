import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';
import AddStudentModal from '../components/AddStudentModal';
import { Link } from 'react-router-dom';

function AdminDashboard() {
    const { logout } = useAuth();

    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);

    // ---------------------------
    // FETCH STUDENTS
    // ---------------------------
    const fetchStudents = async () => {
        setLoading(true);
        setError('');
        try {
            const response = await api.get('/students');

            const cleanStudents = response.data.map((s) => ({
                ...s,
                id: Number(s.id),
                name: s.name?.trim(),
            }));

            setStudents(cleanStudents);
        } catch (err) {
            console.error('Failed to fetch students:', err);
            setError('Could not load student data. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchStudents();
    }, []);

    const handleStudentAdded = (newStudent) => {
        const cleanedStudent = {
            ...newStudent,
            id: Number(newStudent.id),
            name: newStudent.name?.trim(),
        };

        setStudents((prev) => [...prev, cleanedStudent]);
    };

    // ---------------------------
    // GENERATE ALL REPORTS
    // ---------------------------
    const [isGeneratingAll, setIsGeneratingAll] = useState(false);

    const handleGenerateAll = async () => {
        if (students.length === 0) {
            alert("No students found to generate reports for.");
            return;
        }

        setIsGeneratingAll(true);
        let successCount = 0;
        let noDataCount = 0;
        let failedCount = 0;

        for (const student of students) {
            try {
                await api.post(`/analysis/auto/${student.id}`);
                successCount++;
            } catch (err) {
                if (err.response && err.response.status === 400 && err.response.data.detail === "No data found to analyze.") {
                    noDataCount++;
                } else {
                    console.error(`Failed to generate report for student ${student.name}:`, err);
                    failedCount++;
                }
            }
            
            // Artificial delay (3 seconds) to prevent hitting Groq's free tier Rate Limit (TPM/RPM)
            await new Promise((resolve) => setTimeout(resolve, 3000));
        }

        setIsGeneratingAll(false);
        alert(`Batch generation complete!\n✅ Successfully Generated: ${successCount}\n⏭️ Skipped (No observations yet): ${noDataCount}\n❌ Failed/Errors: ${failedCount}`);
    };

    return (
        <>
            <div className="min-h-screen bg-gray-900 text-white p-8">
                <div className="max-w-6xl mx-auto">

                    {/* WEEKLY ALERT */}
                    <div className="bg-purple-900/40 border border-purple-500 p-4 rounded-lg mb-6 flex justify-between items-center shadow-[0_0_15px_rgba(168,85,247,0.4)]">
                        <div>
                            <h3 className="text-xl font-bold text-purple-300">📅 Admin: Generate Weekly Progress Reports</h3>
                            <p className="text-purple-200 text-sm mt-1">
                                Run this to compile all observations and behaviors into a weekly report for all students in the system.
                            </p>
                        </div>
                        <button
                            onClick={handleGenerateAll}
                            disabled={isGeneratingAll}
                            className="px-4 py-2 bg-purple-600 hover:bg-purple-700 disabled:bg-purple-800 disabled:cursor-not-allowed text-white rounded font-bold shadow-md transition"
                        >
                            {isGeneratingAll ? 'Generating...' : 'Generate All Reports'}
                        </button>
                    </div>

                    {/* HEADER */}
                    <div className="flex justify-between items-center mb-8">
                        <h1 className="text-3xl font-bold text-cyan-400">Admin Dashboard</h1>
                        <div className="flex gap-4">
                            <button
                                onClick={logout}
                                className="px-4 py-2 bg-red-600 hover:bg-red-700 rounded-md font-semibold"
                            >
                                Logout
                            </button>
                        </div>
                    </div>

                    {/* STUDENT TABLE */}
                    <div className="bg-gray-800 p-6 rounded-lg shadow-lg">
                        <div className="flex justify-between items-center mb-4">
                            <h2 className="text-2xl font-semibold">System-wide Students</h2>
                        </div>

                        {loading && <p>Loading students...</p>}
                        {error && <p className="text-red-500">{error}</p>}

                        {!loading && !error && (
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-gray-700">
                                    <thead className="bg-gray-700">
                                        <tr>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase">
                                                Roll No
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase">
                                                Name
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase">
                                                Age
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase">
                                                Age Group
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase">
                                                Parent Email
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase">
                                                Parent Mobile
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase">
                                                Actions
                                            </th>
                                        </tr>
                                    </thead>

                                    <tbody className="bg-gray-800 divide-y divide-gray-700">
                                        {students.length > 0 ? (
                                            students.map((student) => (
                                                <tr key={student.id}>
                                                    <td className="px-6 py-4 whitespace-nowrap text-cyan-300 font-mono">
                                                        {student.roll_number || '-'}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        {student.name}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        {student.age}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        {student.age_group}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-cyan-300">
                                                        {student.parent_email || '-'}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-cyan-300">
                                                        {student.parent_mobile || '-'}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                                        <Link
                                                            to={`/student/${Number(student.id)}`}
                                                            className="text-cyan-400 hover:text-cyan-300"
                                                        >
                                                            View Details
                                                        </Link>
                                                    </td>
                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td colSpan="7" className="text-center py-4">
                                                    No students found in the system.
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
}

export default AdminDashboard;
