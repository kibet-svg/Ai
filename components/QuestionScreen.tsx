import React, { useState } from 'react';
import { UserIcon, RefreshCwIcon } from './icons';
import { rephraseQuestion } from '../services/geminiService';

interface AssessmentScreenProps {
  apiKey: string;
  questions: string[];
  onSubmit: (questions: string[], answers: string[]) => void;
  isLoading: boolean;
}

export const AssessmentScreen: React.FC<AssessmentScreenProps> = ({ apiKey, questions, onSubmit, isLoading }) => {
  const [displayQuestions, setDisplayQuestions] = useState<string[]>(questions);
  const [answers, setAnswers] = useState<string[]>(Array(questions.length).fill(''));
  const [rephrasingIndex, setRephrasingIndex] = useState<number | null>(null);

  const handleAnswerChange = (index: number, value: string) => {
    const newAnswers = [...answers];
    newAnswers[index] = value;
    setAnswers(newAnswers);
  };

  const handleRephrase = async (index: number) => {
    setRephrasingIndex(index);
    try {
      const rephrased = await rephraseQuestion(apiKey, displayQuestions[index]);
      setDisplayQuestions(prev => {
        const newQuestions = [...prev];
        newQuestions[index] = rephrased;
        return newQuestions;
      });
    } catch (e) {
      console.error("Failed to rephrase question", e);
      // Optionally show a toast or message to the user
    } finally {
      setRephrasingIndex(null);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isLoading && answers.every(answer => answer.trim() !== '')) {
      onSubmit(displayQuestions, answers);
    }
  };
  
  const allQuestionsAnswered = answers.every(answer => answer.trim() !== '');

  return (
    <div className="flex flex-col h-full w-full max-w-3xl mx-auto p-4 animate-fade-in">
      <div className="text-center mb-8 flex-shrink-0">
          <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-purple-400 to-indigo-400 text-transparent bg-clip-text">
            Personality Assessment
          </h1>
          <p className="text-gray-400 mt-2">Answer all five questions to reveal your profile.</p>
      </div>
      
      <form onSubmit={handleSubmit} className="flex-grow overflow-y-auto pr-2">
        <div className="space-y-6">
            {displayQuestions.map((question, index) => (
                <div key={index} className="bg-gray-800/50 p-6 rounded-2xl border border-gray-700 backdrop-blur-sm transition-all duration-300 focus-within:border-purple-500/50">
                    <label htmlFor={`question-${index}`} className="block mb-3">
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-purple-400 font-semibold">Question {index + 1} of {displayQuestions.length}</span>
                          <button
                            type="button"
                            onClick={() => handleRephrase(index)}
                            disabled={rephrasingIndex !== null || isLoading}
                            className="text-sm text-gray-400 hover:text-white transition-colors duration-200 flex items-center gap-1.5 disabled:opacity-50 disabled:cursor-wait"
                          >
                            {rephrasingIndex === index ? (
                                <>
                                    <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                    Rephrasing...
                                </>
                            ) : (
                                <>
                                    <RefreshCwIcon className="w-4 h-4" />
                                    Rephrase
                                </>
                            )}
                          </button>
                        </div>
                        <p className="text-lg text-gray-200 mt-1">{question}</p>
                    </label>
                    <div className="relative">
                        <UserIcon className="w-5 h-5 absolute top-3.5 left-4 text-gray-500" />
                        <textarea
                            id={`question-${index}`}
                            value={answers[index]}
                            onChange={(e) => handleAnswerChange(index, e.target.value)}
                            placeholder="Your thoughts..."
                            rows={4}
                            className="w-full p-3 pl-11 bg-gray-900/70 border-2 border-gray-700 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-colors duration-300 text-gray-200 resize-y"
                            disabled={isLoading}
                        />
                    </div>
                </div>
            ))}
        </div>
      </form>

      <div className="mt-8 flex-shrink-0">
         <button
          onClick={handleSubmit}
          disabled={!allQuestionsAnswered || isLoading}
          className="w-full px-8 py-4 bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-bold rounded-full text-lg shadow-lg hover:scale-105 hover:shadow-purple-500/30 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:scale-100 flex items-center justify-center"
        >
            {isLoading ? (
              <>
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Analyzing...
              </>
            ) : "Analyze My Personality"}
        </button>
      </div>
    </div>
  );
};
