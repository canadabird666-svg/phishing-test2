import React, { useState, useEffect, useRef } from 'react';
import { AlertTriangle, ShieldX, RefreshCcw, Info, Skull, Lock, Wifi } from 'lucide-react';

interface TrapPageProps {
  educationalTips: string[];
  senderDomain: string;
  difficultyLevel: number;
  onReturn: () => void;
}

const FAKE_FILES = [
  "C:/Users/Admin/Documents/Financial/taxes_2023.pdf",
  "C:/Users/Admin/AppData/Local/Chrome/User Data/Default/Login Data",
  "Uploading: saved_passwords.txt (12KB)...",
  "Encrypting: family_photos_backup.zip...",
  "Bypassing firewall rules...",
  "Sending authentication tokens to remote host...",
  "Accessing local webcam stream...",
  "Exfiltrating browser cookies..."
];

export const TrapPage: React.FC<TrapPageProps> = ({ 
  educationalTips, 
  senderDomain, 
  difficultyLevel,
  onReturn 
}) => {
  const [showHackedPopup, setShowHackedPopup] = useState(true);
  const [progress, setProgress] = useState(0);
  const [logs, setLogs] = useState<string[]>([]);
  const [browserInfo, setBrowserInfo] = useState<string>("");

  // Auto-scroll terminal
  const terminalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (showHackedPopup) {
      // 1. Gather real (but harmless) browser data to make it scary
      const userAgent = window.navigator.userAgent;
      const platform = window.navigator.platform;
      setBrowserInfo(`${platform} system detected via ${navigator.vendor}`);

      // 2. Simulate "Upload" progress
      const progressInterval = setInterval(() => {
        setProgress((prev) => {
          if (prev >= 100) {
            clearInterval(progressInterval);
            return 100;
          }
          return prev + Math.random() * 5; // Random increments
        });
      }, 200);

      // 3. Simulate Terminal Logs
      let logIndex = 0;
      const logInterval = setInterval(() => {
        if (logIndex < FAKE_FILES.length) {
          setLogs(prev => [...prev, FAKE_FILES[logIndex]]);
          logIndex++;
          // Scroll to bottom
          if (terminalRef.current) {
            terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
          }
        } else {
          clearInterval(logInterval);
        }
      }, 600);

      return () => {
        clearInterval(progressInterval);
        clearInterval(logInterval);
      };
    }
  }, [showHackedPopup]);

  return (
    <div className="min-h-screen bg-red-50 flex flex-col items-center justify-center p-4 relative">
      
      {/* Dynamic "Ransomware" Simulation Overlay */}
      {showHackedPopup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950 text-red-500 font-mono">
          <div className="w-full max-w-2xl p-6 border-4 border-red-600 rounded-xl shadow-[0_0_100px_rgba(220,38,38,0.6)] bg-black relative overflow-hidden">
            
            {/* Background "Noise" Effect */}
            <div className="absolute inset-0 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(255,0,0,0.02),rgba(255,0,0,0.06))] z-0 pointer-events-none bg-[length:100%_2px,3px_100%]" />

            <div className="relative z-10 space-y-6">
              {/* Header */}
              <div className="flex items-center justify-between border-b border-red-800 pb-4">
                <div className="flex items-center gap-3">
                  <Skull className="w-10 h-10 animate-pulse text-red-600" />
                  <div>
                    <h1 className="text-2xl font-black tracking-widest text-white">SYSTEM COMPROMISED</h1>
                    <p className="text-xs text-red-400">ID: #9928-MALWARE-DETECTED</p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="flex items-center gap-2 text-red-500">
                    <Wifi className="w-4 h-4 animate-pulse" />
                    <span className="text-xs font-bold">UPLOADING DATA...</span>
                  </div>
                </div>
              </div>

              {/* Target Info */}
              <div className="grid grid-cols-2 gap-4 text-xs border border-red-900/50 p-2 bg-red-950/20 rounded">
                <div>
                  <span className="text-zinc-500 block">TARGET SYSTEM</span>
                  <span className="text-white">{browserInfo || "Scanning..."}</span>
                </div>
                <div>
                  <span className="text-zinc-500 block">IP ADDRESS</span>
                  <span className="text-white">192.168.X.X (Exposed)</span>
                </div>
              </div>

              {/* Fake Terminal */}
              <div 
                ref={terminalRef}
                className="h-32 bg-zinc-900 border border-red-900 p-3 overflow-y-auto font-mono text-xs rounded opacity-90 shadow-inner"
              >
                <p className="text-green-500">{' > '} Initializing backdoor...</p>
                {logs.map((log, i) => (
                  <p key={i} className="text-red-400">{' > '} {log}</p>
                ))}
                <p className="animate-pulse text-white">_</p>
              </div>

              {/* Progress Bar */}
              <div className="space-y-1">
                <div className="flex justify-between text-xs uppercase font-bold">
                  <span>Data Exfiltration Progress</span>
                  <span>{Math.min(100, Math.floor(progress))}%</span>
                </div>
                <div className="h-4 w-full bg-red-950 rounded-full overflow-hidden border border-red-900">
                  <div 
                    className="h-full bg-red-600 transition-all duration-200"
                    style={{ width: `${Math.min(100, progress)}%` }}
                  />
                </div>
              </div>

              {/* Scary Warning */}
              <div className="bg-red-900/20 border border-red-500/50 p-4 rounded flex gap-4 items-start">
                <Lock className="w-8 h-8 text-red-500 shrink-0" />
                <div>
                  <h3 className="font-bold text-white text-lg">YOUR FILES ARE BEING ENCRYPTED</h3>
                  <p className="text-sm text-red-300">
                    Do not close this window. If you attempt to shut down, all data will be permanently lost.
                  </p>
                </div>
              </div>

              {/* Dismiss Button */}
              <button 
                onClick={() => setShowHackedPopup(false)}
                className="w-full py-4 mt-2 bg-white hover:bg-zinc-200 text-black font-black uppercase tracking-widest rounded transition-all transform hover:scale-[1.02] shadow-[0_0_15px_rgba(255,255,255,0.3)]"
              >
                End Simulation (I Understand)
              </button>
              
              <p className="text-[10px] text-center text-zinc-600 uppercase">
                BankSec Security Awareness Drill • Authorized Personnel Only
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Main Educational Content (Blurred when popup is active) */}
      <div className={`w-full max-w-2xl bg-white rounded-2xl shadow-2xl overflow-hidden border-t-8 border-red-600 transition-all duration-500 ${showHackedPopup ? 'blur-md scale-95 opacity-20' : 'blur-0 scale-100 opacity-100'}`}>
        
        {/* Warning Header */}
        <div className="bg-red-50 p-8 text-center border-b border-red-100">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-red-100 rounded-full mb-6">
            <ShieldX className="w-10 h-10 text-red-600" />
          </div>
          <h1 className="text-3xl font-bold text-red-700 mb-2">Phishing Simulation</h1>
          <p className="text-red-600 font-medium">
            This was a controlled security test. No data was actually compromised.
          </p>
        </div>

        {/* Content Body */}
        <div className="p-8">
          
          {/* Context Info */}
          <div className="flex items-start gap-4 p-4 bg-slate-50 rounded-lg mb-8 border border-slate-200">
            <Info className="w-5 h-5 text-slate-400 shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm font-semibold text-slate-800">Simulation Details</h3>
              <p className="text-sm text-slate-600 mt-1">
                You clicked a link from <span className="font-mono bg-slate-200 px-1 rounded text-xs">{senderDomain}</span> which simulated a Level {difficultyLevel} attack.
              </p>
            </div>
          </div>

          {/* Educational Moment */}
          <div className="mb-8">
            <h2 className="text-xl font-bold text-slate-800 mb-4 flex items-center gap-2">
              <AlertTriangle className="w-6 h-6 text-amber-500" />
              Why did you fall for it?
            </h2>
            <ul className="space-y-3">
              {educationalTips.map((tip, index) => (
                <li key={index} className="flex gap-3 text-slate-700">
                  <div className="w-1.5 h-1.5 bg-red-500 rounded-full mt-2.5 shrink-0" />
                  <span className="leading-relaxed">{tip}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Action Footer */}
          <div className="pt-6 border-t border-slate-100 flex justify-center">
            <button 
              onClick={onReturn}
              className="flex items-center gap-2 px-6 py-3 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors font-medium shadow-md hover:shadow-lg"
            >
              <RefreshCcw className="w-4 h-4" />
              Return to Training Portal
            </button>
          </div>

        </div>
      </div>
      
      <footer className="mt-8 text-red-800/60 text-sm font-medium">
        BankSec Security Education Series
      </footer>
    </div>
  );
};