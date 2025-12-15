import React from 'react';
import { UserPreferences } from '../types';

interface PreferencesModalProps {
  preferences: UserPreferences;
  onSave: (prefs: UserPreferences) => void;
  onClose: () => void;
}

const PreferencesModal: React.FC<PreferencesModalProps> = ({ preferences, onSave, onClose }) => {
  const [localPrefs, setLocalPrefs] = React.useState<UserPreferences>(preferences);

  const toggleInterest = (interest: string) => {
    setLocalPrefs(prev => {
      const exists = prev.interests.includes(interest);
      return {
        ...prev,
        interests: exists 
          ? prev.interests.filter(i => i !== interest)
          : [...prev.interests, interest]
      };
    });
  };

  const toggleDiet = (diet: string) => {
    setLocalPrefs(prev => {
      const exists = prev.dietaryRestrictions.includes(diet);
      return {
        ...prev,
        dietaryRestrictions: exists 
          ? prev.dietaryRestrictions.filter(d => d !== diet)
          : [...prev.dietaryRestrictions, diet]
      };
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-fade-in">
      <div className="bg-gray-900 w-full max-w-md rounded-2xl max-h-[90vh] overflow-y-auto border border-gray-700 shadow-2xl">
        <div className="p-6 space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-bold text-white">Your Profile</h2>
            <button onClick={onClose} className="text-gray-400 hover:text-white">✕</button>
          </div>

          {/* Budget */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Budget</label>
            <div className="grid grid-cols-3 gap-2">
              {['Cheap', 'Moderate', 'Expensive'].map((opt) => (
                <button
                  key={opt}
                  onClick={() => setLocalPrefs({ ...localPrefs, budget: opt as any })}
                  className={`py-2 px-3 rounded-lg text-sm font-medium transition-colors ${
                    localPrefs.budget === opt
                      ? 'bg-yellow-500 text-black'
                      : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>

          {/* Spice */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Spice Tolerance</label>
            <div className="grid grid-cols-4 gap-2">
              {['None', 'Mild', 'Medium', 'High'].map((opt) => (
                <button
                  key={opt}
                  onClick={() => setLocalPrefs({ ...localPrefs, spiceTolerance: opt as any })}
                  className={`py-2 px-1 rounded-lg text-xs font-medium transition-colors ${
                    localPrefs.spiceTolerance === opt
                      ? 'bg-red-500 text-white'
                      : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>

          {/* Diet */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Dietary Restrictions</label>
            <div className="flex flex-wrap gap-2">
              {['Vegetarian', 'Vegan', 'Halal', 'Gluten-Free', 'Nut Allergy'].map((opt) => (
                <button
                  key={opt}
                  onClick={() => toggleDiet(opt)}
                  className={`py-1 px-3 rounded-full text-sm border transition-colors ${
                    localPrefs.dietaryRestrictions.includes(opt)
                      ? 'bg-green-600 border-green-600 text-white'
                      : 'border-gray-600 text-gray-400 hover:border-gray-500'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>

          {/* Interests */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Interests</label>
            <div className="flex flex-wrap gap-2">
              {['History', 'Architecture', 'Hidden Gems', 'Street Food', 'Fine Dining', 'Art'].map((opt) => (
                <button
                  key={opt}
                  onClick={() => toggleInterest(opt)}
                  className={`py-1 px-3 rounded-full text-sm border transition-colors ${
                    localPrefs.interests.includes(opt)
                      ? 'bg-blue-600 border-blue-600 text-white'
                      : 'border-gray-600 text-gray-400 hover:border-gray-500'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>
          
           {/* Language */}
           <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Language</label>
            <select
                value={localPrefs.language}
                onChange={(e) => setLocalPrefs({...localPrefs, language: e.target.value as any})}
                className="w-full bg-gray-800 text-white rounded-lg p-2 border border-gray-700"
            >
                <option value="English">English</option>
                <option value="Chinese">Chinese (Simplified)</option>
                <option value="Spanish">Spanish</option>
            </select>
          </div>

          <button
            onClick={() => onSave(localPrefs)}
            className="w-full bg-yellow-500 hover:bg-yellow-400 text-black font-bold py-3 rounded-lg transition-colors"
          >
            Save Preferences
          </button>
        </div>
      </div>
    </div>
  );
};

export default PreferencesModal;
