import React, { useState, useEffect } from 'react';
import { AdminDashboard } from './components/AdminDashboard';
import { TrapPage } from './components/TrapPage';
import { ViewState, CampaignConfig } from './types';
import { generateEducationalTips } from './services/geminiService';

const App: React.FC = () => {
  // Initialize view based on URL parameters (to handle clicks from the email link)
  const [currentView, setCurrentView] = useState<ViewState>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('trap') === 'true') return ViewState.TRAP;
    }
    return ViewState.ADMIN;
  });

  const [isSimulating, setIsSimulating] = useState(false);
  
  // State to hold data passed from Admin to Trap
  // Initialize with fallback data if entering directly via link
  const [activeCampaign, setActiveCampaign] = useState<CampaignConfig | null>(() => {
    if (typeof window !== 'undefined') {
       const params = new URLSearchParams(window.location.search);
       if (params.get('trap') === 'true') {
         return {
           targets: 'Simulated User', 
           senderDomain: 'suspicious-link.net', 
           difficultyLevel: 1 
         };
       }
    }
    return null;
  });

  const [educationalTips, setEducationalTips] = useState<string[]>([]);

  // If loading directly into TRAP mode, populate tips immediately
  useEffect(() => {
    if (currentView === ViewState.TRAP && educationalTips.length === 0) {
      setEducationalTips([
        "The URL contained suspicious parameters that didn't match the expected service.",
        "You clicked a link from an unverified email source.",
        "The landing page domain differs from the official corporate domain."
      ]);
    }
  }, [currentView, educationalTips.length]);

  const handleLaunch = async (config: CampaignConfig) => {
    setIsSimulating(true);
    
    // Simulate network delay and fetch AI content
    const tips = await generateEducationalTips(config.difficultyLevel, config.senderDomain);
    
    // Artificial minimum delay for UX "processing" feel
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    setEducationalTips(tips);
    setActiveCampaign(config);
    setIsSimulating(false);
  };

  const handleNavigateToTrap = () => {
    setCurrentView(ViewState.TRAP);
  };

  const handleReturnToAdmin = () => {
    // Clear the URL params when returning to admin so we don't get stuck in Trap mode on refresh
    window.history.pushState({}, '', window.location.pathname);
    setCurrentView(ViewState.ADMIN);
  };

  if (currentView === ViewState.TRAP && activeCampaign) {
    return (
      <TrapPage 
        educationalTips={educationalTips}
        senderDomain={activeCampaign.senderDomain}
        difficultyLevel={activeCampaign.difficultyLevel}
        onReturn={handleReturnToAdmin}
      />
    );
  }

  return (
    <AdminDashboard 
      onLaunch={handleLaunch}
      onNavigateToTrap={handleNavigateToTrap}
      isSimulating={isSimulating}
    />
  );
};

export default App;