import React, { createContext, useContext, useState, useCallback } from 'react';

/** Shape of the guest context */
interface GuestContextType {
  isGuest: boolean;
  guestUser: GuestUser | null;
  enterGuestMode: () => void;
  exitGuestMode: () => void;
}

/** A lightweight guest user object that mirrors the Firebase User interface */
export interface GuestUser {
  uid: 'guest';
  displayName: 'Guest User';
  email: null;
  photoURL: null;
  isGuest: true;
}

const GUEST_USER: GuestUser = {
  uid: 'guest',
  displayName: 'Guest User',
  email: null,
  photoURL: null,
  isGuest: true,
};

const GuestContext = createContext<GuestContextType>({
  isGuest: false,
  guestUser: null,
  enterGuestMode: () => {},
  exitGuestMode: () => {},
});

export const GuestProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Persist across page refreshes using sessionStorage
  const [isGuest, setIsGuest] = useState<boolean>(() => {
    return sessionStorage.getItem('carbonlite_guest') === 'true';
  });

  const enterGuestMode = useCallback(() => {
    sessionStorage.setItem('carbonlite_guest', 'true');
    setIsGuest(true);
  }, []);

  const exitGuestMode = useCallback(() => {
    sessionStorage.removeItem('carbonlite_guest');
    localStorage.removeItem('carbonlite_guest_logs');
    setIsGuest(false);
  }, []);

  return (
    <GuestContext.Provider value={{
      isGuest,
      guestUser: isGuest ? GUEST_USER : null,
      enterGuestMode,
      exitGuestMode,
    }}>
      {children}
    </GuestContext.Provider>
  );
};

/** Hook to consume the guest context */
export function useGuestMode() {
  return useContext(GuestContext);
}
