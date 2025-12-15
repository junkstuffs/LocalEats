import React, { useState, useEffect } from 'react';
import CameraFeed from './components/CameraFeed';
import ResultCard from './components/ResultCard';
import PreferencesModal from './components/PreferencesModal';
import { identifyPlace, askFollowUp } from './services/geminiService';
import { ViewState, UserPreferences, AnalysisResult, LocationData } from './types';

// Initial default preferences
const defaultPreferences: UserPreferences = {
  dietaryRestrictions: [],
  spiceTolerance: 'Medium',
  budget: 'Moderate',
  interests: ['Local History', 'Must-try Food'],
  language: 'English'
};

const App: React.FC = () => {
  const [viewState, setViewState] = useState<ViewState>(ViewState.CAMERA);
  const [preferences, setPreferences] = useState<UserPreferences>(defaultPreferences);
  const [isPrefsOpen, setIsPrefsOpen] = useState(false);
  const [currentResult, setCurrentResult] = useState<AnalysisResult | null>(null);
  const [location, setLocation] = useState<LocationData | null>(null);
  const [isFollowUpLoading, setIsFollowUpLoading] = useState(false);

  // Get location on mount
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocation({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude
          });
        },
        (error) => {
          console.warn("Geolocation access denied or failed", error);
        }
      );
    }
  }, []);

  const handleCapture = async (imageBase64: string) => {
    setViewState(ViewState.ANALYZING);
    try {
      const result = await identifyPlace(imageBase64, location, preferences);
      setCurrentResult(result);
      setViewState(ViewState.RESULT);
    } catch (error) {
      console.error(error);
      alert("Failed to identify place. Please try again.");
      setViewState(ViewState.CAMERA);
    }
  };

  const handleFollowUp = async (question: string) => {
    if (!currentResult) return;
    
    setIsFollowUpLoading(true);
    try {
      // Append answer to existing text to create a running "chat" feel in the single card
      const newResult = await askFollowUp(currentResult.text, question, location);
      
      setCurrentResult(prev => prev ? ({
        ...prev,
        text: `${prev.text}\n\n**You:** ${question}\n\n**Guide:** ${newResult.text}`,
        // Merge grounding chunks if new ones exist
        groundingChunks: [...(prev.groundingChunks || []), ...(newResult.groundingChunks || [])]
      }) : null);
    } catch (error) {
        console.error("Follow up failed", error);
    } finally {
        setIsFollowUpLoading(false);
    }
  };

  const resetScanner = () => {
    setViewState(ViewState.CAMERA);
    setCurrentResult(null);
  };

  return (
    <div className="relative w-full h-screen bg-black text-white flex flex-col overflow-hidden">
      
      {/* Top Bar (Overlay) */}
      <div className="absolute top-0 left-0 right-0 z-30 flex justify-between items-center p-4 bg-gradient-to-b from-black/70 to-transparent">
        <h1 className="text-xl font-bold tracking-tight text-white drop-shadow-md">
          Local<span className="text-yellow-400">Eats</span>
        </h1>
        <button
          onClick={() => setIsPrefsOpen(true)}
          className="bg-black/40 backdrop-blur-md p-2 rounded-full border border-white/20 hover:bg-black/60 transition-colors"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
          </svg>
        </button>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 relative">
        <CameraFeed 
            onCapture={handleCapture} 
            isActive={viewState === ViewState.CAMERA} 
        />
        
        {/* Analyzing Overlay */}
        {viewState === ViewState.ANALYZING && (
          <div className="absolute inset-0 z-40 bg-black/60 backdrop-blur-sm flex flex-col items-center justify-center">
            <div className="w-16 h-16 border-4 border-yellow-500 border-t-transparent rounded-full animate-spin mb-4"></div>
            <p className="text-lg font-medium animate-pulse">Identifying Place...</p>
            <p className="text-sm text-gray-400 mt-2">Consulting Maps & Culture Database</p>
          </div>
        )}
      </div>

      {/* Results View */}
      {viewState === ViewState.RESULT && currentResult && (
        <ResultCard
          result={currentResult}
          onClose={resetScanner}
          onAskFollowUp={handleFollowUp}
          isProcessingFollowUp={isFollowUpLoading}
        />
      )}

      {/* Preferences Modal */}
      {isPrefsOpen && (
        <PreferencesModal
          preferences={preferences}
          onSave={(newPrefs) => {
            setPreferences(newPrefs);
            setIsPrefsOpen(false);
          }}
          onClose={() => setIsPrefsOpen(false)}
        />
      )}
    </div>
  );
};

export default App;
