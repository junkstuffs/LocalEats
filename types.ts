export enum ViewState {
  CAMERA = 'CAMERA',
  ANALYZING = 'ANALYZING',
  RESULT = 'RESULT',
  ERROR = 'ERROR'
}

export interface UserPreferences {
  dietaryRestrictions: string[];
  spiceTolerance: 'None' | 'Mild' | 'Medium' | 'High';
  budget: 'Cheap' | 'Moderate' | 'Expensive';
  interests: string[]; // e.g., "History", "Hidden Gems", "Architecture"
  language: 'English' | 'Chinese' | 'Spanish';
}

export interface GroundingChunk {
  web?: {
    uri: string;
    title: string;
  };
  maps?: {
    uri: string;
    title: string;
    placeId?: string;
  };
}

export interface AnalysisResult {
  text: string;
  groundingChunks?: GroundingChunk[];
}

export interface LocationData {
  latitude: number;
  longitude: number;
}
