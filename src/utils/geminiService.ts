import { GoogleGenAI } from '@google/genai';
import { GeminiTip, ScannedReceipt } from '../types';
import { INDIA_AVERAGE_CO2 } from './constants';

const ai = new GoogleGenAI({ apiKey: import.meta.env.VITE_GEMINI_API_KEY });

// Simple cache for Gemini responses
const CACHE_KEY_PREFIX = 'gemini_cache_';
const CACHE_DURATION_MS = 5 * 60 * 1000; // 5 minutes

interface CacheEntry {
  timestamp: number;
  data: any;
}

let lastCallTime = 0;
const RATE_LIMIT_MS = 10000; // 10 seconds

function getCacheKey(type: string, payload: string): string {
  // Simple hash for cache key
  let hash = 0;
  for (let i = 0; i < payload.length; i++) {
    hash = (hash << 5) - hash + payload.charCodeAt(i);
    hash |= 0;
  }
  return `${CACHE_KEY_PREFIX}${type}_${hash}`;
}

function getCachedResponse<T>(key: string): T | null {
  try {
    const cached = sessionStorage.getItem(key);
    if (!cached) return null;
    const entry: CacheEntry = JSON.parse(cached);
    if (Date.now() - entry.timestamp > CACHE_DURATION_MS) {
      sessionStorage.removeItem(key);
      return null;
    }
    return entry.data as T;
  } catch (e) {
    return null;
  }
}

function cacheResponse(key: string, data: any) {
  try {
    const entry: CacheEntry = { timestamp: Date.now(), data };
    sessionStorage.setItem(key, JSON.stringify(entry));
  } catch (e) {
    // Ignore cache errors
  }
}

async function enforceRateLimit() {
  const now = Date.now();
  const timeSinceLastCall = now - lastCallTime;
  if (timeSinceLastCall < RATE_LIMIT_MS) {
    await new Promise((resolve) => setTimeout(resolve, RATE_LIMIT_MS - timeSinceLastCall));
  }
  lastCallTime = Date.now();
}

/**
 * Gets personalized tips from Gemini based on user's recent logs.
 */
export async function getPersonalizedTips(logSummary: string, baseline: number): Promise<GeminiTip[]> {
  const promptPayload = `${logSummary}_${baseline}`;
  const cacheKey = getCacheKey('tips', promptPayload);
  const cached = getCachedResponse<GeminiTip[]>(cacheKey);
  
  if (cached) return cached;

  await enforceRateLimit();

  const prompt = `
    The user's recent carbon activity data is: ${logSummary}.
    Their baseline is ${baseline} tonnes/year.
    The India national average is ${INDIA_AVERAGE_CO2} tonnes/year.
    
    Give exactly 3 highly specific, personalized, actionable tips to reduce their carbon footprint based ONLY on the provided activities.
    Each tip must include an estimated monthly CO2 saving in kg.
    
    Format the response as a JSON array of objects: 
    [{"tip": "Description of the tip", "saving_kg": 15, "category": "transport"}]
    
    Do not include markdown code block syntax in the response, just the raw JSON.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.0-flash',
      contents: prompt,
    });
    
    let text = response.text || '';
    // Strip markdown formatting if Gemini included it despite instructions
    if (text.startsWith('```json')) {
      text = text.substring(7, text.lastIndexOf('```'));
    } else if (text.startsWith('```')) {
      text = text.substring(3, text.lastIndexOf('```'));
    }

    const tips: GeminiTip[] = JSON.parse(text.trim());
    cacheResponse(cacheKey, tips);
    return tips;
  } catch (error) {
    console.error('Error fetching tips from Gemini:', error);
    // Fallback tips
    return [
      { tip: "Try having one meat-free day this week.", saving_kg: 3.3 * 4, category: "diet" },
      { tip: "Replace one short car trip with walking or cycling.", saving_kg: 2, category: "transport" },
      { tip: "Turn off electronics when not in use.", saving_kg: 5, category: "energy" }
    ];
  }
}

/**
 * Scans a receipt/bill using Gemini Vision to extract carbon data.
 */
export async function scanReceipt(base64Image: string, billType: string): Promise<ScannedReceipt> {
  await enforceRateLimit();

  // base64Image should be just the base64 string, without the data:image/jpeg;base64, prefix
  const base64Data = base64Image.split(',')[1] || base64Image;

  const prompt = `
    This is a ${billType}. Extract the relevant usage data (e.g., kWh for electricity, liters for fuel, or items for grocery) and calculate the approximate CO2 emissions.
    
    Return JSON: {"activity": "short description", "amount": 100, "unit": "kWh/Liters/etc", "co2_kg": 50.5, "explanation": "Brief explanation of calculation"}
    
    Do not include markdown code block syntax, just raw JSON.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.0-flash',
      contents: [
        prompt,
        {
          inlineData: {
            data: base64Data,
            mimeType: 'image/jpeg', // Assuming jpeg for simplicity, adjust if needed
          },
        },
      ],
    });

    let text = response.text || '';
    if (text.startsWith('```json')) {
      text = text.substring(7, text.lastIndexOf('```'));
    } else if (text.startsWith('```')) {
      text = text.substring(3, text.lastIndexOf('```'));
    }

    return JSON.parse(text.trim()) as ScannedReceipt;
  } catch (error) {
    console.error('Error scanning receipt:', error);
    throw new Error('Failed to parse receipt data');
  }
}

/**
 * Generates a custom challenge based on the user's worst category.
 */
export async function generateChallenge(worstCategory: string, userData: string): Promise<{title: string, description: string, durationDays: number, co2SavingPerDay: number}> {
  await enforceRateLimit();
  
  const prompt = `
    The user is struggling the most with emissions in the '${worstCategory}' category.
    Their recent data: ${userData}.
    
    Generate a 30-day habit challenge to help them reduce emissions in this specific category.
    
    Return JSON: {"title": "Catchy Title", "description": "What to do every day", "durationDays": 30, "co2SavingPerDay": 2.5}
    
    Do not include markdown code block syntax, just raw JSON.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.0-flash',
      contents: prompt,
    });
    
    let text = response.text || '';
    if (text.startsWith('```json')) {
      text = text.substring(7, text.lastIndexOf('```'));
    } else if (text.startsWith('```')) {
      text = text.substring(3, text.lastIndexOf('```'));
    }

    return JSON.parse(text.trim());
  } catch (error) {
    console.error('Error generating challenge:', error);
    return {
      title: "Mindful Consumption",
      description: "Pay attention to your daily habits and find one small way to reduce.",
      durationDays: 30,
      co2SavingPerDay: 1.0
    };
  }
}
