import { GoogleGenAI, Type } from "@google/genai";
import type { ConversationEntry, PersonalityResult } from '../types';

// Helper to get the AI client instance on demand
const getAiClient = (apiKey: string) => {
    return new GoogleGenAI({ apiKey });
};

// New function to validate the API key
export const validateApiKey = async (apiKey: string): Promise<boolean> => {
    if (!apiKey) return false;
    try {
        const ai = getAiClient(apiKey);
        // A simple, non-intensive call to see if the key is valid.
        await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: 'test',
            config: {
                thinkingConfig: { thinkingBudget: 0 },
                maxOutputTokens: 1,
            },
        });
        return true;
    } catch (error) {
        console.error("API Key validation failed:", error);
        return false;
    }
};

const personalitySchema = {
    type: Type.OBJECT,
    properties: {
        personalityType: {
            type: Type.STRING,
            description: "The 4-letter MBTI personality type (e.g., INFP, ESTJ)."
        },
        title: {
            type: Type.STRING,
            description: "A creative and descriptive title for this personality type (e.g., 'The Advocate', 'The Commander')."
        },
        description: {
            type: Type.STRING,
            description: "A concise, positive, and encouraging paragraph describing the key traits of this personality type."
        },
        careers: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "A list of 5 career paths that are highly suitable for this personality type."
        },
        sideHustles: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "A list of 5 side hustles or entrepreneurial ventures that align well with this personality type's strengths."
        },
        productivityTips: {
            type: Type.OBJECT,
            description: "Practical advice for the user based on their personality type.",
            properties: {
                goalSetting: {
                    type: Type.STRING,
                    description: "A short, actionable paragraph on the best way for this personality type to set and achieve goals."
                },
                antiProcrastination: {
                    type: Type.STRING,
                    description: "A short, actionable paragraph on how this personality type can avoid procrastination."
                },
                selfSabotage: {
                    type: Type.STRING,
                    description: "A short, actionable paragraph on how this personality type can recognize and overcome brain self-sabotage."
                }
            },
            required: ["goalSetting", "antiProcrastination", "selfSabotage"]
        },
        communicationStyle: {
            type: Type.OBJECT,
            description: "An analysis of the user's communication style.",
            properties: {
                style: {
                    type: Type.STRING,
                    description: "A short paragraph describing the natural communication style of this personality type."
                },
                blindSpots: {
                    type: Type.STRING,
                    description: "A short paragraph on potential communication blind spots or challenges for this type."
                },
                tips: {
                    type: Type.STRING,
                    description: "A short paragraph with actionable tips for more effective communication."
                }
            },
            required: ["style", "blindSpots", "tips"]
        },
        growthChallenge: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "A list of 5-7 simple, actionable challenges for a '30-Day Growth Plan' for general self-improvement, tailored to this personality type. Each item should be a short, encouraging sentence."
        },
        spectrum: {
            type: Type.OBJECT,
            description: "A breakdown of the user's personality on the four MBTI spectrums. For each spectrum, provide the dominant trait and a score from 51 to 100 indicating the strength of that preference.",
            properties: {
                ei: {
                    type: Type.OBJECT,
                    description: "Energy: Introversion (I) vs. Extraversion (E)",
                    properties: {
                        dimension: { type: Type.STRING, enum: ["Introversion", "Extraversion"] },
                        score: { type: Type.INTEGER, description: "Strength of the dominant trait (51-100)" }
                    },
                    required: ["dimension", "score"]
                },
                sn: {
                    type: Type.OBJECT,
                    description: "Information: Sensing (S) vs. Intuition (N)",
                    properties: {
                        dimension: { type: Type.STRING, enum: ["Sensing", "Intuition"] },
                        score: { type: Type.INTEGER, description: "Strength of the dominant trait (51-100)" }
                    },
                    required: ["dimension", "score"]
                },
                tf: {
                    type: Type.OBJECT,
                    description: "Decisions: Thinking (T) vs. Feeling (F)",
                    properties: {
                        dimension: { type: Type.STRING, enum: ["Thinking", "Feeling"] },
                        score: { type: Type.INTEGER, description: "Strength of the dominant trait (51-100)" }
                    },
                    required: ["dimension", "score"]
                },
                jp: {
                    type: Type.OBJECT,
                    description: "Lifestyle: Judging (J) vs. Perceiving (P)",
                    properties: {
                        dimension: { type: Type.STRING, enum: ["Judging", "Perceiving"] },
                        score: { type: Type.INTEGER, description: "Strength of the dominant trait (51-100)" }
                    },
                    required: ["dimension", "score"]
                }
            },
            required: ["ei", "sn", "tf", "jp"]
        },
        actionPlan: {
            type: Type.OBJECT,
            description: "A concrete 30-day action plan combining a simple earning strategy, a motivational framework, and social skills improvement.",
            properties: {
                earningStrategy: {
                    type: Type.OBJECT,
                    description: "A bare-minimum, low-risk earning strategy that the user can start quickly, based on their personality.",
                    properties: {
                        title: { type: Type.STRING, description: "A catchy title for the strategy." },
                        description: { type: Type.STRING, description: "A short paragraph explaining the strategy." }
                    },
                    required: ["title", "description"]
                },
                motivationHook: {
                    type: Type.STRING,
                    description: "A short, creative paragraph that frames the 30-day plan as an act of service for someone else, to boost motivation. For example, 'Frame this as building a guide for a friend' or 'Imagine you're saving up for a surprise gift for a loved one.'."
                },
                thirtyDayPlan: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: "A list of 30 daily, simple, actionable steps to implement the earning strategy. Each step should be a short sentence."
                },
                socialSkills: {
                    type: Type.OBJECT,
                    description: "Guidance for improving social skills, tailored to the user's personality type.",
                    properties: {
                        areaOfFocus: { type: Type.STRING, description: "A key social skill that this personality type could benefit from developing (e.g., 'Initiating Small Talk', 'Active Listening')." },
                        practiceTips: {
                            type: Type.ARRAY,
                            items: { type: Type.STRING },
                            description: "A list of 3-4 simple, low-stakes tips to practice the focus area."
                        }
                    },
                    required: ["areaOfFocus", "practiceTips"]
                }
            },
            required: ["earningStrategy", "motivationHook", "thirtyDayPlan", "socialSkills"]
        }
    },
    required: ["personalityType", "title", "description", "careers", "sideHustles", "productivityTips", "communicationStyle", "growthChallenge", "spectrum", "actionPlan"]
};

export const analyzePersonality = async (apiKey: string, conversation: ConversationEntry[]): Promise<PersonalityResult> => {
    const ai = getAiClient(apiKey);
    const formattedHistory = conversation.map(entry => `Q: ${entry.question}\nA: ${entry.answer}`).join('\n\n');
    const prompt = `
        Based on the following conversation, analyze my personality and determine my 16-type MBTI result. 
        Provide a description, and suggest suitable careers and side hustles.
        Additionally, provide the following:
        1. Practical advice for this personality type on how to achieve goals, avoid procrastination, and overcome mental self-sabotage.
        2. An analysis of their communication style, including their natural style, blind spots, and tips for improvement.
        3. A 30-day growth challenge for general self-improvement with 5-7 simple, actionable steps.
        4. A personality spectrum analysis, providing a score (from 51 to 100) for the dominant trait in each of the four MBTI dichotomies (Energy, Information, Decisions, Lifestyle).
        5. A 30-day 'Action Plan' that includes a bare-minimum earning strategy, a motivational hook, a 30-day daily plan, and social skills improvement tips.
        This advice should be concise, positive, and actionable.

        Conversation:
        ${formattedHistory}

        Provide your analysis in the required JSON format.
    `;

    try {
        const analysisResponse = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: 'application/json',
                responseSchema: personalitySchema
            }
        });
        
        const jsonText = analysisResponse.text.trim();
        const result = JSON.parse(jsonText) as Omit<PersonalityResult, 'icon'>;

        const iconPrompt = `
          Create a simple, abstract, vector-style icon for the ${result.personalityType} (${result.title}) personality type.
          The icon should be minimalist and symbolic of the type's core traits.
          For example, for a type known for logic and structure, it could be geometric. For a creative type, it could be more fluid.
          Use a cool, modern color palette.
          The icon MUST be on a transparent background.
          Do not include any text or letters in the icon itself.
        `;

        const imageResponse = await ai.models.generateImages({
            model: 'imagen-4.0-generate-001',
            prompt: iconPrompt,
            config: {
                numberOfImages: 1,
                outputMimeType: 'image/png',
                aspectRatio: '1:1',
            },
        });

        const base64ImageBytes: string = imageResponse.generatedImages[0].image.imageBytes;
        const imageUrl = `data:image/png;base64,${base64ImageBytes}`;
        
        const fullResult: PersonalityResult = {
            ...result,
            icon: imageUrl
        };

        return fullResult;

    } catch (error) {
        console.error("Error analyzing personality or generating icon:", error);
        throw new Error("Failed to analyze the personality or generate the icon.");
    }
};

export const getCoachResponse = async (apiKey: string, personalityProfile: PersonalityResult, question: string, chatHistory: { author: 'user' | 'ai'; text: string }[]): Promise<string> => {
    const ai = getAiClient(apiKey);
    const formattedHistory = chatHistory.map(entry => `${entry.author === 'user' ? 'User' : 'Coach'}: ${entry.text}`).join('\n');

    const prompt = `
        You are an AI personality coach. You are encouraging, wise, and helpful.
        The user you are talking to has the personality profile: ${JSON.stringify(personalityProfile, null, 2)}.
        
        Below is the conversation history so far:
        ${formattedHistory}

        The user's latest question is: "${question}"

        Based on their personality profile and the conversation history, provide a concise and helpful answer to their question. Address the user directly.
    `;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt
        });
        return response.text;
    } catch (error) {
        console.error("Error getting coach response:", error);
        throw new Error("I'm sorry, I couldn't generate a response right now. Please try again.");
    }
};

export const rephraseQuestion = async (apiKey: string, questionToRephrase: string): Promise<string> => {
    const ai = getAiClient(apiKey);
    const prompt = `
        Rewrite the following question in clear, grammatically correct English.
        Keep the meaning the same.
        Ask the question in a simple, natural, and conversational style.
        Output only the corrected question, without any preamble or quotes.

        Original question: "${questionToRephrase}"
    `;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });
        return response.text.trim();
    } catch (error) {
        console.error("Error rephrasing question:", error);
        return questionToRephrase; 
    }
};
