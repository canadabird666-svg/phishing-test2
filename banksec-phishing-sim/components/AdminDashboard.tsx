import React, { useState, useEffect } from 'react';
import { CampaignConfig } from '../types';
import { Loader2, Send, CheckCircle2, ShieldAlert, X, Mail, ExternalLink } from 'lucide-react';

interface AdminDashboardProps {
  onLaunch: (config: CampaignConfig) => Promise<void>;
  onNavigateToTrap: () => void;
  isSimulating: boolean;
}

const DIFFICULTY_DESCRIPTIONS = [
  "Requires no skill. Obvious spam, poor grammar, unrealistic offers.",
  "Generic mass-market phishing. Fake invoices or reset password requests.",
  "Tailored to the organization. Uses correct branding and standard tone.",
  "Department-specific targeting. References real internal tools or events.",
  "Executive whaling / Spear phishing. Highly personalized, no obvious red flags."
];

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ 
  onLaunch, 
  onNavigateToTrap, 
  isSimulating
}) => {
  const [config, setConfig] = useState<CampaignConfig>({
    targets: '',
    senderDomain: '',
    difficultyLevel: 3
  });

  const [showToast, setShowToast] = useState(false);
  const [showLink, setShowLink] = useState(false);
  const [simulationLink, setSimulationLink] = useState('');
  
  // Modal State
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [emailSubject, setEmailSubject] = useState("ACTION REQUIRED: Verify your account access");
  const [emailBody, setEmailBody] = useState("");

  // Initialize email body with the correct link on mount
  useEffect(() => {
    // Construct the link based on the current full URL to avoid 404s on subpaths (e.g., GitHub Pages)
    // We use the current window location but ensure we append the trap parameter
    const url = new URL(window.location.href);
    url.searchParams.set('trap', 'true');
    const link = url.toString();
    
    setSimulationLink(link);
    setEmailBody(`Dear User,\n\nWe have detected a potential security irregularity associated with your workstation.\n\nPlease proceed to the security portal to validate your credentials immediately:\n\n${link}\n\nFailure to complete this verification within 24 hours may result in temporary account suspension.\n\nRegards,\nIT Security Operations`);
  }, []);

  const handleOpenModal = () => {
    setShowEmailModal(true);
  };

  const handleCloseModal = () => {
    setShowEmailModal(false);
  };

  const handleConfirmSend = async () => {
    // 1. Prepare recipients string (Gmail uses comma separation)
    const recipients = config.targets
      .split('\n')
      .map(e => e.trim())
      .filter(e => e.length > 0)
      .join(',');

    // 2. Construct Gmail Compose URL
    const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(recipients)}&su=${encodeURIComponent(emailSubject)}&body=${encodeURIComponent(emailBody)}`;

    // 3. Open Gmail in new window
    window.open(gmailUrl, '_blank');

    // 4. Continue with simulation logic in the dashboard
    setShowEmailModal(false);
    setShowLink(false);
    setShowToast(false);
    await onLaunch(config);
    setShowToast(true);
    setShowLink(true);
    
    // Hide toast after 3 seconds
    setTimeout(() => setShowToast(false), 3000);
  };

  return (
    <div className="min-h-screen bg-slate-50 p-6 flex flex-col items-center">
      {/* Header */}
      <header className="w-full max-w-4xl mb-8 text-center sm:text-left sm:flex sm:justify-between sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <ShieldAlert className="w-8 h-8 text-indigo-600" />
            BankSec Phishing Platform
          </h1>
          <p className="text-slate-500 text-sm mt-1">Internal Proof of Concept - v0.9.3</p>
        </div>
        <div className="flex items-center gap-4 mt-4 sm:mt-0">
          <div className="px-3 py-1 bg-indigo-50 text-indigo-700 text-xs font-semibold rounded-full border border-indigo-100">
             ADMIN MODE
          </div>
        </div>
      </header>

      {/* Main Card */}
      <main className="w-full max-w-2xl bg-white rounded-xl shadow-lg border border-slate-200 overflow-hidden relative">
        <div className="bg-slate-50 px-6 py-4 border-b border-slate-200">
          <h2 className="text-lg font-semibold text-slate-800">New Campaign Configuration</h2>
        </div>

        <div className="p-6 space-y-6">
          
          {/* Targets */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Target Email List</label>
            <textarea
              className="w-full h-24 px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-sm font-mono text-slate-600 bg-white"
              placeholder="Enter email addresses (one per line)..."
              value={config.targets}
              onChange={(e) => setConfig({ ...config, targets: e.target.value })}
            />
            <p className="text-xs text-slate-400 mt-1">Accepts CSV or newline separated values.</p>
          </div>

          {/* Domain */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Sender Domain (Spoofed)</label>
            <div className="relative">
              <input
                type="text"
                className="w-full px-3 py-2 pl-10 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-sm bg-white"
                placeholder="e.g. support-google-verify.com"
                value={config.senderDomain}
                onChange={(e) => setConfig({ ...config, senderDomain: e.target.value })}
              />
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <span className="text-slate-400">@</span>
              </div>
            </div>
          </div>

          {/* Difficulty Slider */}
          <div className="bg-slate-50 p-4 rounded-lg border border-slate-200">
            <div className="flex justify-between items-center mb-4">
              <label className="text-sm font-medium text-slate-700">Phishing Scale</label>
              <span className={`px-2 py-1 rounded text-xs font-bold ${
                config.difficultyLevel < 3 ? 'bg-green-100 text-green-700' :
                config.difficultyLevel === 3 ? 'bg-yellow-100 text-yellow-700' :
                'bg-red-100 text-red-700'
              }`}>
                Level {config.difficultyLevel}
              </span>
            </div>
            
            <input
              type="range"
              min="1"
              max="5"
              step="1"
              value={config.difficultyLevel}
              onChange={(e) => setConfig({ ...config, difficultyLevel: parseInt(e.target.value) })}
              className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
            />
            
            <div className="mt-3 text-sm text-slate-600 italic border-l-4 border-indigo-400 pl-3">
              "{DIFFICULTY_DESCRIPTIONS[config.difficultyLevel - 1]}"
            </div>
          </div>

          {/* Action Button */}
          <button
            onClick={handleOpenModal}
            disabled={isSimulating}
            className={`w-full py-3 px-4 rounded-lg flex items-center justify-center gap-2 text-white font-medium transition-all ${
              isSimulating 
                ? 'bg-slate-400 cursor-not-allowed' 
                : 'bg-indigo-600 hover:bg-indigo-700 shadow-md hover:shadow-lg'
            }`}
          >
            {isSimulating ? (
              <>
                <Loader2 className="animate-spin w-5 h-5" />
                Generating AI Content...
              </>
            ) : (
              <>
                <Send className="w-5 h-5" />
                Launch Campaign
              </>
            )}
          </button>

          {/* Generated Link Area */}
          {showLink && (
            <div className="mt-6 animate-in fade-in slide-in-from-top-4 duration-500">
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                Simulated Phishing Link (Test Mode)
              </label>
              <div 
                onClick={onNavigateToTrap}
                className="group cursor-pointer bg-red-50 border border-red-200 rounded-lg p-4 flex items-center justify-between hover:bg-red-100 transition-colors"
              >
                <div className="flex flex-col">
                  <span className="text-red-700 font-mono text-sm break-all">
                    {simulationLink}
                  </span>
                  <span className="text-xs text-red-500 mt-1">Click to test the landing page experience</span>
                </div>
                <div className="text-red-400 group-hover:text-red-600">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
                </div>
              </div>
            </div>
          )}

        </div>
      </main>

      {/* Success Toast */}
      {showToast && (
        <div className="fixed bottom-6 right-6 bg-slate-900 text-white px-4 py-3 rounded-lg shadow-xl flex items-center gap-3 animate-in fade-in slide-in-from-bottom-5 z-40">
          <CheckCircle2 className="w-5 h-5 text-green-400" />
          <div>
            <h4 className="font-semibold text-sm">Campaign Launched</h4>
            <p className="text-xs text-slate-300">Gmail compose window opened.</p>
          </div>
        </div>
      )}

      {/* Email Compose Modal */}
      {showEmailModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-lg rounded-t-xl rounded-b-md shadow-2xl overflow-hidden flex flex-col h-[600px] sm:h-auto">
            
            {/* Modal Header */}
            <div className="bg-white border-b border-gray-200 px-4 py-3 flex justify-between items-center rounded-t-xl">
              <span className="font-medium text-sm flex items-center gap-2 text-slate-800">
                <Mail className="w-4 h-4 text-indigo-600" />
                Configure Message
              </span>
              <button onClick={handleCloseModal} className="text-slate-400 hover:text-slate-600 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="flex-1 p-4 space-y-3 bg-white flex flex-col">
              
              <div className="bg-amber-50 border border-amber-100 rounded-md p-3 mb-2 flex gap-2">
                 <ExternalLink className="w-4 h-4 text-amber-500 mt-0.5 shrink-0" />
                 <p className="text-xs text-amber-800">
                   When you click <strong>Open Gmail</strong>, a new browser window will open. You may be asked to sign in to your Google account.
                 </p>
              </div>

              {/* Recipient */}
              <div className="border-b border-slate-200 pb-2">
                <div className="flex items-start gap-3">
                  <label className="text-slate-500 text-sm w-12 pt-1.5 font-medium">To</label>
                  <textarea
                    value={config.targets}
                    onChange={(e) => setConfig({ ...config, targets: e.target.value })}
                    className="flex-1 text-sm text-slate-800 focus:outline-none placeholder-slate-400 resize-none bg-white"
                    rows={2}
                    placeholder="Recipients..."
                  />
                </div>
              </div>

              {/* Sender (Spoofed display) */}
              <div className="border-b border-slate-200 pb-2">
                <div className="flex items-center gap-3">
                  <label className="text-slate-500 text-sm w-12 font-medium">Display</label>
                  <input
                    type="text"
                    value={config.senderDomain}
                    readOnly
                    className="flex-1 text-sm text-slate-600 bg-transparent focus:outline-none cursor-not-allowed bg-white"
                  />
                </div>
              </div>

              {/* Subject */}
              <div className="border-b border-slate-200 pb-2">
                <div className="flex items-center gap-3">
                  <label className="text-slate-500 text-sm w-12 font-medium">Subject</label>
                  <input
                    type="text"
                    value={emailSubject}
                    onChange={(e) => setEmailSubject(e.target.value)}
                    className="flex-1 text-sm text-slate-800 font-medium focus:outline-none placeholder-slate-400 bg-white"
                    placeholder="Subject line"
                  />
                </div>
              </div>

              {/* Email Body Area */}
              <div className="flex-1 mt-2">
                <textarea
                  value={emailBody}
                  onChange={(e) => setEmailBody(e.target.value)}
                  className="w-full h-full text-sm text-slate-700 focus:outline-none resize-none font-sans leading-relaxed bg-white"
                  placeholder="Email content..."
                  rows={8}
                />
              </div>

            </div>

            {/* Modal Footer */}
            <div className="bg-slate-50 px-4 py-3 border-t border-slate-200 flex justify-end gap-3">
              <button 
                onClick={handleCloseModal}
                className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-800 hover:bg-slate-100 rounded-md transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={handleConfirmSend}
                className="px-6 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-full shadow-sm hover:shadow-md transition-all flex items-center gap-2"
              >
                Open Gmail
                <ExternalLink className="w-3.5 h-3.5" />
              </button>
            </div>

          </div>
        </div>
      )}
    </div>
  );
};