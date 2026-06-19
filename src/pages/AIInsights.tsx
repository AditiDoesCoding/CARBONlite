import React from 'react';
import { useState } from 'react';
import { useUserLogs } from '../hooks/useUserLogs';
import { useUserData } from '../hooks/useUserData';
import { getPersonalizedTips, scanReceipt } from '../utils/geminiService';
import { TipCard } from '../components/TipCard';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { GeminiTip, ScannedReceipt, Activity } from '../types';

export default function AIInsights() {
  const { getLast14Entries, addLogEntry, getTodayDateString } = useUserLogs();
  const { userData } = useUserData();
  
  const [tips, setTips] = useState<GeminiTip[]>([]);
  const [loadingTips, setLoadingTips] = useState(false);
  
  const [scanFile, setScanFile] = useState<File | null>(null);
  const [scannedData, setScannedData] = useState<ScannedReceipt | null>(null);
  const [loadingScan, setLoadingScan] = useState(false);
  const [scanSuccess, setScanSuccess] = useState(false);

  const handleGetTips = async () => {
    if (!userData || !userData.baseline) return;
    
    setLoadingTips(true);
    try {
      const logs = getLast14Entries();
      const logSummary = logs.map(l => `${l.date}: ${l.activities.map((a: any) => a.type).join(', ')}`).join('; ');
      
      const newTips = await getPersonalizedTips(logSummary || 'No recent activity', userData.baseline);
      setTips(newTips);
    } catch (error) {
      console.error(error);
    } finally {
      setLoadingTips(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setScanFile(e.target.files[0]);
      setScannedData(null);
      setScanSuccess(false);
    }
  };

  const handleScan = async () => {
    if (!scanFile) return;
    
    setLoadingScan(true);
    try {
      // Convert to base64
      const reader = new FileReader();
      reader.readAsDataURL(scanFile);
      reader.onload = async () => {
        const base64 = reader.result as string;
        const data = await scanReceipt(base64, 'electricity bill or grocery receipt');
        setScannedData(data);
        setLoadingScan(false);
      };
    } catch (error) {
      console.error(error);
      setLoadingScan(false);
    }
  };

  const handleLogScannedData = async () => {
    if (!scannedData) return;
    
    try {
      const newActivity: Activity = {
        type: 'online_delivery', // Fallback type, ideally map this dynamically
        co2: scannedData.co2_kg,
      };
      await addLogEntry(getTodayDateString(), [newActivity]);
      setScanSuccess(true);
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Reduce with Insights</h1>
        <p className="text-gray-500  mt-1">
          Gemini AI analyzes your footprint to give you actionable advice.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Left Col: Personalized Tips */}
        <div className="card flex flex-col h-full">
          <div className="flex items-center gap-3 mb-6">
            <span className="text-3xl">✨</span>
            <h2 className="text-xl font-bold">Smart Recommendations</h2>
          </div>
          
          {tips.length === 0 && !loadingTips && (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
              <div className="text-5xl mb-4 opacity-50 grayscale">🧠</div>
              <p className="text-gray-500  mb-6 max-w-sm">
                Get personalized tips based on your recent activity logs and baseline footprint.
              </p>
              <button onClick={handleGetTips} className="btn-primary">
                Analyse My Footprint
              </button>
            </div>
          )}

          {loadingTips && (
            <div className="flex-1 flex flex-col items-center justify-center py-12">
              <LoadingSpinner />
              <p className="mt-4 text-primary font-medium animate-pulse">Gemini is analyzing your data...</p>
            </div>
          )}

          {tips.length > 0 && !loadingTips && (
            <div className="space-y-4 flex-1">
              {tips.map((tip, i) => (
                <TipCard key={i} tip={tip} />
              ))}
              <div className="pt-4 text-center">
                <button onClick={handleGetTips} className="btn-secondary text-sm">
                  Refresh Tips
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right Col: Bill Scanner */}
        <div className="card flex flex-col h-full bg-gradient-to-br from-white to-green-50   border border-primary/20">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <span className="text-3xl">📸</span>
              <h2 className="text-xl font-bold">AI Carbon Scanner</h2>
            </div>
            <span className="text-xs font-bold bg-primary text-white px-2 py-1 rounded uppercase tracking-wide">Beta</span>
          </div>
          
          <p className="text-sm text-gray-500  mb-6">
            Upload a photo of your electricity bill or grocery receipt. Gemini Vision will read it and calculate the exact carbon emissions automatically.
          </p>

          <div className="border-2 border-dashed border-primary/30 rounded-xl p-8 text-center bg-white/50  mb-6 transition-colors hover:border-primary">
            <input 
              type="file" 
              accept="image/*" 
              onChange={handleFileUpload} 
              className="hidden" 
              id="file-upload"
            />
            <label htmlFor="file-upload" className="cursor-pointer flex flex-col items-center">
              <span className="text-4xl mb-2">📁</span>
              <span className="font-medium text-primary">Choose an image</span>
              <span className="text-xs text-gray-500 mt-1">{scanFile ? scanFile.name : 'PNG, JPG up to 5MB'}</span>
            </label>
          </div>

          {scanFile && !scannedData && !loadingScan && (
            <button onClick={handleScan} className="btn-primary w-full">
              Scan Document
            </button>
          )}

          {loadingScan && (
            <div className="flex items-center justify-center py-4">
              <LoadingSpinner />
              <span className="ml-3 text-primary font-medium">Reading document...</span>
            </div>
          )}

          {scannedData && !loadingScan && (
            <div className="bg-white  p-4 rounded-xl border border-gray-200  shadow-sm">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h4 className="font-bold capitalize">{scannedData.activity}</h4>
                  <p className="text-xs text-gray-500">{scannedData.amount} {scannedData.unit}</p>
                </div>
                <div className="text-right">
                  <div className="font-black text-red-500 text-lg">{scannedData.co2_kg} kg</div>
                  <div className="text-[10px] text-gray-500">CO2 Estimate</div>
                </div>
              </div>
              <p className="text-sm bg-gray-50  p-3 rounded-lg mb-4 text-gray-500 ">
                {scannedData.explanation}
              </p>
              
              {scanSuccess ? (
                <div className="text-center text-green-600 font-bold p-2 bg-green-50 rounded-lg">
                  ✓ Logged successfully!
                </div>
              ) : (
                <button onClick={handleLogScannedData} className="btn-primary w-full py-2 text-sm">
                  Log this to Tracker
                </button>
              )}
            </div>
          )}
        </div>
        
      </div>
    </div>
  );
}
