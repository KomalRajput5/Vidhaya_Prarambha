// src/components/AnalysisResult-Modal.jsx

import React from 'react';
import { useAuth } from '../contexts/AuthContext';

function AnalysisResultModal({ isOpen, onClose, result }) {
  const { user } = useAuth();
  if (!isOpen) return null;

  // --- THIS IS THE FIX ---
  // A safe function to parse JSON strings from the backend.
  // If the input is already an array, return it.
  const safeJSONParse = (input) => {
    if (!input) return [];
    if (Array.isArray(input)) return input; // Already an array (from raw LLM response)

    try {
      const parsed = JSON.parse(input);
      // Ensure the output is always an array for consistent rendering
      return Array.isArray(parsed) ? parsed : [String(parsed)];
    } catch (error) {
      console.error("Failed to parse JSON string:", input, error);
      return [String(input)]; // Fallback to showing the raw string
    }
  };

  const renderList = (items) => {
    if (!items || items.length === 0) return <li>No items listed.</li>;
    return items.map((item, index) => (
      <li key={index} className="mb-2">{item}</li>
    ));
  };

  // Data Extraction: Handle both Raw LLM Response (new keys) and DB/Schema (old keys)

  // 1. Key Indicators
  // LLM: key_indicators (List), DB: flags (String)
  const keyIndicators = safeJSONParse(result?.flags || result?.key_indicators);

  // 2. Next Steps
  const nextSteps = safeJSONParse(result?.next_steps);

  // 3. Explanation
  // LLM: explanation (String), DB: explanations (String)
  const explanationText = result?.explanations || result?.explanation || "No explanation provided.";

  // 4. Recommendations
  let teacherRecs = [];
  let parentRecs = [];

  if (result) {
    // Try explicit fields (LLM or DB)
    if (result.teacher_recommendations) {
      teacherRecs = safeJSONParse(result.teacher_recommendations);
    }
    if (result.parent_recommendations) {
      parentRecs = safeJSONParse(result.parent_recommendations);
    }

    // Fallback: If empty, try combined 'recommendations' field (DB legacy)
    if (teacherRecs.length === 0 && parentRecs.length === 0 && result.recommendations) {
      try {
        // result.recommendations is a JSON string containing { teacher: [], parent: [] }
        const parsed = typeof result.recommendations === 'object' ? result.recommendations : JSON.parse(result.recommendations);
        if (parsed.teacher) teacherRecs = safeJSONParse(parsed.teacher);
        if (parsed.parent) parentRecs = safeJSONParse(parsed.parent);
      } catch (e) {
        console.error("Failed to parse combined recommendations:", e);
      }
    }
  }


  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 flex justify-center items-center z-50 p-4">
      <div className="bg-gray-800 p-8 rounded-lg shadow-xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-white">AI Analysis Report</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white text-3xl leading-none">&times;</button>
        </div>

        {/* Loading State */}
        {!result ? (
          <div className="text-center text-white p-8">
            <p className="text-lg">Analyzing, please wait...</p>
          </div>
        ) : result.risk_level === 'error' ? (
          <div className="text-center text-red-400 p-8">
            <h3 className="text-xl font-semibold mb-2">Analysis Failed</h3>
            <p>{result.explanations}</p>
          </div>
        ) : (
          <div className="space-y-6 text-gray-300">
            {/* Risk Assessment */}
            <div>
              <h3 className="text-lg font-semibold text-cyan-400 mb-2">Overall Risk Assessment</h3>
              <p className="capitalize text-xl font-bold">
                Risk Level: <span className={result.risk_level === 'high' ? 'text-red-500' : result.risk_level === 'medium' ? 'text-yellow-400' : 'text-green-400'}>{result.risk_level}</span> (Score: {result.risk_score?.toFixed(2)})
              </p>
            </div>
            {/* Explanation */}
            <div>
              <h3 className="text-lg font-semibold text-cyan-400 mb-2">Explanation (AI's Reasoning)</h3>
              <p className="bg-gray-900 p-4 rounded-md text-base text-gray-100">{explanationText}</p>
            </div>
            {/* Key Indicators */}
            <div>
              <h3 className="text-lg font-semibold text-cyan-400 mb-2">Key Behavioral Indicators (The Evidence)</h3>
              <ul className="list-disc list-inside bg-gray-900 p-4 rounded-md space-y-1">
                {renderList(keyIndicators)}
              </ul>
            </div>
            {/* Potential Challenges - This field might not exist in the new AI response, so we handle it gracefully */}
            {result.challenges && (
              <div>
                <h3 className="text-lg font-semibold text-cyan-400 mb-2">Potential Challenges Identified</h3>
                <p className="bg-gray-900 p-4 rounded-md text-base">{result.challenges}</p>
              </div>
            )}

            {/* Show recommendations based on user role */}
            {user?.role === 'teacher' && (
              <div>
                <h3 className="text-lg font-semibold text-cyan-400 mb-2">Recommendations for the Teacher</h3>
                <ul className="list-disc list-inside bg-gray-900 p-4 rounded-md space-y-1">
                  {renderList(teacherRecs)}
                </ul>
              </div>
            )}
            {user?.role === 'parent' && (
              <div>
                <h3 className="text-lg font-semibold text-green-400 mb-2">Recommendations for Home</h3>
                <ul className="list-disc list-inside bg-gray-900 p-4 rounded-md space-y-1">
                  {renderList(parentRecs)}
                </ul>
              </div>
            )}
            {/* Suggested Next Steps */}
            <div>
              <h3 className="text-lg font-semibold text-cyan-400 mb-2">Suggested Next Steps</h3>
              <ul className="list-disc list-inside bg-gray-900 p-4 rounded-md space-y-1">
                {renderList(nextSteps)}
              </ul>
            </div>
          </div>
        )}
        {/* Close Button */}
        <div className="flex justify-end pt-8">
          <button onClick={onClose} className="px-5 py-2 text-sm font-medium text-white bg-cyan-600 rounded-md hover:bg-cyan-700">
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

export default AnalysisResultModal;