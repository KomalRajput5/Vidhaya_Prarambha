import React, { useState } from 'react';
import api from '../services/api';

function ParentRoutineForm({ studentId, onClose, onRefresh }) {
  const [formData, setFormData] = useState({
    recognizes_letters: 'Yes',
    identifies_beginning_sounds: 'Yes',
    struggles_to_speak_clearly: 'No',
    recognizes_numbers: 'Yes',
    counts_objects_accurately: 'Yes',
    follows_two_step_instructions: 'Yes',
    forgets_instructions_quickly: 'No',
    stays_focused_15_minutes: 'Yes',
    has_consistent_sleep_schedule: 'Yes',
    seems_tired_or_low_energy: 'No',
    parent_notes: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const questions = [
    { key: "recognizes_letters", label: "1️⃣ Does your child recognize letters of the alphabet correctly?", category: "🧠 Language & Communication" },
    { key: "identifies_beginning_sounds", label: "2️⃣ Can your child identify beginning sounds of simple words (like 'b' in 'ball')?", category: null },
    { key: "struggles_to_speak_clearly", label: "3️⃣ Does your child struggle to speak clearly or mispronounce common words?", category: null },
    { key: "recognizes_numbers", label: "4️⃣ Can your child recognize numbers appropriate for their age?", category: "🔢 Early Math Skills" },
    { key: "counts_objects_accurately", label: "5️⃣ Can your child count objects accurately without skipping numbers?", category: null },
    { key: "follows_two_step_instructions", label: "6️⃣ Can your child follow two-step instructions?", category: "🧠 Attention & Memory" },
    { key: "forgets_instructions_quickly", label: "7️⃣ Does your child forget instructions quickly after hearing them?", category: null },
    { key: "stays_focused_15_minutes", label: "8️⃣ Can your child stay focused on one activity for at least 10–15 minutes?", category: null },
    { key: "has_consistent_sleep_schedule", label: "9️⃣ Does your child have a consistent sleep schedule?", category: "🌙 Sleep & Routine" },
    { key: "seems_tired_or_low_energy", label: "🔟 Does your child seem tired, irritable, or low-energy during learning activities?", category: null },
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccessMsg('');

    try {
      await api.post('/parent-routines/', {
        student_id: studentId,
        ...formData
      });

      // No longer automatically triggering analysis here so teacher gets to review it first!
      setSuccessMsg('Form submitted successfully! The teacher will review this data during their next AI Analysis.');
      setTimeout(() => {
        onRefresh();
        onClose();
      }, 2000);
    } catch (err) {
      console.error('Error submitting form:', err);
      setError('Failed to submit form. Ensure you have network connectivity.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50">
      <div className="bg-gray-800 rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col border border-gray-700 relative text-white">

        {/* Header */}
        <div className="p-6 border-b border-gray-700 relative flex-shrink-0">
          <button
            onClick={onClose}
            className="absolute top-6 right-6 text-gray-400 hover:text-white"
          >
            ✕
          </button>
          <h2 className="text-2xl font-bold text-cyan-400">Log Home Routine & Behavior</h2>
          <p className="text-sm text-gray-400 mt-1">
            Your input helps the teacher generate a more accurate AI assessment for your child.
          </p>
        </div>

        {/* Scrollable Form Content */}
        <div className="p-6 overflow-y-auto flex-grow form-scrollbar">
          {error && <div className="bg-red-900/50 p-3 rounded text-red-200 mb-4 text-sm font-semibold">{error}</div>}
          {successMsg && <div className="bg-green-900/50 p-3 rounded text-green-200 mb-4 text-sm font-semibold">{successMsg}</div>}

          <form id="parent-form" onSubmit={handleSubmit} className="space-y-6">
            {questions.map((q, idx) => (
              <div key={q.key}>
                {q.category && <h3 className="text-lg font-bold text-purple-400 mb-3 mt-6 border-b border-gray-700 pb-1">{q.category}</h3>}
                <div className="bg-gray-750 p-4 rounded-lg border border-gray-700">
                  <label className="block text-sm font-medium text-gray-200 mb-3">{q.label}</label>
                  <select
                    className="w-full p-2.5 bg-gray-900 border border-gray-600 rounded text-white focus:ring-cyan-500 focus:border-cyan-500 transition-colors"
                    value={formData[q.key]}
                    onChange={(e) => setFormData({ ...formData, [q.key]: e.target.value })}
                  >
                    <option value="Yes">Yes</option>
                    <option value="Sometimes">Sometimes</option>
                    <option value="No">No</option>
                  </select>
                </div>
              </div>
            ))}

            <div className="mt-8">
              <label className="block text-sm font-bold text-gray-200 mb-2 mt-4 border-b border-gray-700 pb-1">Additional Parent Notes</label>
              <textarea
                className="w-full p-3 bg-gray-900 border border-gray-600 rounded text-white focus:ring-cyan-500 focus:border-cyan-500 transition-colors h-24"
                placeholder="Any notable behaviors, diet changes, or activities at home?"
                value={formData.parent_notes}
                onChange={(e) => setFormData({ ...formData, parent_notes: e.target.value })}
              />
            </div>
          </form>
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-gray-700 flex-shrink-0 bg-gray-800 rounded-b-lg">
          <button
            type="submit"
            form="parent-form"
            disabled={loading || successMsg !== ''}
            className={`w-full py-3.5 rounded-md font-bold text-white transition shadow-md ${loading || successMsg !== '' ? 'bg-cyan-600/50 cursor-not-allowed' : 'bg-cyan-600 hover:bg-cyan-700 hover:shadow-cyan-900/50'
              }`}
          >
            {loading ? 'Submitting Form...' : 'Submit to Teacher'}
          </button>
        </div>

      </div>
    </div>
  );
}

export default ParentRoutineForm;