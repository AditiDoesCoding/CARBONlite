import { useState, useEffect } from 'react';
import { User } from 'firebase/auth';
import { signInWithPopup, signOut as firebaseSignOut, onAuthStateChanged } from 'firebase/auth';
import { auth, googleProvider } from '../utils/firebaseConfig';
import { useGuestMode } from '../contexts/GuestContext';

export function useAuth() {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const { isGuest, guestUser, enterGuestMode, exitGuestMode } = useGuestMode();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setFirebaseUser(currentUser);
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const signInWithGoogle = async () => {
    try {
      setLoading(true);
      // If signing in for real, clear any guest session first
      exitGuestMode();
      const result = await signInWithPopup(auth, googleProvider);
      return result.user;
    } catch (error) {
      console.error('Error signing in with Google', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const signOut = async () => {
    try {
      if (isGuest) {
        // Guest sign-out just clears local state — no Firebase call needed
        exitGuestMode();
      } else {
        await firebaseSignOut(auth);
      }
    } catch (error) {
      console.error('Error signing out', error);
    }
  };

  const continueAsGuest = () => {
    enterGuestMode();
  };

  // Expose a unified "user" object: either the real Firebase user or a guest stub
  const user = firebaseUser || (isGuest ? guestUser : null);

  return {
    user,
    /** True when the current session is a guest (not Firebase-authenticated) */
    isGuest,
    loading,
    signInWithGoogle,
    signOut,
    continueAsGuest,
  };
}
