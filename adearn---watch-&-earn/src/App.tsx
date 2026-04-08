import React, { useState } from 'react';
import { TelegramProvider, useTelegram } from './lib/TelegramProvider';
import { useUserData } from './lib/useUserData';
import { 
  Home as HomeIcon, 
  ListTodo, 
  Users, 
  Wallet, 
  Play, 
  CheckCircle2, 
  ChevronRight,
  TrendingUp,
  Gift,
  Bell
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Toaster, toast } from 'sonner';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';

type Screen = 'home' | 'tasks' | 'referrals' | 'withdraw';

function MainApp() {
  const { user, isReady } = useTelegram();
  const { data, loading, watchAd, completeTask } = useUserData();
  const [activeScreen, setActiveScreen] = useState<Screen>('home');
  const [isWatchingAd, setIsWatchingAd] = useState(false);
  const [adProgress, setAdProgress] = useState(0);

  if (!isReady || loading || !data) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen gap-4">
        <div className="w-12 h-12 border-4 border-tg-link border-t-transparent rounded-full animate-spin" />
        <p className="text-tg-hint font-medium">Loading AdEarn...</p>
      </div>
    );
  }

  const [notificationsEnabled, setNotificationsEnabled] = useState(false);

  const liveEarnings = [
    { user: 'Alex', amount: 0.05, time: 'just now' },
    { user: 'Sarah', amount: 0.50, time: '2m ago' },
    { user: 'Mike', amount: 0.05, time: '5m ago' },
    { user: 'Elena', amount: 0.05, time: '8m ago' },
  ];

  const handleWatchAd = () => {
    setIsWatchingAd(true);
    setAdProgress(0);
    
    const duration = 5000; // 5 seconds ad
    const interval = 50;
    const step = (interval / duration) * 100;
    
    const timer = setInterval(() => {
      setAdProgress(prev => {
        if (prev >= 100) {
          clearInterval(timer);
          setIsWatchingAd(false);
          watchAd();
          toast.success('Reward claimed! +$0.05');
          return 100;
        }
        return prev + step;
      });
    }, interval);
  };

  const renderScreen = () => {
    switch (activeScreen) {
      case 'home':
        return (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6 pb-24"
          >
            {/* Header */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-tg-button flex items-center justify-center text-white font-bold">
                  {user?.first_name?.[0] || 'U'}
                </div>
                <div>
                  <h1 className="font-bold text-lg">Hi, {user?.first_name || 'User'}!</h1>
                  <p className="text-tg-hint text-sm">Ready to earn today?</p>
                </div>
              </div>
              <button className="p-2 rounded-full bg-tg-bg shadow-sm">
                <Bell className="w-5 h-5 text-tg-hint" />
              </button>
            </div>

            {/* Balance Card */}
            <Card className="tg-card bg-gradient-to-br from-tg-button to-[#1a6fb3] text-white border-none overflow-hidden relative">
              <div className="relative z-10">
                <p className="text-white/70 text-sm font-medium">Available Balance</p>
                <h2 className="text-4xl font-bold mt-1">${data.balance.toFixed(2)}</h2>
                <div className="flex gap-4 mt-6">
                  <div className="bg-white/10 rounded-lg p-2 flex-1">
                    <p className="text-white/60 text-[10px] uppercase tracking-wider">Ads Watched</p>
                    <p className="font-bold text-lg">{data.adsWatched}</p>
                  </div>
                  <div className="bg-white/10 rounded-lg p-2 flex-1">
                    <p className="text-white/60 text-[10px] uppercase tracking-wider">Referrals</p>
                    <p className="font-bold text-lg">{data.referrals}</p>
                  </div>
                </div>
              </div>
              <TrendingUp className="absolute -right-4 -bottom-4 w-32 h-32 text-white/5 rotate-12" />
            </Card>

            {/* Main Action */}
            <div className="space-y-4">
              <h3 className="font-bold text-sm uppercase text-tg-hint tracking-widest px-1">Main Task</h3>
              <button 
                onClick={handleWatchAd}
                disabled={isWatchingAd}
                className="tg-button h-32 flex-col gap-3 relative overflow-hidden group"
              >
                {isWatchingAd ? (
                  <div className="w-full px-8 space-y-4">
                    <p className="text-sm font-medium">Watching Ad...</p>
                    <Progress value={adProgress} className="h-2 bg-white/20" />
                  </div>
                ) : (
                  <>
                    <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center group-hover:scale-110 transition-transform">
                      <Play className="w-6 h-6 fill-current" />
                    </div>
                    <span className="text-lg font-bold">Watch Video Ad</span>
                    <Badge className="bg-white/20 text-white border-none">Earn $0.05</Badge>
                  </>
                )}
              </button>
            </div>

            {/* Daily Stats */}
            <div className="grid grid-cols-2 gap-4">
              <div className="tg-card flex flex-col items-center text-center gap-2">
                <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
                  <Gift className="w-5 h-5 text-green-600" />
                </div>
                <p className="text-xs text-tg-hint">Daily Bonus</p>
                <p className="font-bold">Claimed</p>
              </div>
              <div className="tg-card flex flex-col items-center text-center gap-2">
                <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center">
                  <TrendingUp className="w-5 h-5 text-orange-600" />
                </div>
                <p className="text-xs text-tg-hint">Rank</p>
                <p className="font-bold">#1,240</p>
              </div>
            </div>

            {/* Notifications Toggle */}
            <div className="tg-card flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center">
                  <Bell className="w-5 h-5 text-tg-link" />
                </div>
                <div>
                  <p className="font-bold text-sm">Push Notifications</p>
                  <p className="text-[10px] text-tg-hint">Get notified about new ads</p>
                </div>
              </div>
              <button 
                onClick={() => {
                  setNotificationsEnabled(!notificationsEnabled);
                  toast.success(notificationsEnabled ? 'Notifications disabled' : 'Notifications enabled! You will receive alerts via our bot.');
                }}
                className={`w-12 h-6 rounded-full transition-colors relative ${notificationsEnabled ? 'bg-tg-link' : 'bg-tg-hint/30'}`}
              >
                <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${notificationsEnabled ? 'left-7' : 'left-1'}`} />
              </button>
            </div>

            {/* Live Feed */}
            <div className="space-y-4">
              <h3 className="font-bold text-sm uppercase text-tg-hint tracking-widest px-1">Live Earnings</h3>
              <div className="tg-card space-y-4">
                {liveEarnings.map((earning, i) => (
                  <div key={i} className="flex items-center justify-between border-b border-black/5 last:border-0 pb-3 last:pb-0">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-tg-secondary-bg flex items-center justify-center text-[10px] font-bold">
                        {earning.user[0]}
                      </div>
                      <div>
                        <p className="text-xs font-bold">{earning.user}</p>
                        <p className="text-[10px] text-tg-hint">{earning.time}</p>
                      </div>
                    </div>
                    <Badge variant="secondary" className="bg-green-50 text-green-600 border-none">
                      +${earning.amount.toFixed(2)}
                    </Badge>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        );
      case 'tasks':
        return (
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-6 pb-24"
          >
            <h2 className="text-2xl font-bold">Earn More</h2>
            <div className="space-y-3">
              {data.tasks.map(task => (
                <button 
                  key={task.id}
                  onClick={() => !task.completed && completeTask(task.id, 0.5)}
                  className={`tg-card w-full flex items-center justify-between text-left transition-all ${task.completed ? 'opacity-60 grayscale' : 'active:scale-[0.98]'}`}
                >
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${task.completed ? 'bg-green-100' : 'bg-blue-50'}`}>
                      {task.completed ? <CheckCircle2 className="text-green-600" /> : <ListTodo className="text-blue-600" />}
                    </div>
                    <div>
                      <p className="font-bold">{task.id.replace(/_/g, ' ').toUpperCase()}</p>
                      <p className="text-xs text-tg-hint">Reward: $0.50</p>
                    </div>
                  </div>
                  {task.completed ? (
                    <Badge variant="secondary" className="bg-green-100 text-green-700">Done</Badge>
                  ) : (
                    <ChevronRight className="text-tg-hint w-5 h-5" />
                  )}
                </button>
              ))}
            </div>
          </motion.div>
        );
      case 'referrals':
        return (
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-6 pb-24"
          >
            <h2 className="text-2xl font-bold">Referrals</h2>
            <div className="tg-card text-center space-y-4 py-8">
              <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center mx-auto">
                <Users className="w-10 h-10 text-tg-button" />
              </div>
              <div className="space-y-1">
                <h3 className="text-xl font-bold">Invite Friends</h3>
                <p className="text-sm text-tg-hint px-8">Earn 10% of your friends' earnings for life!</p>
              </div>
              <div className="bg-tg-secondary-bg p-3 rounded-lg flex items-center justify-between gap-2 border border-black/5">
                <code className="text-xs font-mono truncate">t.me/adearn_bot?start={user?.id || '123'}</code>
                <button 
                  onClick={() => {
                    navigator.clipboard.writeText(`https://t.me/adearn_bot?start=${user?.id || '123'}`);
                    toast.success('Link copied!');
                  }}
                  className="text-tg-link text-xs font-bold whitespace-nowrap"
                >
                  Copy
                </button>
              </div>
            </div>
            
            <div className="tg-card">
              <h4 className="font-bold mb-4">Your Referral Stats</h4>
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center p-4 bg-tg-secondary-bg rounded-xl">
                  <p className="text-2xl font-bold">{data.referrals}</p>
                  <p className="text-[10px] text-tg-hint uppercase tracking-wider">Total Invited</p>
                </div>
                <div className="text-center p-4 bg-tg-secondary-bg rounded-xl">
                  <p className="text-2xl font-bold">${(data.referrals * 0.2).toFixed(2)}</p>
                  <p className="text-[10px] text-tg-hint uppercase tracking-wider">Earned</p>
                </div>
              </div>
            </div>
          </motion.div>
        );
      case 'withdraw':
        return (
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-6 pb-24"
          >
            <h2 className="text-2xl font-bold">Withdraw</h2>
            <Card className="tg-card space-y-6">
              <div className="text-center space-y-1">
                <p className="text-tg-hint text-sm">Minimum withdrawal: $10.00</p>
                <div className="flex items-center justify-center gap-2">
                  <Progress value={(data.balance / 10) * 100} className="w-32 h-2" />
                  <span className="text-xs font-bold">{Math.min(100, Math.floor((data.balance / 10) * 100))}%</span>
                </div>
              </div>

              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-tg-hint uppercase tracking-wider">Payment Method</label>
                  <select className="w-full p-3 rounded-xl bg-tg-secondary-bg border-none text-sm font-medium outline-none">
                    <option>USDT (BEP-20)</option>
                    <option>TON Wallet</option>
                    <option>PayPal</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-tg-hint uppercase tracking-wider">Wallet Address</label>
                  <input 
                    type="text" 
                    placeholder="Enter your address"
                    className="w-full p-3 rounded-xl bg-tg-secondary-bg border-none text-sm font-medium outline-none"
                  />
                </div>
                <button 
                  disabled={data.balance < 10}
                  className={`tg-button mt-4 ${data.balance < 10 ? 'opacity-50 cursor-not-allowed' : ''}`}
                  onClick={() => toast.error('Insufficient balance for withdrawal')}
                >
                  Request Payout
                </button>
              </div>
            </Card>

            <div className="tg-card">
              <h4 className="font-bold mb-4">Recent History</h4>
              <div className="text-center py-8 text-tg-hint text-sm">
                No withdrawal history yet.
              </div>
            </div>
          </motion.div>
        );
    }
  };

  return (
    <div className="max-w-md mx-auto min-h-screen flex flex-col p-4 relative">
      <AnimatePresence mode="wait">
        {renderScreen()}
      </AnimatePresence>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-tg-bg/80 backdrop-blur-md border-t border-black/5 px-6 py-3 flex justify-between items-center z-50 max-w-md mx-auto">
        <NavButton 
          active={activeScreen === 'home'} 
          onClick={() => setActiveScreen('home')} 
          icon={<HomeIcon />} 
          label="Home" 
        />
        <NavButton 
          active={activeScreen === 'tasks'} 
          onClick={() => setActiveScreen('tasks')} 
          icon={<ListTodo />} 
          label="Tasks" 
        />
        <NavButton 
          active={activeScreen === 'referrals'} 
          onClick={() => setActiveScreen('referrals')} 
          icon={<Users />} 
          label="Friends" 
        />
        <NavButton 
          active={activeScreen === 'withdraw'} 
          onClick={() => setActiveScreen('withdraw')} 
          icon={<Wallet />} 
          label="Wallet" 
        />
      </nav>
      <Toaster position="top-center" />
    </div>
  );
}

function NavButton({ active, onClick, icon, label }: { active: boolean, onClick: () => void, icon: React.ReactNode, label: string }) {
  return (
    <button 
      onClick={onClick}
      className={`flex flex-col items-center gap-1 transition-colors ${active ? 'text-tg-link' : 'text-tg-hint'}`}
    >
      <div className={`p-1 rounded-lg transition-colors ${active ? 'bg-tg-link/10' : ''}`}>
        {React.cloneElement(icon as React.ReactElement, { size: 20 })}
      </div>
      <span className="text-[10px] font-bold uppercase tracking-wider">{label}</span>
    </button>
  );
}

export default function App() {
  return (
    <TelegramProvider>
      <MainApp />
    </TelegramProvider>
  );
}
