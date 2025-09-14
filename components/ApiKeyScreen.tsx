import React, { useState } from 'react';
import { BrainCircuitIcon } from './icons';

interface ApiKeyScreenProps {
  onApiKeySubmit: (apiKey: string) => void;
  isLoading: boolean;
  error: string | null;
}

export const ApiKeyScreen: React.FC<ApiKeyScreenProps> = ({ onApiKeySubmit, isLoading, error }) => {
  const [apiKey, setApiKey] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (apiKey.trim()) {
      onApiKeySubmit(apiKey.trim());
    }
  };

  return (
    <div className="flex flex-col items-center justify-center h-full text-center p-4 animate-fade-in">
      <div className="max-w-lg w-full bg-gray-800/50 p-8 rounded-2xl border border-gray-700 backdrop-blur-sm">
        <div className="mb-6 p-5 bg-purple-500/20 rounded-full inline-block border-2 border-purple-400">
          <BrainCircuitIcon className="w-10 h-10 text-purple-300" />
        </div>
        <h1 className="text-3xl font-bold mb-3 bg-gradient-to-r from-purple-400 to-indigo-400 text-transparent bg-clip-text">
          Welcome!
        </h1>
        <p className="text-gray-400 mb-8">
          This app uses your own Google Gemini API key to power its AI features.
        </p>
        
        <div className="text-left space-y-4 mb-8 p-4 bg-gray-900/50 rounded-lg border border-gray-700">
            <h2 className="text-lg font-semibold text-center text-gray-200">How to get your key</h2>
            <ol className="list-decimal list-inside text-gray-400 space-y-2 text-sm">
                <li>Click the button below to go to Google AI Studio.</li>
                <li>Sign in with your Google account.</li>
                <li>Click "<span className="font-semibold text-purple-300">Get API key</span>", then "<span className="font-semibold text-purple-300">Create API key in new project</span>".</li>
                <li>Copy the generated key and paste it in the field below.</li>
            </ol>
        </div>

        <a 
          href="https://aistudio.google.com/app/apikey" 
          target="_blank" 
          rel="noopener noreferrer" 
          className="w-full mb-6 inline-block px-8 py-3 bg-blue-600 text-white font-bold rounded-lg text-lg shadow-lg hover:scale-105 hover:shadow-blue-500/30 transition-all duration-300"
        >
          Get Your API Key
        </a>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="password"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder="Paste your Gemini API key here"
            className="w-full p-3 bg-gray-900/70 border-2 border-gray-700 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-colors duration-300 text-gray-200"
            disabled={isLoading}
          />
          {error && <p className="text-red-400 text-sm">{error}</p>}
          <button
            type="submit"
            disabled={!apiKey.trim() || isLoading}
            className="w-full px-8 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-bold rounded-lg text-lg shadow-lg hover:scale-105 hover:shadow-purple-500/30 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:scale-100 flex items-center justify-center"
          >
            {isLoading ? (
              <>
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Validating...
              </>
            ) : "Save & Continue"}
          </button>
        </form>
         <p className="text-xs text-gray-500 mt-6">
          Your key is stored securely in your browser and is never sent to any servers besides Google's.
        </p>
      </div>
    </div>
  );
};
