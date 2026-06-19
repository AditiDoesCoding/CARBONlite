import { useState, useEffect } from 'react';
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';
import { db } from '../utils/firebaseConfig';
import { useAuth } from './useAuth';
import { UserProfile, QuizAnswers } from '../types';
import { calculateBaselineFromQuiz } from '../utils/carbonCalculations';

function readLocalProfile(uid: string): UserProfile | null {
  try {
    const raw = localStorage.getItem(`carbonlite_profile_${uid}`);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeLocalProfile(uid: string, profile: UserProfile): void {
  try {
    localStorage.setItem(`carbonlite_profile_${uid}`, JSON.stringify(profile));
  } catch {
    // Silently fail
  }
}

export function useUserData() {
  const { user } = useAuth();
  const [userData, setUserData] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchUserData() {
      if (!user) {
        setUserData(null);
        setLoading(false);
        return;
      }

      let profileData: UserProfile | null = null;

      try {
        const docRef = doc(db, 'users', user.uid);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
          profileData = docSnap.data() as UserProfile;
        } else {
          // Create new user profile if it doesn't exist
          profileData = {
            uid: user.uid,
            email: user.email,
            displayName: user.displayName,
            photoURL: user.photoURL,
            onboardingComplete: false,
            baseline: 0,
            createdAt: Date.now(),
          };
          await setDoc(docRef, profileData);
        }
        
        // Cache to localStorage in case of future offline load
        writeLocalProfile(user.uid, profileData);
        setUserData(profileData);
      } catch (error) {
        console.error('Error fetching user data from Firestore, falling back to local storage:', error);
        
        // Fallback
        const localProfile = readLocalProfile(user.uid);
        if (localProfile) {
          setUserData(localProfile);
        } else {
          // Generate a local stub so app doesn't crash
          const newProfile: UserProfile = {
            uid: user.uid,
            email: user.email,
            displayName: user.displayName,
            photoURL: user.photoURL,
            onboardingComplete: false,
            baseline: 0,
            createdAt: Date.now(),
          };
          writeLocalProfile(user.uid, newProfile);
          setUserData(newProfile);
        }
      } finally {
        setLoading(false);
      }
    }

    fetchUserData();
  }, [user]);

  const saveUserProfile = async (data: Partial<UserProfile>) => {
    if (!user) return;
    
    // Update local state and localStorage optimistically/fallback
    const updatedProfile = userData ? { ...userData, ...data } : { uid: user.uid, email: user.email, displayName: user.displayName, onboardingComplete: false, baseline: 0, createdAt: Date.now(), ...data } as UserProfile;
    setUserData(updatedProfile);
    writeLocalProfile(user.uid, updatedProfile);

    try {
      const docRef = doc(db, 'users', user.uid);
      await updateDoc(docRef, data);
    } catch (error) {
      console.warn('Error updating user profile in Firestore. Data saved locally.', error);
      // Suppressing throw so app doesn't crash
    }
  };

  const updateBaseline = async (answers: QuizAnswers) => {
    if (!user) return;
    const baseline = calculateBaselineFromQuiz(answers);
    await saveUserProfile({
      quizAnswers: answers,
      baseline,
      onboardingComplete: true,
    });
  };

  const isOnboardingComplete = userData?.onboardingComplete || false;

  return { userData, loading, saveUserProfile, updateBaseline, isOnboardingComplete };
}
