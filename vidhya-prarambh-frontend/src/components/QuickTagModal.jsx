import React, { useState, useEffect } from 'react';

const QuickTagModal = ({ isOpen, onClose, studentName, onSave }) => {
    if (!isOpen) return null;

    const [activeTab, setActiveTab] = useState('engagement'); // 'engagement' or 'learning'
    const [selectedTags, setSelectedTags] = useState({});
    const [note, setNote] = useState('');
    const [isListening, setIsListening] = useState(false);

    const recognitionRef = React.useRef(null);
    const shouldKeepListening = React.useRef(false);

    // -- VOICE RECOGNITION SETUP --
    useEffect(() => {
        if (!('webkitSpeechRecognition' in window)) {
            console.warn("Browser does not support Web Speech API");
            return;
        }

        const recognition = new window.webkitSpeechRecognition();
        recognition.continuous = true; // Keep listening even if user pauses
        recognition.interimResults = true; // Show results while speaking
        recognition.lang = 'en-US';

        recognition.onstart = () => setIsListening(true);

        recognition.onend = () => {
            // AUTO-RESTART LOGIC
            if (shouldKeepListening.current) {
                try {
                    recognition.start();
                    console.log("Auto-restarting speech recognition...");
                } catch (e) {
                    console.log("Restart failed (maybe already started):", e);
                }
            } else {
                setIsListening(false);
            }
        };

        recognition.onerror = (event) => {
            console.error("Speech recognition error", event.error);
            if (event.error === 'not-allowed') {
                alert("Microphone access blocked. Please allow permissions.");
                shouldKeepListening.current = false;
                setIsListening(false);
            }
            if (event.error === 'aborted') {
                // Ignore aborted errors
            }
        };

        recognition.onresult = (event) => {
            let finalTranscript = '';
            // Loop through results to handle continuous stream
            for (let i = event.resultIndex; i < event.results.length; ++i) {
                if (event.results[i].isFinal) {
                    finalTranscript += event.results[i][0].transcript + ' ';
                }
            }

            if (finalTranscript) {
                setNote(prev => (prev + ' ' + finalTranscript).replace(/\s+/g, ' ').trim());
            }
        };

        recognitionRef.current = recognition;

        return () => {
            if (recognitionRef.current) {
                shouldKeepListening.current = false;
                recognitionRef.current.stop();
            }
        };
    }, []);

    const toggleListening = () => {
        if (!recognitionRef.current) {
            alert("Voice recording not supported in this browser.");
            return;
        }

        if (isListening) {
            shouldKeepListening.current = false;
            recognitionRef.current.stop();
            setIsListening(false);
        } else {
            shouldKeepListening.current = true;
            try {
                recognitionRef.current.start();
            } catch (err) {
                console.error("Failed to start:", err);
            }
        }
    };


    // -- TAGGING LOGIC --
    // Helper to toggle a tag
    const toggleTag = (category, tagLabel, fieldName, fieldValue) => {
        setSelectedTags(prev => {
            const key = `${fieldName}:${fieldValue}`; // Unique key for this specific tag value
            if (prev[key]) {
                const newState = { ...prev };
                delete newState[key];
                return newState;
            } else {
                return { ...prev, [key]: { field: fieldName, value: fieldValue, label: tagLabel } };
            }
        });
    };

    const isSelected = (tagLabel) => {
        // Inefficient but fine for small list
        return Object.values(selectedTags).some(t => t.label === tagLabel);
    };

    const handleSave = () => {
        // Convert selectedTags object back to the payload expected by the API
        const observationData = {
            attention_behavior: null,
            instruction_behavior: null,
            reading_behavior: null,
            writing_behavior: null,
            social_behavior: null,
            notes: note
        };

        Object.values(selectedTags).forEach(tag => {
            observationData[tag.field] = tag.value;
        });

        onSave(observationData);

        // Reset
        setSelectedTags({});
        setNote('');
        onClose();
    };

    // -- PREDEFINED TAGS --
    const engagementTags = [
        { label: "Low Attention", field: "attention_behavior", value: "Low Attention" },
        { label: "Overactive", field: "social_behavior", value: "Overactive" },
        { label: "Passive / Quiet", field: "social_behavior", value: "Passive" },
        { label: "Disruptive", field: "social_behavior", value: "Disruptive" },
    ];

    const learningTags = [
        { label: "Instruction Difficulty", field: "instruction_behavior", value: "Struggling" },
        { label: "Concept Confusion", field: "instruction_behavior", value: "Confused" },
        { label: "Slow Writing", field: "writing_behavior", value: "Slow" },
        { label: "Reading Struggle", field: "reading_behavior", value: "Struggling" },
    ];

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 backdrop-blur-sm flex justify-center items-end sm:items-center z-50 p-4 transition-all">
            {/* Modal Content - Glassmorphism */}
            <div className="bg-gray-900 bg-opacity-90 border border-gray-700 rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]">

                {/* Header */}
                <div className="px-6 py-4 border-b border-gray-800 flex justify-between items-center bg-gray-800">
                    <div>
                        <h2 className="text-xl font-bold text-white flex items-center gap-2">
                            📝 Quick Tag: <span className="text-cyan-400">{studentName}</span>
                        </h2>
                    </div>
                    <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                {/* Tabs */}
                <div className="flex p-2 bg-gray-900 gap-2">
                    <button
                        onClick={() => setActiveTab('engagement')}
                        className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${activeTab === 'engagement' ? 'bg-cyan-600 text-white shadow-lg' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'}`}
                    >
                        Engagement & Social
                    </button>
                    <button
                        onClick={() => setActiveTab('learning')}
                        className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${activeTab === 'learning' ? 'bg-purple-600 text-white shadow-lg' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'}`}
                    >
                        Start Learning
                    </button>
                </div>

                {/* Scrollable Content */}
                <div className="p-6 overflow-y-auto flex-1">

                    {/* Tag Grid */}
                    <div className="grid grid-cols-2 gap-3 mb-6">
                        {(activeTab === 'engagement' ? engagementTags : learningTags).map((tag) => (
                            <button
                                key={tag.label}
                                onClick={() => toggleTag(activeTab, tag.label, tag.field, tag.value)}
                                className={`p-4 rounded-xl border-2 text-left transition-all duration-200 flex items-center justify-between group
                            ${isSelected(tag.label)
                                        ? 'border-cyan-500 bg-cyan-900/30 text-white shadow-[0_0_15px_rgba(6,182,212,0.3)]'
                                        : 'border-gray-700 bg-gray-800 text-gray-300 hover:border-gray-500 hover:bg-gray-750'
                                    }`}
                            >
                                <span className="font-medium">{tag.label}</span>
                                {isSelected(tag.label) && (
                                    <span className="text-cyan-400">
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                        </svg>
                                    </span>
                                )}
                            </button>
                        ))}
                    </div>

                    {/* Voice Notes Section */}
                    <div className="bg-gray-800 rounded-xl p-4 border border-gray-700">
                        <div className="flex justify-between items-center mb-2">
                            <label className="text-sm text-gray-400 font-medium uppercase tracking-wider">Voice Note</label>
                            <button
                                onClick={toggleListening}
                                className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold transition-all ${isListening
                                    ? 'bg-red-500 text-white animate-pulse shadow-[0_0_10px_rgba(239,68,68,0.6)]'
                                    : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                                    }`}
                            >
                                {isListening ? (
                                    <>
                                        <span className="w-2 h-2 bg-white rounded-full animate-ping"></span>
                                        Listening...
                                    </>
                                ) : (
                                    <>
                                        🎤 Tap to Record
                                    </>
                                )}
                            </button>
                        </div>
                        <textarea
                            value={note}
                            onChange={(e) => setNote(e.target.value)}
                            placeholder="Speak or type additional context here..."
                            className="w-full bg-gray-900 text-white rounded-lg p-3 border border-gray-700 focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 outline-none resize-none h-24 text-sm"
                        />
                    </div>
                </div>

                {/* Footer Actions */}
                <div className="p-4 border-t border-gray-800 bg-gray-900 flex gap-3">
                    <button
                        onClick={onClose}
                        className="flex-1 py-3 rounded-xl bg-gray-800 text-gray-300 font-medium hover:bg-gray-700 transition-colors"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleSave}
                        className="flex-1 py-3 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 text-white font-bold shadow-lg hover:shadow-cyan-500/30 transition-all transform active:scale-95"
                    >
                        Save Observation
                    </button>
                </div>

            </div>
        </div>
    );
};

export default QuickTagModal;
