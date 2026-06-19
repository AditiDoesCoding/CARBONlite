import React from 'react';
import { Link } from 'react-router';
import { useAuth } from '../hooks/useAuth';

export const GuestBanner: React.FC = () => {
  const { isGuest } = useAuth();

  if (!isGuest) return null;

  return (
    <div className="bg-amber-50 border-b border-amber-100 text-amber-800 px-4 py-3 flex items-center justify-center gap-3 text-sm font-medium">
      <span className="text-base" aria-hidden="true">👋</span>
      <span>
        You're in guest mode — data is saved locally.{' '}
        <Link
          to="/"
          className="underline font-bold hover:text-amber-900 transition-colors"
          aria-label="Sign in to save your data permanently"
        >
          Sign in to save permanently
        </Link>
      </span>
    </div>
  );
};
