import React, { useState, useRef, useEffect } from 'react';
import type { PersonalityResult, SpectrumTrait } from '../types';
import { Card } from './Card';
import { 
    UserIcon, BriefcaseIcon, LightbulbIcon, ZapIcon, TargetIcon, 
    ClockIcon, ShieldIcon, MessageSquareIcon, CalendarCheckIcon, SparklesIcon, SendIcon, BarChartIcon,
    RocketIcon, LogOutIcon, RefreshCwIcon
} from './icons';
import { getCoachResponse } from '../services/geminiService';

interface DashboardProps {
  apiKey: string;
  result: PersonalityResult;
  onReset: () => void;
  onLogout: () => void;
}

interface CoachMessage {
  author: 'user' | 'ai';
  text: string;
}

interface SpectrumBarProps {
  labelLeft: string;
  labelRight: string;
  trait: SpectrumTrait;
}

const SpectrumBar: React.FC<SpectrumBarProps> = ({ labelLeft, labelRight, trait }) => {
    const isLeftDominant = trait.dimension === labelLeft;
    const leftPercentage = isLeftDominant ? trait.score : 100 - trait.score;

    return (
        <div>
            <div className="flex justify-between text-sm font-semibold mb-1.5">
                <span className={isLeftDominant ? 'text-purple-300' : 'text-gray-400'}>{labelLeft}</span>
                <span className={!isLeftDominant ? 'text-indigo-300' : 'text-gray-400'}>{labelRight}</span>
            </div>
            <div className="w-full h-2.5 bg-indigo-500/40 rounded-full overflow-hidden">
                <div className="h-full bg-purple-500" style={{ width: `${leftPercentage}%` }}></div>
            </div>
            <div className="text-center text-sm font-medium text-gray-200 mt-2">{`${trait.score}% ${trait.dimension}`}</div>
        </div>
    );
};


export const Dashboard: React.FC<DashboardProps> = ({ apiKey, result, onReset, onLogout }) => {
  const [coachMessages, setCoachMessages] = useState<CoachMessage[]>([]);
  const [coachInput, setCoachInput] = useState('');
  const [isCoachLoading, setIsCoachLoading] = useState(false);
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setCoachMessages([
      { author: 'ai', text: `Hello! I'm your AI coach, here to help you understand your ${result.personalityType} profile. What's on your mind? How can I help you explore your potential today?` }
    ]);
  }, [result.personalityType]);

  useEffect(() => {
    if (chatContainerRef.current) {
        chatContainerRef.current.scrollTo({
            top: chatContainerRef.current.scrollHeight,
            behavior: 'smooth'
        });
    }
  }, [coachMessages]);


  const handleCoachSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const question = coachInput.trim();
    if (!question || isCoachLoading) return;

    const newUserMessage: CoachMessage = { author: 'user', text: question };
    const updatedMessages = [...coachMessages, newUserMessage];
    setCoachMessages(updatedMessages);
    setCoachInput('');
    setIsCoachLoading(true);

    try {
        const aiResponse = await getCoachResponse(apiKey, result, question, updatedMessages);
        setCoachMessages(prev => [...prev, { author: 'ai', text: aiResponse }]);
    } catch (error) {
        console.error(error);
        setCoachMessages(prev => [...prev, { author: 'ai', text: 'Sorry, I encountered an error. Please try again.' }]);
    } finally {
        setIsCoachLoading(false);
        inputRef.current?.focus();
    }
  };

  return (
    <div className="w-full p-4 md:p-8 animate-fade-in">
      <style>{`
        @keyframes slide-up-fade-in {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-slide-up-fade-in { animation: slide-up-fade-in 0.5s ease-out forwards; }
        .animation-delay-200 { animation-delay: 200ms; }
      `}</style>
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-10">
          <div className="inline-flex flex-col sm:flex-row items-center justify-center gap-6">
            {result.icon && (
              <img src={result.icon} alt={`${result.personalityType} icon`} className="w-24 h-24 bg-gray-800/50 p-2 rounded-full border-2 border-gray-700 flex-shrink-0" />
            )}
            <div className="text-center sm:text-left">
              <p className="text-purple-400 font-semibold">Your Personality Profile</p>
              <h1 className="text-5xl md:text-6xl font-extrabold my-1 bg-gradient-to-r from-purple-400 to-indigo-400 text-transparent bg-clip-text opacity-0 animate-slide-up-fade-in">
                {result.personalityType}
              </h1>
              <h2 className="text-2xl text-gray-300 font-light opacity-0 animate-slide-up-fade-in animation-delay-200">{result.title}</h2>
            </div>
          </div>
        </div>

        <div className="space-y-6 mb-10">
          <Card icon={<UserIcon className="w-6 h-6 text-purple-400" />} title="About You">
            <p className="text-gray-300 leading-relaxed">{result.description}</p>
          </Card>

          {result.spectrum && (
            <Card icon={<BarChartIcon className="w-6 h-6 text-fuchsia-400" />} title="Personality Spectrum">
              <div className="space-y-6">
                <SpectrumBar labelLeft="Introversion" labelRight="Extraversion" trait={result.spectrum.ei} />
                <SpectrumBar labelLeft="Sensing" labelRight="Intuition" trait={result.spectrum.sn} />
                <SpectrumBar labelLeft="Thinking" labelRight="Feeling" trait={result.spectrum.tf} />
                <SpectrumBar labelLeft="Judging" labelRight="Perceiving" trait={result.spectrum.jp} />
              </div>
            </Card>
          )}

          {result.communicationStyle && (
            <Card icon={<MessageSquareIcon className="w-6 h-6 text-indigo-400" />} title="Communication Style">
              <div className="space-y-4">
                  <div>
                      <h4 className="font-semibold text-gray-100 mb-1">Your Style</h4>
                      <p className="text-gray-300 leading-relaxed">{result.communicationStyle.style}</p>
                  </div>
                  <div>
                      <h4 className="font-semibold text-gray-100 mb-1">Potential Blind Spots</h4>
                      <p className="text-gray-300 leading-relaxed">{result.communicationStyle.blindSpots}</p>
                  </div>
                  <div>
                      <h4 className="font-semibold text-gray-100 mb-1">Tips for Growth</h4>
                      <p className="text-gray-300 leading-relaxed">{result.communicationStyle.tips}</p>
                  </div>
              </div>
            </Card>
          )}

          {result.productivityTips && (
            <Card icon={<ZapIcon className="w-6 h-6 text-cyan-400" />} title="Productivity & Mindset">
              <div className="space-y-6">
                <div className="flex items-start gap-4"><TargetIcon className="w-5 h-5 text-blue-400 mt-1 flex-shrink-0" /><div><h4 className="font-semibold text-gray-100">Achieving Your Goals</h4><p className="text-gray-300 leading-relaxed">{result.productivityTips.goalSetting}</p></div></div>
                <div className="flex items-start gap-4"><ClockIcon className="w-5 h-5 text-orange-400 mt-1 flex-shrink-0" /><div><h4 className="font-semibold text-gray-100">Beating Procrastination</h4><p className="text-gray-300 leading-relaxed">{result.productivityTips.antiProcrastination}</p></div></div>
                <div className="flex items-start gap-4"><ShieldIcon className="w-5 h-5 text-teal-400 mt-1 flex-shrink-0" /><div><h4 className="font-semibold text-gray-100">Overcoming Self-Sabotage</h4><p className="text-gray-300 leading-relaxed">{result.productivityTips.selfSabotage}</p></div></div>
              </div>
            </Card>
          )}

          {result.actionPlan && (
              <Card icon={<RocketIcon className="w-6 h-6 text-lime-400" />} title="Your 30-Day Action Plan">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      {/* Left side: Strategy and Plan */}
                      <div className="space-y-6">
                          <div>
                              <h4 className="text-lg font-bold text-gray-100 mb-2">Earning Strategy: {result.actionPlan.earningStrategy.title}</h4>
                              <p className="text-gray-300 leading-relaxed">{result.actionPlan.earningStrategy.description}</p>
                          </div>
                          <div className="p-4 bg-gray-900/50 rounded-lg border border-purple-500/30">
                              <h4 className="font-semibold text-purple-300 mb-2">Your Motivational Hook</h4>
                              <p className="text-gray-300 leading-relaxed text-sm italic">"{result.actionPlan.motivationHook}"</p>
                          </div>
                          <div>
                              <h4 className="text-lg font-bold text-gray-100 mb-2">Daily Plan</h4>
                              <div className="h-48 overflow-y-auto pr-3 space-y-2 border border-gray-700 rounded-lg p-3 bg-gray-900/50">
                                  <ol className="list-decimal list-inside text-gray-300 space-y-2">
                                      {result.actionPlan.thirtyDayPlan.map((step, index) => (
                                          <li key={index} className="text-sm">
                                              <span className="font-semibold text-gray-400 mr-2">Day {index + 1}:</span>{step}
                                          </li>
                                      ))}
                                  </ol>
                              </div>
                          </div>
                      </div>
                      {/* Right side: Social Skills */}
                      <div className="space-y-6">
                          <div>
                              <h4 className="text-lg font-bold text-gray-100 mb-2">Social Skills Focus: {result.actionPlan.socialSkills.areaOfFocus}</h4>
                              <p className="text-gray-400 text-sm mb-4">Improving this skill can help you connect better with others and open new opportunities.</p>
                              <ul className="space-y-3">
                                  {result.actionPlan.socialSkills.practiceTips.map((tip, index) => (
                                    <li key={index} className="flex items-start text-gray-300">
                                      <svg className="w-4 h-4 mr-3 mt-1 text-lime-400 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"></path></svg>
                                      <span>{tip}</span>
                                    </li>))}
                                </ul>
                          </div>
                      </div>
                  </div>
              </Card>
          )}

          {result.growthChallenge && (
            <Card icon={<CalendarCheckIcon className="w-6 h-6 text-rose-400" />} title="Your 30-Day Growth Challenge">
              <ol className="space-y-3 list-decimal list-inside">
                {result.growthChallenge.map((challenge, index) => (
                  <li key={index} className="text-gray-300">{challenge}</li>
                ))}
              </ol>
            </Card>
          )}

          <div className="flex flex-col lg:flex-row lg:items-stretch">
            <div className="flex-grow-[2] basis-0">
              <Card icon={<BriefcaseIcon className="w-6 h-6 text-green-400" />} title="Top Career Paths" className="h-full">
                <ul className="space-y-3">
                  {result.careers.map((career, index) => (
                    <li key={index} className="flex items-center text-gray-300">
                      <svg className="w-4 h-4 mr-3 text-green-400 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"></path></svg>{career}
                    </li>))}
                </ul>
              </Card>
            </div>
            <div className="flex items-center shrink-0 my-4 lg:my-0 lg:mx-6"><div className="w-full h-px bg-gray-700/50 lg:w-px lg:h-full"></div></div>
            <div className="flex-grow-[1] basis-0">
              <Card icon={<LightbulbIcon className="w-6 h-6 text-yellow-400" />} title="Side Hustle Ideas" className="h-full">
                <ul className="space-y-3">
                  {result.sideHustles.map((hustle, index) => (
                    <li key={index} className="flex items-center text-gray-300">
                      <svg className="w-4 h-4 mr-3 text-yellow-400 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20"><path d="M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm4 8a4 4 0 11-8 0 4 4 0 018 0zm-.464 4.95l.707.707a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414zm2.12-10.607a1 1 0 010 1.414l-.706.707a1 1 0 11-1.414-1.414l.706-.707a1 1 0 011.414 0zM17 11a1 1 0 100-2h-1a1 1 0 100 2h1zm-7 4a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zM5.05 6.464A1 1 0 106.465 5.05l-.708-.707a1 1 0 00-1.414 1.414l.707.707zm-.707 11.293a1 1 0 010-1.414l.707-.707a1 1 0 011.414 1.414l-.707.707a1 1 0 01-1.414 0zM3 11a1 1 0 100-2H2a1 1 0 100 2h1z"></path></svg>{hustle}
                    </li>))}
                </ul>
              </Card>
            </div>
          </div>
        </div>

        <div className="bg-gray-800/50 p-6 rounded-2xl border border-gray-700 backdrop-blur-sm mb-10 flex flex-col h-[32rem] gap-4">
            <div className="flex items-center flex-shrink-0">
                <div className="p-2 bg-gray-700 rounded-lg mr-4"><SparklesIcon className="w-6 h-6 text-amber-400" /></div>
                <h3 className="text-xl font-bold text-gray-100">Your AI Coach</h3>
            </div>
            <div ref={chatContainerRef} className="flex-grow min-h-0 overflow-y-auto pr-2 space-y-6">
                {coachMessages.map((msg, index) => (
                    <div key={index} className={`flex items-end gap-3 ${msg.author === 'user' ? 'justify-end' : 'justify-start'}`}>
                       {msg.author === 'ai' && (
                         <div className="w-8 h-8 rounded-full bg-gray-700 flex items-center justify-center flex-shrink-0">
                           <SparklesIcon className="w-5 h-5 text-amber-400" />
                         </div>
                       )}
                        <div className={`max-w-md p-3 rounded-2xl ${msg.author === 'user' ? 'bg-purple-700 text-white rounded-br-none' : 'bg-gray-700 text-gray-200 rounded-bl-none'}`}>
                            <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                        </div>
                        {msg.author === 'user' && (
                         <div className="w-8 h-8 rounded-full bg-gray-700 flex items-center justify-center flex-shrink-0">
                           <UserIcon className="w-5 h-5 text-gray-300" />
                         </div>
                       )}
                    </div>
                ))}
                 {isCoachLoading && (
                    <div className="flex items-end gap-3 justify-start">
                        <div className="w-8 h-8 rounded-full bg-gray-700 flex items-center justify-center flex-shrink-0">
                          <SparklesIcon className="w-5 h-5 text-amber-400" />
                        </div>
                        <div className="max-w-md p-3 rounded-2xl bg-gray-700 rounded-bl-none flex items-center">
                            <div className="w-2 h-2 bg-gray-300 rounded-full animate-pulse mr-2 delay-75"></div>
                            <div className="w-2 h-2 bg-gray-300 rounded-full animate-pulse mr-2 delay-150"></div>
                            <div className="w-2 h-2 bg-gray-300 rounded-full animate-pulse delay-300"></div>
                        </div>
                    </div>
                 )}
            </div>
            <form onSubmit={handleCoachSubmit} className="relative flex-shrink-0">
                <input
                    ref={inputRef}
                    type="text"
                    value={coachInput}
                    onChange={(e) => setCoachInput(e.target.value)}
                    placeholder="Ask your AI coach anything..."
                    className="w-full p-3 pr-14 bg-gray-700/80 border-2 border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-colors duration-300 text-gray-200 placeholder:text-gray-400"
                    disabled={isCoachLoading}
                />
                <button type="submit" disabled={!coachInput.trim() || isCoachLoading} className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-purple-600 rounded-full text-white transition-all duration-300 disabled:bg-gray-600 disabled:cursor-not-allowed hover:bg-purple-700 flex items-center justify-center h-9 w-9">
                    <SendIcon className="w-5 h-5" />
                </button>
            </form>
        </div>

        <div className="text-center space-x-4">
          <button onClick={onReset} className="px-6 py-3 bg-gray-700 hover:bg-gray-600 text-white font-semibold rounded-full transition-colors duration-300 inline-flex items-center gap-2">
            <RefreshCwIcon className="w-5 h-5" /> Start New Assessment
          </button>
          <button onClick={onLogout} className="px-6 py-3 bg-red-800/50 hover:bg-red-700/50 text-red-300 font-semibold rounded-full transition-colors duration-300 inline-flex items-center gap-2 border border-red-500/50">
            <LogOutIcon className="w-5 h-5" /> Reset API Key
          </button>
        </div>
      </div>
    </div>
  );
};
