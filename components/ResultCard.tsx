import React, { useState, useEffect } from 'react';
import { AnalysisResult, GroundingChunk } from '../types';

interface ResultCardProps {
  result: AnalysisResult;
  onClose: () => void;
  onAskFollowUp: (question: string) => Promise<void>;
  isProcessingFollowUp: boolean;
}

const ResultCard: React.FC<ResultCardProps> = ({ result, onClose, onAskFollowUp, isProcessingFollowUp }) => {
  const [question, setQuestion] = useState('');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isListening, setIsListening] = useState(false);

  // Helper to render markdown-like text safely
  const renderText = (text: string) => {
    return text.split('\n').map((line, idx) => {
      // Bold handling
      const parts = line.split(/(\*\*.*?\*\*)/g);
      return (
        <p key={idx} className="mb-2 text-gray-300 leading-relaxed">
          {parts.map((part, i) => 
            part.startsWith('**') && part.endsWith('**') ? (
              <span key={i} className="font-bold text-white">{part.replace(/\*\*/g, '')}</span>
            ) : (
              part
            )
          )}
        </p>
      );
    });
  };

  const handleSpeak = () => {
    if ('speechSynthesis' in window) {
      if (isSpeaking) {
        window.speechSynthesis.cancel();
        setIsSpeaking(false);
      } else {
        const utterance = new SpeechSynthesisUtterance(result.text.replace(/\*/g, ''));
        utterance.onend = () => setIsSpeaking(false);
        window.speechSynthesis.speak(utterance);
        setIsSpeaking(true);
      }
    }
  };
  
  // Stop speaking when component unmounts
  useEffect(() => {
    return () => {
        window.speechSynthesis.cancel();
    }
  }, []);

  const handleMicInput = () => {
    // Basic Web Speech API implementation
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.lang = 'en-US';
      recognition.start();
      setIsListening(true);

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setQuestion(transcript);
        onAskFollowUp(transcript); // Auto submit on voice end
        setIsListening(false);
      };

      recognition.onerror = () => setIsListening(false);
      recognition.onend = () => setIsListening(false);
    } else {
      alert("Voice input not supported in this browser.");
    }
  };

  const handleSubmitQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (question.trim()) {
      onAskFollowUp(question);
      setQuestion('');
    }
  };

  return (
    <div className="absolute inset-x-0 bottom-0 bg-gray-900 border-t border-gray-700 rounded-t-3xl shadow-2xl max-h-[85vh] flex flex-col animate-slide-up transition-transform duration-300">
      
      {/* Handle / Drag Indicator */}
      <div className="flex justify-center pt-3 pb-1" onClick={onClose}>
        <div className="w-12 h-1.5 bg-gray-600 rounded-full cursor-pointer hover:bg-gray-500"></div>
      </div>

      <div className="flex-1 overflow-y-auto p-6 pt-2">
        {/* Header Actions */}
        <div className="flex justify-end gap-3 mb-4">
           <button 
            onClick={handleSpeak}
            className={`p-2 rounded-full transition-colors ${isSpeaking ? 'bg-yellow-500 text-black' : 'bg-gray-800 text-white'}`}
            title="Read Aloud"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
            </svg>
          </button>
        </div>

        {/* AI Content */}
        <div className="prose prose-invert max-w-none text-sm">
          {renderText(result.text)}
        </div>

        {/* Grounding / Maps Links */}
        {result.groundingChunks && result.groundingChunks.length > 0 && (
            <div className="mt-6">
                <h4 className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-3">Sources & Maps</h4>
                <div className="space-y-2">
                    {result.groundingChunks.map((chunk, i) => {
                        if (chunk.maps) {
                            return (
                                <a 
                                    key={i} 
                                    href={chunk.maps.uri} 
                                    target="_blank" 
                                    rel="noopener noreferrer"
                                    className="flex items-center p-3 bg-gray-800 rounded-lg hover:bg-gray-750 transition border border-gray-700 hover:border-blue-500 group"
                                >
                                    <span className="w-8 h-8 rounded-full bg-blue-900/50 flex items-center justify-center mr-3 group-hover:bg-blue-600 transition-colors">
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-blue-400 group-hover:text-white" viewBox="0 0 20 20" fill="currentColor">
                                            <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                                        </svg>
                                    </span>
                                    <div>
                                        <p className="font-semibold text-blue-400 group-hover:text-blue-300 text-sm">{chunk.maps.title}</p>
                                        <p className="text-xs text-gray-400">View on Google Maps</p>
                                    </div>
                                </a>
                            )
                        }
                        if (chunk.web) {
                             return (
                                <a 
                                    key={i} 
                                    href={chunk.web.uri} 
                                    target="_blank" 
                                    rel="noopener noreferrer"
                                    className="flex items-center p-2 rounded hover:bg-gray-800 text-xs text-blue-400 truncate"
                                >
                                    🔗 {chunk.web.title}
                                </a>
                             )
                        }
                        return null;
                    })}
                </div>
            </div>
        )}
      </div>

      {/* Follow-up Input */}
      <div className="p-4 bg-gray-800 border-t border-gray-700">
        <form onSubmit={handleSubmitQuestion} className="relative flex items-center">
            <button 
                type="button" 
                onClick={handleMicInput}
                className={`absolute left-2 p-2 rounded-full ${isListening ? 'bg-red-500 animate-pulse' : 'text-gray-400 hover:text-white'}`}
            >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M7 4a3 3 0 016 0v4a3 3 0 11-6 0V4zm4 10.93A7.001 7.001 0 0017 8a1 1 0 10-2 0A5 5 0 015 8a1 1 0 00-2 0 7.001 7.001 0 006 6.93V17H6a1 1 0 100 2h8a1 1 0 100-2h-3v-2.07z" clipRule="evenodd" />
                </svg>
            </button>
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Ask a follow-up..."
            disabled={isProcessingFollowUp}
            className="w-full bg-gray-900 text-white rounded-full py-3 pl-12 pr-12 border border-gray-600 focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500 outline-none text-sm"
          />
          <button 
            type="submit" 
            disabled={!question.trim() || isProcessingFollowUp}
            className="absolute right-2 p-2 text-yellow-500 disabled:opacity-50 hover:text-yellow-400"
          >
            {isProcessingFollowUp ? (
                 <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                 <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                 <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
               </svg>
            ) : (
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-8.707l-3-3a1 1 0 00-1.414 0l-3 3a1 1 0 001.414 1.414L9 9.414V13a1 1 0 102 0V9.414l1.293 1.293a1 1 0 001.414-1.414z" clipRule="evenodd" />
                </svg>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ResultCard;
