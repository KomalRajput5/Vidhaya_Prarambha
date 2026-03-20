// src/pages/StudentDetailPage.jsx

import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';

import AddObservationModal from '../components/AddObservationModal';
import AnalysisResultModal from '../components/AnalysisResultModal';

function StudentDetailPage() {
  const { studentId } = useParams();

  // ✅ SANITIZE ROUTE PARAM ONCE
  const cleanStudentId = Number(String(studentId).trim());

  const [student, setStudent] = useState(null);
  const [observations, setObservations] = useState([]);
  const [parentRoutines, setParentRoutines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [isObsModalOpen, setIsObsModalOpen] = useState(false);
  const [isAnalysisModalOpen, setIsAnalysisModalOpen] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState(null);

  const { logout, user } = useAuth();

  // -----------------------------
  // FETCH STUDENT + OBSERVATIONS
  // -----------------------------
  useEffect(() => {
    if (!cleanStudentId || Number.isNaN(cleanStudentId)) {
      setError('Invalid student ID.');
      setLoading(false);
      return;
    }

    const fetchData = async () => {
      setLoading(true);
      try {
        // ✅ FIXED ENDPOINT (NO SPACE)
        const studentRes = await api.get(`/students/${cleanStudentId}`);
        setStudent(studentRes.data);

        const observationsRes = await api.get(
          `/observations/student/${cleanStudentId}`
        );

        setObservations(
          observationsRes.data.sort(
            (a, b) => new Date(b.date) - new Date(a.date)
          )
        );

        try {
          const parentRes = await api.get(`/parent-routines/student/${cleanStudentId}`);
          setParentRoutines(
            parentRes.data.sort(
              (a, b) => new Date(b.date) - new Date(a.date)
            )
          );
        } catch (err) {
          console.error("Failed to fetch parent routines", err);
          setParentRoutines([]);
        }

        try {
          const analysisRes = await api.get(`/analysis/student/${cleanStudentId}`);
          if (analysisRes.data && analysisRes.data.length > 0) {
            setAnalysisResult(analysisRes.data[0]);
          }
        } catch (err) {
          console.error("Failed to fetch analysis", err);
        }

        setError('');
      } catch (err) {
        console.error(err);
        setError('Could not load data for this student.');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [cleanStudentId]);

  // -----------------------------
  // ADD OBSERVATION
  // -----------------------------
  const handleObservationAdded = (newObservation) => {
    setObservations((prev) => [newObservation, ...prev]);
  };

  // AI Analysis is generated via batch on TeacherDashboard now.
  // UI STATES
  // -----------------------------
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 text-white flex justify-center items-center">
        <p>Loading...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-900 text-white flex justify-center items-center">
        <p className="text-red-500">{error}</p>
      </div>
    );
  }

  return (
    <>
      <div className="min-h-screen bg-gray-900 text-white p-8">
        <div className="max-w-6xl mx-auto">

          {/* HEADER */}
          <div className="flex justify-between items-center mb-8">
            <div>
              <Link
                to="/dashboard"
                className="text-cyan-400 hover:text-cyan-300 mb-4 inline-block"
              >
                &larr; Back to Dashboard
              </Link>
              <h1 className="text-4xl font-bold">{student?.name}</h1>
              <p className="text-gray-400">
                Age: {student?.age} | Group: {student?.age_group}
              </p>
            </div>

            <button
              onClick={logout}
              className="px-4 py-2 bg-red-600 hover:bg-red-700 rounded-md font-semibold"
            >
              Logout
            </button>
          </div>

          {/* OBSERVATIONS */}
          <div className="bg-gray-800 p-6 rounded-lg shadow-lg">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-semibold">Observations</h2>
              <div>
                {user?.role !== 'admin' && (
                  <>
                    <button
                      onClick={() => setIsObsModalOpen(true)}
                      className="px-4 py-2 mr-4 bg-green-600 hover:bg-green-700 rounded-md font-semibold"
                    >
                      + Add Observation
                    </button>

                    {analysisResult ? (
                      <button
                        onClick={() => setIsAnalysisModalOpen(true)}
                        className="px-4 py-2 bg-purple-600 hover:bg-purple-700 rounded-md font-semibold text-white shadow-md transition"
                      >
                        View Weekly Report
                      </button>
                    ) : (
                      <span className="text-gray-400 text-sm italic mr-2">No weekly report generated yet.</span>
                    )}
                  </>
                )}
              </div>
            </div>

            <div className="space-y-4 mt-4">
              {observations.length > 0 ? (
                observations.map((obs) => (
                  <div key={obs.id} className="bg-gray-700 p-4 rounded-lg">
                    <div className="flex justify-between items-center text-gray-300">
                      <p className="font-bold">
                        Date: {obs.date}
                      </p>
                      {obs.activity_conducted && (
                        <p className="text-sm font-semibold text-cyan-400 bg-cyan-900/30 px-3 py-1 rounded-full border border-cyan-800">
                          {obs.activity_conducted}
                        </p>
                      )}
                    </div>

                    <div className="mt-3 border-t border-gray-600 pt-3 text-sm space-y-2">
                      {obs.attention_behavior && (
                        <p>
                          <span className="font-semibold text-gray-400">
                            Attention:
                          </span>{' '}
                          {obs.attention_behavior}
                        </p>
                      )}
                      {obs.instruction_behavior && (
                        <p>
                          <span className="font-semibold text-gray-400">
                            Instructions:
                          </span>{' '}
                          {obs.instruction_behavior}
                        </p>
                      )}
                      {obs.writing_behavior && (
                        <p>
                          <span className="font-semibold text-gray-400">
                            Writing:
                          </span>{' '}
                          {obs.writing_behavior}
                        </p>
                      )}
                      {obs.notes && (
                        <p className="mt-2 pt-2 border-t border-gray-600">
                          <span className="font-semibold text-gray-400">
                            Teacher Notes:
                          </span>{' '}
                          {obs.notes}
                        </p>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-gray-400 text-center py-4">
                  No teacher observations have been logged.
                </p>
              )}
            </div>
          </div>

          {/* PARENT ROUTINES / HOME BEHAVIOR */}
          <div className="bg-gray-800 p-6 rounded-lg shadow-lg mt-8">
            <h2 className="text-2xl font-semibold mb-4 text-cyan-400">Home Routine & Behavior (Parent Forms)</h2>
            <div className="space-y-4">
              {parentRoutines.length > 0 ? (
                parentRoutines.map((routine) => (
                  <div key={routine.id} className="bg-gray-700 p-4 rounded-lg border border-gray-600 relative">
                    <span className="absolute top-4 right-4 text-xs font-bold px-2 py-1 bg-cyan-900 text-cyan-200 rounded-full">
                      Parent Submitted
                    </span>
                    <p className="font-bold text-gray-300 mb-2">
                      Date: {routine.date}
                    </p>
                    <div className="mt-3 border-t border-gray-600 pt-3 text-sm grid grid-cols-1 md:grid-cols-2 gap-4 text-gray-300">
                      <div>
                        <p><span className="text-cyan-400">Recognizes Letters:</span> {routine.recognizes_letters}</p>
                        <p><span className="text-cyan-400">Identifies Sounds:</span> {routine.identifies_beginning_sounds}</p>
                        <p><span className="text-cyan-400">Struggles to Speak:</span> {routine.struggles_to_speak_clearly}</p>
                        <p><span className="text-cyan-400">Recognizes Numbers:</span> {routine.recognizes_numbers}</p>
                        <p><span className="text-cyan-400">Counts Objects:</span> {routine.counts_objects_accurately}</p>
                      </div>
                      <div>
                        <p><span className="text-cyan-400">Follows Instructions:</span> {routine.follows_two_step_instructions}</p>
                        <p><span className="text-cyan-400">Forgets Instructions:</span> {routine.forgets_instructions_quickly}</p>
                        <p><span className="text-cyan-400">Stays Focused (15m):</span> {routine.stays_focused_15_minutes}</p>
                        <p><span className="text-cyan-400">Consistent Sleep:</span> {routine.has_consistent_sleep_schedule}</p>
                        <p><span className="text-cyan-400">Seems Tired:</span> {routine.seems_tired_or_low_energy}</p>
                      </div>
                    </div>
                    {routine.parent_notes && (
                      <p className="mt-3 pt-3 border-t border-gray-600 text-sm italic text-gray-300">
                        <span className="font-semibold text-cyan-400 not-italic">Parent Notes:</span> {routine.parent_notes}
                      </p>
                    )}
                  </div>
                ))
              ) : (
                <p className="text-gray-400 text-center py-4 bg-gray-900/50 rounded-lg border border-dashed border-gray-700">
                  No home behavior forms have been submitted by the parent yet.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* MODALS */}
      <AddObservationModal
        studentId={cleanStudentId}
        isOpen={isObsModalOpen}
        onClose={() => setIsObsModalOpen(false)}
        onObservationAdded={handleObservationAdded}
      />

      <AnalysisResultModal
        isOpen={isAnalysisModalOpen}
        onClose={() => setIsAnalysisModalOpen(false)}
        result={analysisResult}
      />
    </>
  );
}

export default StudentDetailPage;
