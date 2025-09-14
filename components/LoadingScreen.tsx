
import React, { useState, useEffect } from 'react';

const messages = [
  "Analyzing your unique perspective...",
  "Consulting the digital psychologist...",
  "Mapping your cognitive functions...",
  "Cross-referencing personality archetypes...",
  "Crafting your personalized career path...",
  "Unlocking your potential...",
];

export const LoadingScreen: React.FC = () => {
  const [messageIndex, setMessageIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setMessageIndex((prevIndex) => (prevIndex + 1) % messages.length);
    }, 2500);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-col items-center justify-center h-full text-center p-4">
      <div className="w-16 h-16 border-4 border-dashed rounded-full animate-spin border-purple-400 mb-8"></div>
      <h2 className="text-2xl font-semibold text-gray-200 mb-2">Generating Your Profile</h2>
      <p className="text-gray-400 transition-opacity duration-500">{messages[messageIndex]}</p>
    </div>
  );
};
