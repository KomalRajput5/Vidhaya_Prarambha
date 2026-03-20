// src/components/AddStudentModal.jsx

import React, { useState } from 'react';
import api from '../services/api';
import Spinner from './Spinner';

function AddStudentModal({ isOpen, onClose, onStudentAdded }) {
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [dob, setDob] = useState('');
  const [rollNumber, setRollNumber] = useState('');
  const [ageGroup, setAgeGroup] = useState('4-7');
  const [parentEmail, setParentEmail] = useState('');
  const [parentMobile, setParentMobile] = useState('');

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Auto-calculate age when DOB changes
  React.useEffect(() => {
    if (dob) {
      const birthDate = new Date(dob);
      const today = new Date();
      let calculatedAge = today.getFullYear() - birthDate.getFullYear();
      const m = today.getMonth() - birthDate.getMonth();
      if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
        calculatedAge--;
      }
      setAge(calculatedAge);
    }
  }, [dob]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const newStudent = {
        name,
        age: age ? parseInt(age) : null,
        dob: dob || null,
        roll_number: rollNumber || null,
        parent_mobile: parentMobile || null,
        age_group: ageGroup,
        class_name: null,
        gender: null,
        parent_email: parentEmail || null,
        notes: null,
      };

      // ✅ IMPORTANT: trailing slash to prevent auth header loss
      const response = await api.post('/students/', newStudent);

      // Update dashboard immediately
      onStudentAdded(response.data);

      // Close modal
      onClose();

      // Reset form
      setName('');
      setAge('');
      setDob('');
      setRollNumber('');
      setParentMobile('');
      setAgeGroup('4-7');
      setParentEmail('');
    } catch (err) {
      console.error('Failed to add student:', err);
      setError(err.response?.data?.detail || 'Could not add student.');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
      <div className="bg-gray-800 p-8 rounded-lg shadow-xl w-full max-w-md">
        <h2 className="text-2xl font-bold text-white mb-6">Add New Student</h2>

        <form onSubmit={handleSubmit} className="space-y-4">

          <div className="grid grid-cols-2 gap-4">
            {/* Full Name */}
            <div className="col-span-2">
              <label className="block text-sm font-medium text-gray-300">
                Full Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1 w-full bg-gray-900 border border-gray-700 rounded-md px-3 py-2 text-white focus:ring-cyan-500 focus:border-cyan-500"
              />
            </div>

            {/* Roll Number */}
            <div>
              <label className="block text-sm font-medium text-gray-300">
                Roll Number
              </label>
              <input
                type="text"
                value={rollNumber}
                onChange={(e) => setRollNumber(e.target.value)}
                className="mt-1 w-full bg-gray-900 border border-gray-700 rounded-md px-3 py-2 text-white focus:ring-cyan-500 focus:border-cyan-500"
              />
            </div>

            {/* DOB */}
            <div>
              <label className="block text-sm font-medium text-gray-300">
                Date of Birth
              </label>
              <input
                type="date"
                value={dob}
                onChange={(e) => setDob(e.target.value)}
                className="mt-1 w-full bg-gray-900 border border-gray-700 rounded-md px-3 py-2 text-white focus:ring-cyan-500 focus:border-cyan-500"
              />
            </div>

            {/* Age (now auto-calculated or manual override) */}
            <div>
              <label className="block text-sm font-medium text-gray-300">
                Age
              </label>
              <input
                type="number"
                required
                value={age}
                onChange={(e) => setAge(e.target.value)}
                className="mt-1 w-full bg-gray-900 border border-gray-700 rounded-md px-3 py-2 text-white focus:ring-cyan-500 focus:border-cyan-500"
              />
            </div>

            {/* Age Group */}
            <div>
              <label className="block text-sm font-medium text-gray-300">
                Age Group
              </label>
              <select
                value={ageGroup}
                onChange={(e) => setAgeGroup(e.target.value)}
                className="mt-1 w-full bg-gray-900 border border-gray-700 rounded-md px-3 py-2 text-white focus:ring-cyan-500 focus:border-cyan-500"
              >
                <option value="4-7">4–7</option>
                <option value="8-12">8–12</option>
              </select>
            </div>
          </div>

          {/* Parent Email */}
          <div>
            <label className="block text-sm font-medium text-gray-300">
              Parent Email
            </label>
            <input
              type="email"
              value={parentEmail}
              onChange={(e) => setParentEmail(e.target.value)}
              placeholder="parent@example.com"
              className="mt-1 w-full bg-gray-900 border border-gray-700 rounded-md px-3 py-2 text-white focus:ring-cyan-500 focus:border-cyan-500"
            />
          </div>

          {/* Parent Mobile */}
          <div>
            <label className="block text-sm font-medium text-gray-300">
              Parent Mobile Number
            </label>
            <input
              type="tel"
              value={parentMobile}
              onChange={(e) => setParentMobile(e.target.value)}
              placeholder="+91 9876543210"
              className="mt-1 w-full bg-gray-900 border border-gray-700 rounded-md px-3 py-2 text-white focus:ring-cyan-500 focus:border-cyan-500"
            />
          </div>

          {error && <p className="text-red-500 text-sm">{error}</p>}

          <div className="flex justify-end space-x-4 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-4 py-2 bg-gray-700 text-gray-300 rounded-md hover:bg-gray-600"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 bg-cyan-600 text-white rounded-md hover:bg-cyan-700 disabled:bg-cyan-800 flex items-center justify-center w-32"
            >
              {loading ? (
                <>
                  <Spinner />
                  <span className="ml-2">Adding…</span>
                </>
              ) : (
                'Add Student'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default AddStudentModal;
