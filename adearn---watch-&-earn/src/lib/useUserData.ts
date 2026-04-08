import { useState, useEffect } from 'react';
import { db } from './firebase';
import { doc, onSnapshot, setDoc, updateDoc, increment, arrayUnion } from 'firebase/firestore';
import { useTelegram } from './TelegramProvider';

export interface UserData {
  uid: string;
  balance: number;
  adsWatched: number;
  referrals: number;
  lastClaim: string | null;
  tasks: { id: string; completed: boolean }[];
}

export const useUserData = () => {
  const { user, fbUser, isReady } = useTelegram();
  const [data, setData] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isReady || !fbUser || !user) return;

    const userDocRef = doc(db, 'users', fbUser.uid);

    const unsubscribe = onSnapshot(userDocRef, (docSnap) => {
      if (docSnap.exists()) {
        setData(docSnap.data() as UserData);
      } else {
        // Initialize new user
        const newData: UserData = {
          uid: user.id.toString(),
          balance: 0,
          adsWatched: 0,
          referrals: 0,
          lastClaim: null,
          tasks: [
            { id: 'daily_checkin', completed: false },
            { id: 'join_channel', completed: false },
            { id: 'invite_3_friends', completed: false },
          ],
        };
        setDoc(userDocRef, newData);
      }
      setLoading(false);
    }, (error) => {
      console.error("Firestore Error:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [isReady, fbUser, user]);

  const watchAd = async () => {
    if (!fbUser) return;
    const userDocRef = doc(db, 'users', fbUser.uid);
    await updateDoc(userDocRef, {
      balance: increment(0.05),
      adsWatched: increment(1)
    });
  };

  const completeTask = async (taskId: string, reward: number) => {
    if (!fbUser || !data) return;
    if (data.tasks.find(t => t.id === taskId)?.completed) return;

    const userDocRef = doc(db, 'users', fbUser.uid);
    const updatedTasks = data.tasks.map(t => 
      t.id === taskId ? { ...t, completed: true } : t
    );

    await updateDoc(userDocRef, {
      balance: increment(reward),
      tasks: updatedTasks
    });
  };

  return { data, loading, watchAd, completeTask };
};
