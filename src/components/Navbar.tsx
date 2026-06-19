import React from 'react';
import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router';
import { motion } from 'motion/react';
import { useAuth } from '../hooks/useAuth';

export const Navbar: React.FC = () => {
  const { user, isGuest, signOut } = useAuth();
  const navigate = useNavigate();
  const [darkMode, setDarkMode] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      setDarkMode(true);
      document.documentElement.classList.add('dark');
    }
  }, []);

  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
    if (!darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  const navLinks = [
    { name: 'Dashboard', path: '/dashboard' },
    { name: 'Tracker', path: '/tracker' },
    { name: 'Insights', path: '/insights' },
    { name: 'Map', path: '/map' },
    { name: 'Progress', path: '/progress' },
    { name: 'Challenges', path: '/challenges' },
    { name: 'Leaderboard', path: '/leaderboard' },
  ];

  if (!user && !isGuest) return null;

  // Avatar: real photo for Google users, initials-based placeholder for guests
  const avatarContent = !isGuest && user && (user as any).photoURL ? (
    <img
      src={(user as any).photoURL}
      alt={user.displayName || 'User'}
      className="h-8 w-8 rounded-full border border-primary"
    />
  ) : (
    <div className="h-8 w-8 rounded-full bg-primary text-white flex items-center justify-center font-bold text-sm select-none">
      {isGuest ? '👤' : (user?.displayName?.charAt(0).toUpperCase() || 'U')}
    </div>
  );

  return (
    <nav className="glass sticky top-0 z-50 w-full shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link to="/dashboard" className="flex-shrink-0 flex items-center gap-2">
              <svg className="h-8 w-8 text-primary" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
                <circle cx="32" cy="32" r="30" fill="currentColor" />
                <path d="M32 14c-2 0-12 8-12 22 0 6 4 14 12 14s12-8 12-14c0-14-10-22-12-22z" fill="white" opacity="0.9"/>
              </svg>
              <span className="font-bold text-xl tracking-tight hidden sm:block">CarbonLite</span>
            </Link>

            {/* Desktop Nav Links */}
            <div className="hidden md:ml-6 md:flex md:space-x-4 overflow-x-auto">
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  to={link.path}
                  className="px-3 py-2 rounded-md text-sm font-medium hover:bg-primary/10 hover:text-primary transition-colors"
                >
                  {link.name}
                </Link>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={toggleDarkMode}
              className="p-2 rounded-full hover:bg-gray-200 :bg-gray-700 transition-colors"
              aria-label="Toggle dark mode"
            >
              {darkMode ? '☀️' : '🌙'}
            </button>

            <div className="relative group">
              <button className="flex items-center gap-2 focus:outline-none" aria-label="User menu">
                {avatarContent}
                {/* Guest badge pill */}
                {isGuest && (
                  <span className="hidden sm:inline-flex items-center text-xs font-bold text-amber-700 bg-amber-100   px-2 py-0.5 rounded-full">
                    Guest
                  </span>
                )}
              </button>

              {/* Dropdown */}
              <div className="absolute right-0 mt-2 w-52 rounded-md shadow-lg py-1 bg-white  ring-1 ring-black ring-opacity-5 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200">
                <div className="px-4 py-2 text-sm text-gray-700  border-b  truncate">
                  {isGuest ? 'Guest User' : user?.displayName}
                </div>

                {/* Prompt guest to sign in */}
                {isGuest && (
                  <Link
                    to="/"
                    className="block w-full text-left px-4 py-2 text-sm font-semibold text-primary hover:bg-primary/10 transition-colors"
                  >
                    Sign in to save data →
                  </Link>
                )}

                <button
                  onClick={handleSignOut}
                  className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 :bg-red-900/20"
                >
                  {isGuest ? 'Exit Guest Mode' : 'Sign out'}
                </button>
              </div>
            </div>

            {/* Mobile hamburger */}
            <div className="flex items-center md:hidden">
              <button
                onClick={() => setMenuOpen(!menuOpen)}
                className="inline-flex items-center justify-center p-2 rounded-md hover:bg-gray-200 :bg-gray-700"
                aria-expanded={menuOpen}
              >
                <span className="sr-only">Open main menu</span>
                <svg className="block h-6 w-6" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={menuOpen ? "M6 18L18 6M6 6l12 12" : "M4 6h16M4 12h16M4 18h16"} />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <motion.div
        initial={false}
        animate={{ height: menuOpen ? 'auto' : 0, opacity: menuOpen ? 1 : 0 }}
        className="md:hidden overflow-hidden bg-white  border-t "
      >
        <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
          {navLinks.map((link) => (
            <Link
              key={link.name}
              to={link.path}
              className="block px-3 py-2 rounded-md text-base font-medium hover:bg-primary/10 hover:text-primary"
              onClick={() => setMenuOpen(false)}
            >
              {link.name}
            </Link>
          ))}
          {isGuest && (
            <Link
              to="/"
              className="block px-3 py-2 rounded-md text-base font-semibold text-primary hover:bg-primary/10"
              onClick={() => setMenuOpen(false)}
            >
              Sign in to save data →
            </Link>
          )}
          <button
            onClick={handleSignOut}
            className="block w-full text-left px-3 py-2 rounded-md text-base font-medium text-red-600 hover:bg-red-50"
          >
            {isGuest ? 'Exit Guest Mode' : 'Sign out'}
          </button>
        </div>
      </motion.div>
    </nav>
  );
};
