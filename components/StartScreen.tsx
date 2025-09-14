import React from 'react';
import { BrainCircuitIcon, UserIcon, BriefcaseIcon, LightbulbIcon, CalendarCheckIcon, LogOutIcon } from './icons';

interface StartScreenProps {
  onStart: () => void;
  onLogout: () => void;
}

export const StartScreen: React.FC<StartScreenProps> = ({ onStart, onLogout }) => {
  return (
    <div className="relative flex flex-col items-center justify-center h-full text-center p-4 animate-fade-in">
       <button 
            onClick={onLogout} 
            className="absolute top-4 right-4 px-4 py-2 bg-gray-700/50 hover:bg-gray-600/50 text-gray-300 font-semibold rounded-full transition-colors duration-300 inline-flex items-center gap-2 text-sm"
        >
            <LogOutIcon className="w-4 h-4" /> Reset Key
        </button>
      <div className="max-w-3xl">
        <div className="mb-8 p-6 bg-purple-500/20 rounded-full inline-block border-2 border-purple-400">
          <BrainCircuitIcon className="w-16 h-16 text-purple-300" />
        </div>
        <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-purple-400 to-indigo-400 text-transparent bg-clip-text">
          Discover Your Inner Compass
        </h1>
        <p className="text-lg text-gray-300 mb-12 max-w-2xl mx-auto">
          Answer a few questions from our AI to uncover your MBTI personality type and get personalized career and side hustle recommendations.
        </p>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-left mb-12 max-w-2xl mx-auto">
          <div className="flex items-start space-x-4">
            <div className="flex-shrink-0 mt-1 p-2 bg-gray-700/50 rounded-lg">
              <UserIcon className="w-6 h-6 text-purple-300" />
            </div>
            <div>
              <h3 className="font-semibold text-white">In-Depth Personality Profile</h3>
              <p className="text-gray-400 text-sm">Understand your strengths, weaknesses, and communication style.</p>
            </div>
          </div>
          <div className="flex items-start space-x-4">
            <div className="flex-shrink-0 mt-1 p-2 bg-gray-700/50 rounded-lg">
              <BriefcaseIcon className="w-6 h-6 text-green-300" />
            </div>
            <div>
              <h3 className="font-semibold text-white">Top Career Paths</h3>
              <p className="text-gray-400 text-sm">Find careers that align with your natural talents and passions.</p>
            </div>
          </div>
          <div className="flex items-start space-x-4">
            <div className="flex-shrink-0 mt-1 p-2 bg-gray-700/50 rounded-lg">
              <LightbulbIcon className="w-6 h-6 text-yellow-300" />
            </div>
            <div>
              <h3 className="font-semibold text-white">Side Hustle Ideas</h3>
              <p className="text-gray-400 text-sm">Get creative ideas for ventures that fit your personality.</p>
            </div>
          </div>
          <div className="flex items-start space-x-4">
            <div className="flex-shrink-0 mt-1 p-2 bg-gray-700/50 rounded-lg">
              <CalendarCheckIcon className="w-6 h-6 text-rose-300" />
            </div>
            <div>
              <h3 className="font-semibold text-white">30-Day Growth Plan</h3>
              <p className="text-gray-400 text-sm">Receive actionable steps to unlock your full potential.</p>
            </div>
          </div>
        </div>

        <button
          onClick={onStart}
          className="px-8 py-4 bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-bold rounded-full text-lg shadow-lg hover:scale-105 hover:shadow-purple-500/30 transition-all duration-300"
        >
          Start Assessment
        </button>
      </div>
    </div>
  );
};
