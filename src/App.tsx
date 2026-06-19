import React, { Suspense } from 'react';
import { Routes, Route } from 'react-router';
import { AppLayout } from './components/AppLayout';
import { ProtectedRoute } from './components/ProtectedRoute';
import { LoadingSpinner } from './components/LoadingSpinner';

// Lazy load all pages for code-splitting
const LoginPage       = React.lazy(() => import('./pages/LoginPage'));
const OnboardingQuiz  = React.lazy(() => import('./pages/OnboardingQuiz'));
const Dashboard       = React.lazy(() => import('./pages/Dashboard'));
const DailyTracker    = React.lazy(() => import('./pages/DailyTracker'));
const AIInsights      = React.lazy(() => import('./pages/AIInsights'));
const MapExplorer     = React.lazy(() => import('./pages/MapExplorer'));
const Progress        = React.lazy(() => import('./pages/Progress'));
const Challenges      = React.lazy(() => import('./pages/Challenges'));
const Leaderboard     = React.lazy(() => import('./pages/Leaderboard'));
const Offset          = React.lazy(() => import('./pages/Offset'));

function App() {
  return (
    <Suspense fallback={<LoadingSpinner fullScreen />}>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<LoginPage />} />
        
        {/* App Routes wrapped in the new Layout */}
        <Route element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
          <Route path="/onboarding" element={<OnboardingQuiz />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/tracker" element={<DailyTracker />} />
          <Route path="/insights" element={<AIInsights />} />
          <Route path="/map" element={<MapExplorer />} />
          <Route path="/progress" element={<Progress />} />
          <Route path="/challenges" element={<Challenges />} />
          <Route path="/leaderboard" element={<Leaderboard />} />
          <Route path="/offset" element={<Offset />} />
        </Route>
      </Routes>
    </Suspense>
  );
}

export default App;
