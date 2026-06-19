import React from 'react';
import { useNavigate } from 'react-router';
import { useAuth } from '../hooks/useAuth';

export const Topbar: React.FC<{
  onMenuClick: () => void;
}> = ({ onMenuClick }) => {
  const { user, isGuest, signOut } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  const avatarContent = !isGuest && user && (user as any).photoURL ? (
    <img
      src={(user as any).photoURL}
      alt={user.displayName || 'User'}
      className="h-8 w-8 rounded-full border border-gray-200"
    />
  ) : (
    <div className="h-8 w-8 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-sm select-none">
      {isGuest ? '👤' : (user?.displayName?.charAt(0).toUpperCase() || 'U')}
    </div>
  );

  return (
    <header className="h-16 bg-white border-b border-gray-100 flex items-center justify-between px-4 sm:px-6 lg:px-8 z-30 sticky top-0">
      {/* Mobile Menu Button */}
      <div className="flex items-center lg:hidden">
        <button
          onClick={onMenuClick}
          className="p-2 -ml-2 mr-2 text-gray-500 hover:text-gray-900 focus:outline-none rounded-md hover:bg-gray-50"
        >
          <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
      </div>

      <div className="flex-1" /> {/* Spacer */}

      <div className="flex items-center gap-4">
        {/* User Menu */}
        <div className="relative group">
          <button className="flex items-center gap-2 focus:outline-none" aria-label="User menu">
            {isGuest && (
              <span className="hidden sm:inline-flex items-center text-xs font-semibold text-amber-700 bg-amber-50 border border-amber-200 px-2.5 py-0.5 rounded-full">
                Guest Mode
              </span>
            )}
            {avatarContent}
          </button>

          {/* Dropdown */}
          <div className="absolute right-0 mt-2 w-48 rounded-xl shadow-lg py-1 bg-white ring-1 ring-black ring-opacity-5 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 origin-top-right">
            <div className="px-4 py-3 text-sm text-gray-900 border-b border-gray-50 truncate font-medium">
              {isGuest ? 'Guest User' : user?.displayName}
            </div>

            {isGuest && (
              <button
                onClick={() => navigate('/')}
                className="block w-full text-left px-4 py-2 text-sm font-semibold text-primary hover:bg-gray-50 transition-colors"
              >
                Sign in to save data →
              </button>
            )}

            <button
              onClick={handleSignOut}
              className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50"
            >
              {isGuest ? 'Exit Guest Mode' : 'Sign out'}
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
