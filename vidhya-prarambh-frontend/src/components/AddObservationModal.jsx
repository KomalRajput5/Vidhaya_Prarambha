import React, { useState } from 'react';
import api from '../services/api';

// This is our new, objective data structure
const BEHAVIOR_CHECKLISTS = {
  attention: [
    "Remained focused on the task",
    "Easily distracted by peers or surroundings",
    "Appeared tired or lost in thought (day-dreaming)",
    "Required frequent reminders to stay on task",
  ],
  instructions: [
    "Followed multi-step directions successfully",
    "Needed instructions repeated one-on-one",
    "Appeared confused but did not ask for help",
    "Began the task before instructions were complete",
  ],
  reading: [
    "Read fluently and with comprehension for their age",
    "Struggled to sound out or decode words",
    "Guessed at words based on pictures or context",
    "Showed frustration or avoided the reading task",
  ],
  writing: [
    "Wrote legibly with appropriate spacing",
    "Had difficulty forming letters or numbers",
    "Writing was disorganized or difficult to read",
    "Avoided writing tasks",
  ],
  social: [
    "Interacted positively with peers",
    "Struggled to share or take turns",
    "Preferred to play alone",
    "Had difficulty understanding social cues",
  ],
};


function AddObservationModal({ studentId, isOpen, onClose, onObservationAdded }) {
  // State now holds the selected behaviors and notes
  const [observationData, setObservationData] = useState({
    activity_conducted: '',
    attention_behavior: '',
    instruction_behavior: '',
    reading_behavior: '',
    writing_behavior: '',
    social_behavior: '',
    notes: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setObservationData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    // Simple validation to ensure at least one observation is made
    if (!observationData.activity_conducted && !observationData.attention_behavior && !observationData.instruction_behavior && !observationData.reading_behavior && !observationData.notes) {
      setError('Please provide the activity conducted or select at least one behavior.');
      return;
    }
    setLoading(true);
    setError('');

    try {
      // The payload now sends the descriptive strings
      const payload = {
        ...observationData,
        student_id: studentId,
      };

      const response = await api.post('/observations/', payload);
      onObservationAdded(response.data);
      onClose();
      // Reset the form for the next time it's opened
      setObservationData({
        activity_conducted: '', attention_behavior: '', instruction_behavior: '', reading_behavior: '',
        writing_behavior: '', social_behavior: '', notes: ''
      });
    } catch (err) {
      console.error("Failed to add observation:", err);
      setError(err.response?.data?.detail || "Could not save observation.");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  // Helper to render a checklist section
  const renderChecklist = (key, title) => (
    <div>
      <label className="block text-md font-medium text-gray-300">{title}</label>
      <div className="mt-2 space-y-2">
        {BEHAVIOR_CHECKLISTS[key].map(behavior => (
          <label key={behavior} className="flex items-center space-x-3 cursor-pointer">
            <input
              type="radio"
              name={`${key}_behavior`}
              value={behavior}
              checked={observationData[`${key}_behavior`] === behavior}
              onChange={handleChange}
              className="form-radio h-4 w-4 text-cyan-600 bg-gray-700 border-gray-600 focus:ring-cyan-500"
            />
            <span className="text-gray-200">{behavior}</span>
          </label>
        ))}
      </div>
    </div>
  );

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 flex justify-center items-center z-50 transition-opacity duration-300">
      <div className="bg-gray-800 p-8 rounded-lg shadow-xl w-full max-w-3xl transform transition-all duration-300">
        <h2 className="text-2xl font-bold text-white mb-6">Log New Observation</h2>
        <form onSubmit={handleSubmit} className="space-y-6">

          {/* Activity Conducted Input */}
          <div className="pt-2">
            <label htmlFor="activity_conducted" className="block text-md font-medium text-cyan-400 mb-2">
              Class Activity in Progress <span className="text-sm text-gray-400 font-normal">(e.g., Math Worksheet, Reading Circle)</span>
            </label>
            <input
              type="text"
              id="activity_conducted"
              name="activity_conducted"
              value={observationData.activity_conducted}
              onChange={handleChange}
              placeholder="What activity were the students doing?"
              className="mt-1 block w-full bg-gray-900 border border-gray-700 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-cyan-500 focus:border-cyan-500"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6 border-t border-gray-700 pt-6">
            {renderChecklist('attention', 'Attention & Focus')}
            {renderChecklist('instructions', 'Following Instructions')}
            {renderChecklist('reading', 'Reading Behavior')}
            {renderChecklist('writing', 'Writing Behavior')}
            {renderChecklist('social', 'Social Interaction')}
          </div>

          <div className="pt-4">
            <label htmlFor="notes" className="block text-sm font-medium text-gray-300">
              Additional Context or Specific Notes
            </label>
            <textarea id="notes" name="notes" rows="4" value={observationData.notes} onChange={handleChange}
              placeholder="e.g., 'This was observed during the morning math session. The student seemed tired today.'"
              className="mt-1 block w-full bg-gray-900 border border-gray-700 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-cyan-500 focus:border-cyan-500"></textarea>
          </div>

          {error && <p className="text-red-500 text-sm text-center">{error}</p>}

          <div className="flex justify-end space-x-4 pt-4">
            <button type="button" onClick={onClose} disabled={loading} className="px-5 py-2 text-sm font-medium text-gray-300 bg-gray-700 rounded-md hover:bg-gray-600">Cancel</button>
            <button type="submit" disabled={loading} className="px-5 py-2 text-sm font-medium text-white bg-green-600 rounded-md hover:bg-green-700 disabled:bg-green-800 disabled:cursor-not-allowed">
              {loading ? 'Saving...' : 'Save Observation'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default AddObservationModal;