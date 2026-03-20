import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import QuickTagModal from '../components/QuickTagModal';

function ClassroomView() {
    const navigate = useNavigate();
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedStudent, setSelectedStudent] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);

    // -- FETCH STUDENTS --
    useEffect(() => {
        const fetchStudents = async () => {
            try {
                const response = await api.get('/students');
                setStudents(response.data);
            } catch (error) {
                console.error("Failed to load students", error);
            } finally {
                setLoading(false);
            }
        };
        fetchStudents();
    }, []);

    // -- HANDLE TAGGING --
    const handleStudentClick = (student) => {
        setSelectedStudent(student);
        setIsModalOpen(true);
    };

    const handleSaveObservation = async (data) => {
        if (!selectedStudent) return;

        try {
            const payload = {
                student_id: selectedStudent.id,
                ...data // { attention_behavior: "...", notes: "..." }
            };

            await api.post('/observations/', payload);

            // Optional: Show success toast or animation
            console.log("Observation saved for", selectedStudent.name);
        } catch (error) {
            console.error("Failed to save observation", error);
            alert("Failed to save observation. Please try again.");
        }
    };

    return (
        <div className="min-h-screen bg-gray-900 text-white flex flex-col">

            {/* HEADER */}
            <div className="bg-gray-800 border-b border-gray-700 p-4 shadow-md z-10 sticky top-0">
                <div className="max-w-7xl mx-auto flex justify-between items-center">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => navigate('/dashboard')}
                            className="text-gray-400 hover:text-white transition-colors"
                        >
                            &larr; Exit
                        </button>
                        <div>
                            <h1 className="text-xl font-bold text-white">Live Class Mode</h1>
                            <p className="text-sm text-cyan-400 font-medium">Grade 3A • Mathematics</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <span className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></span>
                        <span className="text-sm text-gray-300">Live</span>
                    </div>
                </div>
            </div>

            {/* GRID CONTENT */}
            <div className="flex-1 overflow-y-auto p-6">
                <div className="max-w-7xl mx-auto">
                    {loading ? (
                        <div className="flex justify-center items-center h-64">
                            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-cyan-500"></div>
                        </div>
                    ) : (
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                            {students.map(student => (
                                <button
                                    key={student.id}
                                    onClick={() => handleStudentClick(student)}
                                    className="bg-gray-800 hover:bg-gray-700 border border-gray-700 hover:border-cyan-500/50 rounded-2xl p-6 flex flex-col items-center gap-3 transition-all transform hover:scale-105 hover:shadow-xl group"
                                >
                                    <div className="w-16 h-16 rounded-full bg-gradient-to-br from-gray-700 to-gray-600 flex items-center justify-center text-xl font-bold text-white shadow-inner group-hover:from-cyan-600 group-hover:to-blue-600 transition-all">
                                        {student.name.charAt(0)}
                                    </div>
                                    <div className="text-center">
                                        <h3 className="font-bold text-white truncate w-full max-w-[120px]">{student.name}</h3>
                                        <p className="text-xs text-gray-500 group-hover:text-cyan-300">Tap to tag</p>
                                    </div>
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* MODAL */}
            <QuickTagModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                studentName={selectedStudent?.name}
                onSave={handleSaveObservation}
            />

        </div>
    );
}

export default ClassroomView;
