import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';
import AddStudentModal from '../components/AddStudentModal';
import { Link } from 'react-router-dom';

function TeacherDashboard() {
  const { logout } = useAuth();

  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);

  // ---------------------------
  // FETCH STUDENTS (CLEANED)
  // ---------------------------
  const fetchStudents = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await api.get('/students');

      // 🔒 SANITIZE STUDENT DATA HERE
      const cleanStudents = response.data.map((s) => ({
        ...s,
        id: Number(s.id),          // force numeric ID
        name: s.name?.trim(),      // clean name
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

  // ---------------------------
  // AFTER ADD STUDENT
  // ---------------------------
  const handleStudentAdded = (newStudent) => {
    const cleanedStudent = {
      ...newStudent,
      id: Number(newStudent.id),
      name: newStudent.name?.trim(),
    };

    setStudents((prev) => [...prev, cleanedStudent]);
  };



  return (
    <>
      <div className="min-h-screen bg-gray-900 text-white p-8">
        <div className="max-w-6xl mx-auto">


          {/* HEADER */}
          <div className="flex justify-between items-center mb-8">
            <h1 className="text-3xl font-bold text-cyan-400">Teacher Dashboard</h1>
            <div className="flex gap-4">
              <Link
                to="/classroom"
                className="px-6 py-2 bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-600 hover:to-green-700 text-white rounded-md font-bold shadow-lg flex items-center gap-2 animate-pulse"
              >
                🔴 Start Live Class
              </Link>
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
              <h2 className="text-2xl font-semibold">My Students</h2>
              <button
                onClick={() => setIsModalOpen(true)}
                className="px-4 py-2 bg-cyan-600 hover:bg-cyan-700 rounded-md font-semibold"
              >
                + Add New Student
              </button>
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
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                            {/* 🔑 THIS LINE FIXES /students%202 */}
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
                        <td colSpan="4" className="text-center py-4">
                          No students found. Click “Add New Student” to begin.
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

      {/* ADD STUDENT MODAL */}
      <AddStudentModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onStudentAdded={handleStudentAdded}
      />
    </>
  );
}

export default TeacherDashboard;
