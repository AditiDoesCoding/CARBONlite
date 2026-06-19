import { useNavigate, Navigate } from 'react-router';
import { motion } from 'motion/react';
import { useAuth } from '../hooks/useAuth';
import { LoadingSpinner } from '../components/LoadingSpinner';

export default function LoginPage() {
  const { user, isGuest, loading, signInWithGoogle, continueAsGuest } = useAuth();
  const navigate = useNavigate();

  if (loading) return <LoadingSpinner fullScreen />;
  if (user || isGuest) return <Navigate to="/dashboard" replace />;

  const handleSignIn = async () => {
    try {
      await signInWithGoogle();
      navigate('/dashboard');
    } catch (error) {
      console.error('Failed to sign in', error);
    }
  };

  const handleGuestMode = () => {
    continueAsGuest();
    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen flex bg-white font-sans text-gray-900">
      {/* ── Left: Clean Branding ── */}
      <div className="hidden lg:flex flex-1 flex-col justify-between p-16 bg-[#F8FAF9] border-r border-gray-100">
        <div>
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-3 mb-24"
          >
            <svg className="h-10 w-10 text-primary" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="32" cy="32" r="30" fill="currentColor" opacity="0.1"/>
              <path d="M32 14c-2 0-12 8-12 22 0 6 4 14 12 14s12-8 12-14c0-14-10-22-12-22z" fill="currentColor"/>
            </svg>
            <span className="font-bold text-2xl tracking-tight text-gray-900">CarbonLite</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="text-5xl font-black leading-[1.1] mb-8 tracking-tight text-gray-900"
          >
            Understand your impact.<br />
            <span className="text-primary">Track with ease.</span><br />
            Reduce effectively.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="text-xl text-gray-500 max-w-md leading-relaxed font-medium"
          >
            A premium tool for sustainable living. Start your journey to net-zero today.
          </motion.p>
        </div>

        <div>
          <p className="text-sm font-medium text-gray-400">© 2026 CarbonLite. Built for a greener future.</p>
        </div>
      </div>

      {/* ── Right: Sign-in Interface ── */}
      <div className="flex-1 flex flex-col items-center justify-center p-8 sm:p-16">
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
          className="w-full max-w-sm"
        >
          {/* Mobile Logo Only */}
          <div className="flex lg:hidden items-center gap-3 mb-16 justify-center">
            <svg className="h-10 w-10 text-primary" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="32" cy="32" r="30" fill="currentColor" opacity="0.1"/>
              <path d="M32 14c-2 0-12 8-12 22 0 6 4 14 12 14s12-8 12-14c0-14-10-22-12-22z" fill="currentColor"/>
            </svg>
            <span className="font-bold text-2xl tracking-tight text-gray-900">CarbonLite</span>
          </div>

          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold tracking-tight text-gray-900 mb-3">Welcome</h2>
            <p className="text-gray-500 text-lg">
              Sign in to track your carbon footprint
            </p>
          </div>

          <div className="space-y-4">
            {/* Google Sign-In */}
            <button
              onClick={handleSignIn}
              className="w-full flex items-center justify-center gap-3 bg-white text-gray-900 font-semibold py-3.5 px-6 rounded-xl border border-gray-200 shadow-sm hover:shadow-md hover:border-gray-300 transition-all focus:ring-2 focus:ring-primary/20 focus:outline-none"
            >
              <svg viewBox="0 0 24 24" width="22" height="22" xmlns="http://www.w3.org/2000/svg">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
              </svg>
              Continue with Google
            </button>

            {/* Guest Mode */}
            <button
              onClick={handleGuestMode}
              className="w-full flex items-center justify-center gap-3 bg-[#F8FAF9] text-gray-700 font-semibold py-3.5 px-6 rounded-xl border border-transparent hover:bg-gray-100 transition-all focus:ring-2 focus:ring-gray-200 focus:outline-none"
            >
              <span className="text-xl opacity-70" aria-hidden="true">👤</span>
              Continue as Guest
            </button>
          </div>

          <p className="mt-8 text-center text-sm text-gray-400 leading-relaxed font-medium">
            Guest mode saves data to your browser only. Sign in anytime to back it up permanently.
          </p>

        </motion.div>
      </div>
    </div>
  );
}
