import React, { useState, useCallback, useEffect } from 'react';
import { AppStatus } from './types';
import type { ConversationEntry, PersonalityResult } from './types';
import { analyzePersonality, validateApiKey } from './services/geminiService';

import { ApiKeyScreen } from './components/ApiKeyScreen';
import { StartScreen } from './components/StartScreen';
import { AssessmentScreen } from './components/QuestionScreen';
import { LoadingScreen } from './components/LoadingScreen';
import { Dashboard } from './components/Dashboard';

const questions = [
  "When working on a project, do you prefer detailed planning first, or jumping right in and figuring things out as you go?",
  "Do you usually feel more energized after spending time with people, or after having time alone?",
  "When making decisions, do you rely more on logic and facts, or on your feelings and values?",
  "Do you enjoy sticking to a fixed routine, or do you prefer keeping things flexible and spontaneous?",
  "When facing a new challenge, do you focus more on practical steps you can take now, or on big ideas and future possibilities?"
];

const API_KEY_STORAGE_KEY = 'geminiApiKey';
const APP_STORAGE_KEY = 'aiPersonalityApp';

const App: React.FC = () => {
  const [apiKey, setApiKey] = useState<string | null>(null);
  const [appStatus, setAppStatus] = useState<AppStatus>(AppStatus.Loading);
  const [conversation, setConversation] = useState<ConversationEntry[]>([]);
  const [personalityResult, setPersonalityResult] = useState<PersonalityResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  // On initial load, check for API key and saved session
  useEffect(() => {
    const savedApiKey = localStorage.getItem(API_KEY_STORAGE_KEY);
    if (savedApiKey) {
      setApiKey(savedApiKey);
      try {
        const savedStateJSON = localStorage.getItem(APP_STORAGE_KEY);
        if (savedStateJSON) {
          const savedState = JSON.parse(savedStateJSON);
          if (savedState.personalityResult) {
            setPersonalityResult(savedState.personalityResult);
            setAppStatus(AppStatus.Dashboard);
            return;
          }
        }
      } catch (e) {
        console.error("Failed to load state from localStorage:", e);
        localStorage.removeItem(APP_STORAGE_KEY);
      }
      setAppStatus(AppStatus.Start);
    } else {
      setAppStatus(AppStatus.ApiKeyEntry);
    }
  }, []);

  const handleApiKeySubmit = async (submittedKey: string) => {
    setIsLoading(true);
    setError(null);
    const isValid = await validateApiKey(submittedKey);
    if (isValid) {
      localStorage.setItem(API_KEY_STORAGE_KEY, submittedKey);
      setApiKey(submittedKey);
      setAppStatus(AppStatus.Start);
    } else {
      setError("Invalid API Key. Please check your key and try again.");
    }
    setIsLoading(false);
  };

  const handleLogout = () => {
    localStorage.removeItem(API_KEY_STORAGE_KEY);
    localStorage.removeItem(APP_STORAGE_KEY);
    setApiKey(null);
    setAppStatus(AppStatus.ApiKeyEntry);
    setPersonalityResult(null);
    setError(null);
    setIsLoading(false);
  };

  const handleStart = useCallback(() => {
    setError(null);
    setConversation([]);
    setAppStatus(AppStatus.Questions);
  }, []);

  const handleResetAssessment = () => {
    localStorage.removeItem(APP_STORAGE_KEY);
    setAppStatus(AppStatus.Start);
    setConversation([]);
    setPersonalityResult(null);
    setError(null);
    setIsLoading(false);
  };
  
  const handleAssessmentSubmit = useCallback(async (finalQuestions: string[], answers: string[]) => {
    if (!apiKey) {
      setError("API Key is missing. Please reset and enter a valid key.");
      setAppStatus(AppStatus.Error);
      return;
    }

    setIsLoading(true);
    
    const newConversation = finalQuestions.map((question, index) => ({
        question,
        answer: answers[index]
    }));
    setConversation(newConversation);

    try {
        setAppStatus(AppStatus.Loading);
        const result = await analyzePersonality(apiKey, newConversation);
        setPersonalityResult(result);
        setAppStatus(AppStatus.Dashboard);

        try {
            const newState = { personalityResult: result };
            localStorage.setItem(APP_STORAGE_KEY, JSON.stringify(newState));
        } catch (e) {
            console.error("Failed to save result to localStorage:", e);
        }
    } catch (e) {
      setError('An error occurred during analysis. Please try again.');
      setAppStatus(AppStatus.Error);
    } finally {
      setIsLoading(false);
    }
  }, [apiKey]);

  const renderContent = () => {
    switch (appStatus) {
      case AppStatus.ApiKeyEntry:
        return <ApiKeyScreen onApiKeySubmit={handleApiKeySubmit} isLoading={isLoading} error={error} />;
      case AppStatus.Start:
        return <StartScreen onStart={handleStart} onLogout={handleLogout} />;
      case AppStatus.Questions:
        return apiKey ? (
          <AssessmentScreen
            apiKey={apiKey}
            questions={questions}
            onSubmit={handleAssessmentSubmit}
            isLoading={isLoading}
          />
        ) : <LoadingScreen />;
      case AppStatus.Loading:
        return <LoadingScreen />;
      case AppStatus.Dashboard:
        return personalityResult && apiKey ? (
            <Dashboard 
                apiKey={apiKey} 
                result={personalityResult} 
                onReset={handleResetAssessment} 
                onLogout={handleLogout} 
            />
        ) : <LoadingScreen />;
      case AppStatus.Error:
        return (
          <div className="flex flex-col items-center justify-center h-full text-center p-4">
            <h2 className="text-2xl text-red-400 mb-4">Oops! Something went wrong.</h2>
            <p className="text-gray-300 mb-6">{error}</p>
            <button onClick={handleLogout} className="px-6 py-2 bg-purple-600 rounded-lg hover:bg-purple-700">
              Reset
            </button>
          </div>
        );
      default:
        return <StartScreen onStart={handleStart} onLogout={handleLogout} />;
    }
  };

  const isCenteredLayout = appStatus !== AppStatus.Dashboard;

  return (
    <div className="relative min-h-screen w-full bg-gray-900 text-white font-sans">
        <div className="absolute top-0 left-0 w-full h-full grid-background"></div>
        <div className="absolute inset-0 bg-gradient-to-b from-transparent to-gray-900"></div>
        <main className={`relative z-10 w-full ${isCenteredLayout ? 'h-screen flex flex-col items-center justify-center' : ''}`}>
            {renderContent()}
        </main>
        <style>{`
          .grid-background {
            background-image:
              linear-gradient(to right, rgba(168, 85, 247, 0.05) 1px, transparent 1px),
              linear-gradient(to bottom, rgba(168, 85, 247, 0.05) 1px, transparent 1px);
            background-size: 40px 40px;
          }
          @keyframes fade-in {
            from { opacity: 0; transform: translateY(10px); }
            to { opacity: 1; transform: translateY(0); }
          }
          .animate-fade-in {
            animation: fade-in 0.5s ease-out forwards;
          }
        `}</style>
    </div>
  );
};

export default App;
