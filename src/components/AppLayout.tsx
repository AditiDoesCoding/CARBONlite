import React, { useState } from 'react';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import { GuestBanner } from './GuestBanner';
import { Outlet } from 'react-router';

export const AppLayout: React.FC = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#F8FAF9] flex">
      <Sidebar isOpen={sidebarOpen} setIsOpen={setSidebarOpen} />
      
      {/* Main Content Wrapper */}
      <div className="flex-1 flex flex-col lg:ml-64 min-w-0 transition-all duration-300">
        <Topbar onMenuClick={() => setSidebarOpen(true)} />
        
        <main className="flex-1 overflow-x-hidden relative">
          <GuestBanner />
          <Outlet />
        </main>
      </div>
    </div>
  );
};
