import React from 'react';
import { NavLink, useLocation } from 'react-router';

export const Sidebar: React.FC<{
  isOpen: boolean;
  setIsOpen: (v: boolean) => void;
}> = ({ isOpen, setIsOpen }) => {
  const location = useLocation();

  const navLinks = [
    { name: 'Dashboard', path: '/dashboard', icon: '📊' },
    { name: 'Tracker', path: '/tracker', icon: '📝' },
    { name: 'Insights', path: '/insights', icon: '✨' },
    { name: 'Map', path: '/map', icon: '🗺️' },
    { name: 'Progress', path: '/progress', icon: '📈' },
    { name: 'Challenges', path: '/challenges', icon: '🎯' },
    { name: 'Leaderboard', path: '/leaderboard', icon: '🏆' },
    { name: 'Offset', path: '/offset', icon: '🌳' },
  ];

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/20 z-40 lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed top-0 left-0 z-50 h-screen w-64 bg-white border-r border-gray-100 flex flex-col transition-transform duration-300 ease-in-out
        ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        {/* Logo */}
        <div className="h-16 flex items-center px-6 border-b border-gray-50">
          <svg className="h-8 w-8 text-primary mr-2" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="32" cy="32" r="30" fill="currentColor" opacity="0.1"/>
            <path d="M32 14c-2 0-12 8-12 22 0 6 4 14 12 14s12-8 12-14c0-14-10-22-12-22z" fill="currentColor"/>
          </svg>
          <span className="font-bold text-xl tracking-tight text-gray-900">CarbonLite</span>
        </div>

        {/* Navigation */}
        <nav className="flex-1 py-6 px-4 space-y-1 overflow-y-auto">
          <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-4 px-2">Menu</div>
          {navLinks.map((link) => {
            const isActive = location.pathname.startsWith(link.path);
            return (
              <NavLink
                key={link.name}
                to={link.path}
                onClick={() => setIsOpen(false)}
                className={`flex items-center px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive 
                    ? 'bg-[#ecfdf5] text-primary' 
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                }`}
              >
                <span className="mr-3 text-lg">{link.icon}</span>
                {link.name}
              </NavLink>
            );
          })}
        </nav>
        
        {/* Footer info */}
        <div className="p-4 border-t border-gray-50 text-xs text-gray-400">
          © 2026 CarbonLite
        </div>
      </aside>
    </>
  );
};
