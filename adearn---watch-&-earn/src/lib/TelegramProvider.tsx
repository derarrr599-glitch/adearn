import React, { createContext, useContext, useEffect, useState } from 'react';
import WebApp from '@twa-dev/sdk';
import { auth, db } from './firebase';
import { signInAnonymously, onAuthStateChanged, User } from 'firebase/auth';
import { doc, getDoc, setDoc, onSnapshot } from 'firebase/firestore';

interface TelegramContextType {
  user: any;
  fbUser: User | null;
  isReady: boolean;
  expand: () => void;
  close: () => void;
}

const TelegramContext = createContext<TelegramContextType | null>(null);

export const TelegramProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isReady, setIsReady] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [fbUser, setFbUser] = useState<User | null>(null);

  useEffect(() => {
    WebApp.ready();
    const tgUser = WebApp.initDataUnsafe.user || { id: 123, first_name: 'Demo', last_name: 'User', username: 'demouser' };
    setUser(tgUser);

    // Firebase Auth
    const unsubscribeAuth = onAuthStateChanged(auth, (u) => {
      if (u) {
        setFbUser(u);
        setIsReady(true);
      } else {
        signInAnonymously(auth).catch(console.error);
      }
    });

    return () => unsubscribeAuth();
  }, []);

  const expand = () => WebApp.expand();
  const close = () => WebApp.close();

  return (
    <TelegramContext.Provider value={{ user, fbUser, isReady, expand, close }}>
      {children}
    </TelegramContext.Provider>
  );
};

export const useTelegram = () => {
  const context = useContext(TelegramContext);
  if (!context) throw new Error('useTelegram must be used within a TelegramProvider');
  return context;
};
