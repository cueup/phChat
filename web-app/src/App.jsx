import React, { useState, useEffect } from 'react';
import {
  MessageCircle,
  X,
  Send,
  Settings,
  Search,
  ChevronLeft,
  MoreHorizontal,
  Check,
  Info,
  ArrowRight,
  Loader2,
  PlusCircle,
  Smile,
  LogOut,
  Bell
} from 'lucide-react';
import { supabase } from './lib/supabase';

// --- Theme Constants ---
const THEME = {
  colors: {
    primary: '#f9f506',
    bgLight: '#f8f8f5',
    bgDark: '#23220f',
    surfaceLight: '#ffffff',
    surfaceDark: '#2c2b14',
    phOrange: '#DA552F'
  }
};

// --- Mock Data (Keep for now until Supabase is fully hooked up) ---
const MOCK_USER = {
  displayName: "Alex Designer",
  username: "alex_design",
  avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-1.2.1&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80",
  id: "ph_12345"
};

const MOCK_CHATS = [
  {
    id: 1,
    user: { name: "Ryan Hoover", avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?ixlib=rb-1.2.1&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80", title: "Product Hunt" },
    lastMessage: "Hey, saw your launch on PH today! Looks awesome 🚀",
    time: "2m",
    unread: true,
    tag: "Product Hunt"
  },
  // ... other mocks
];

const MOCK_MESSAGES = [
  { id: 1, text: "Hey! I saw your launch today. Congrats on #1! 🚀", sender: "them", time: "10:42 AM" },
  { id: 2, text: "Thanks! It was a wild ride. Are you launching soon?", sender: "me", time: "10:45 AM", read: true },
  { id: 3, text: "Yes, next Tuesday. Would love your feedback. I'll send over the preview link shortly!", sender: "them", time: "10:48 AM" }
];

// --- Components ---

// 1. Auth View (Magic Link)
const AuthView = ({ onLogin }) => {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('idle'); // idle, sending, sent

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus('sending');

    const { error } = await supabase.auth.signInWithOtp({ email });

    if (error) {
      console.error('Error logging in:', error);
      setStatus('idle');
      alert(error.message);
    } else {
      setStatus('sent');
    }
  };

  return (
    <div className="flex flex-col h-full items-center justify-center p-8 bg-[#f8f8f5] dark:bg-[#23220f] text-center font-sans">
      <div className="w-16 h-16 rounded-2xl bg-[#f9f506] flex items-center justify-center mb-6 shadow-[0_8px_30px_rgba(249,245,6,0.4)] -rotate-3">
        <MessageCircle size={32} className="text-black" />
      </div>
      <h1 className="text-2xl font-bold mb-2 text-stone-900 dark:text-white">phChat</h1>
      <p className="text-stone-500 mb-8 max-w-[240px]">Quickly chat to any hunter on Product Hunt.</p>

      {status === 'sent' ? (
        <div className="w-full space-y-4 animate-in fade-in zoom-in duration-300">
          <div className="p-4 bg-green-100 dark:bg-green-900/20 text-green-700 dark:text-green-400 rounded-xl text-sm font-medium">
            Magic link sent to <strong>{email}</strong>
          </div>
          <p className="text-xs text-stone-400">Check your email to log in.</p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="w-full max-w-xs space-y-4">
          <input
            type="email"
            placeholder="name@company.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border-none bg-white dark:bg-stone-800 shadow-sm focus:ring-2 focus:ring-[#f9f506] dark:text-white"
            required
          />
          <button type="submit" disabled={status === 'sending'} className="w-full py-3 bg-[#f9f506] hover:bg-[#e6e205] text-black font-bold rounded-xl shadow-lg transition-transform active:scale-95 disabled:opacity-50">
            {status === 'sending' ? <Loader2 className="animate-spin mx-auto" /> : "Send Magic Link"}
          </button>
        </form>
      )}
    </div>
  );
};

// 2. Inbox View
const InboxView = ({ onOpenChat, onSearch, onSettings }) => {
  return (
    <div className="h-full flex flex-col bg-[#f8f8f5] dark:bg-[#23220f] font-sans">
      {/* Header */}
      <header className="shrink-0 flex items-center px-5 py-4 justify-between bg-[#f8f8f5] dark:bg-[#23220f] sticky top-0 z-30">
        <div className="flex items-center gap-3">
          <div className="relative group cursor-pointer">
            <img src={MOCK_USER.avatar} className="rounded-full w-11 h-11 border-2 border-white dark:border-stone-800 shadow-sm transition-transform group-hover:scale-105" alt="Profile" />
            <div className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-green-500 rounded-full border-2 border-white dark:border-[#23220f]"></div>
          </div>
          <div>
            <p className="text-xs text-stone-500 dark:text-stone-400 font-medium">Welcome back,</p>
            <h2 className="text-lg font-bold leading-none tracking-tight text-stone-900 dark:text-white">{MOCK_USER.displayName}</h2>
          </div>
        </div>
        <button onClick={onSettings} className="flex items-center justify-center rounded-full w-11 h-11 text-stone-600 dark:text-stone-300 hover:bg-white dark:hover:bg-white/10 transition-colors shadow-sm hover:shadow active:scale-95 bg-white/50 dark:bg-black/20">
          <Settings size={20} />
        </button>
      </header>

      {/* Search Bar */}
      <div className="px-5 pb-4 sticky top-0 bg-[#f8f8f5] dark:bg-[#23220f] z-20 pt-1">
        <div onClick={onSearch} className="group flex w-full items-center h-12 rounded-xl bg-white dark:bg-white/5 border border-transparent focus-within:border-[#f9f506] focus-within:ring-4 focus-within:ring-[#f9f506]/20 shadow-sm transition-all overflow-hidden cursor-text">
          <div className="flex items-center justify-center pl-4 text-stone-400 group-focus-within:text-[#DA552F] transition-colors">
            <Search size={20} />
          </div>
          <span className="w-full bg-transparent border-none text-base text-stone-400 h-full px-3 font-medium flex items-center">
            Search makers...
          </span>
        </div>
      </div>

      {/* Recent Chats */}
      <div className="px-6 pt-2 pb-2 flex justify-between items-end">
        <h3 className="text-xl font-bold tracking-tight text-stone-900 dark:text-white">Recent Chats</h3>
        <button className="text-xs font-bold text-[#DA552F] uppercase tracking-wider hover:text-orange-600 transition-colors py-1">Mark all read</button>
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto px-3 space-y-2 pb-24 no-scrollbar">
        {MOCK_CHATS.map((chat) => (
          <div key={chat.id} className="relative group">
            <div role="button" tabIndex={0} onClick={() => onOpenChat(chat)} className="flex items-center gap-4 p-3 rounded-[1.5rem] bg-white dark:bg-white/5 hover:bg-white dark:hover:bg-white/10 shadow-sm hover:shadow-md transition-all text-left w-full relative z-10 border border-transparent hover:border-[#f9f506]/30 cursor-pointer">
              {chat.unread && <div className="absolute left-2 top-1/2 -translate-y-1/2 w-1 h-10 bg-[#f9f506] rounded-full shadow-[0_0_10px_rgba(249,245,6,0.6)]"></div>}
              <div className="relative shrink-0 ml-2">
                <img src={chat.user.avatar} className="rounded-full w-14 h-14 object-cover shadow-sm" alt={chat.user.name} />
              </div>
              <div className="flex-1 min-w-0 py-0.5">
                <div className="flex justify-between items-baseline mb-0.5">
                  <p className="text-base font-bold text-stone-900 dark:text-stone-100 truncate">{chat.user.name}</p>
                  <span className={`text-xs font-bold ${chat.unread ? 'text-[#DA552F]' : 'text-stone-400'}`}>{chat.time}</span>
                </div>
                <div className="flex items-center gap-1.5 mb-1">
                  <span className="bg-[#DA552F]/10 text-[#DA552F] text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wide border border-[#DA552F]/20">{chat.tag}</span>
                </div>
                <p className={`text-sm line-clamp-1 font-medium ${chat.unread ? 'text-stone-900 dark:text-stone-200' : 'text-stone-500 dark:text-stone-500'}`}>{chat.lastMessage}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* FAB */}
      <div className="absolute bottom-6 w-full px-6 flex justify-end pointer-events-none z-30">
        <button onClick={onSearch} className="pointer-events-auto flex items-center gap-2.5 bg-[#f9f506] text-black pl-5 pr-6 py-4 rounded-full shadow-[0_8px_30px_rgba(249,245,6,0.3)] hover:bg-[#e6e205] hover:shadow-[0_12px_40px_rgba(249,245,6,0.4)] hover:-translate-y-1 transition-all active:scale-95 group border-2 border-transparent hover:border-black/5">
          <MessageCircle size={24} className="group-hover:rotate-12 transition-transform" />
          <span className="font-bold text-lg tracking-tight">Compose</span>
        </button>
      </div>
      <div className="fixed bottom-0 left-0 w-full h-16 bg-gradient-to-t from-[#f8f8f5] dark:from-[#23220f] to-transparent pointer-events-none z-20"></div>
    </div>
  );
};

// 3. Chat View
const ChatView = ({ chat, onBack }) => {
  return (
    <div className="h-full flex flex-col bg-[#f8f8f5] dark:bg-[#23220f] font-sans">
      {/* Header */}
      <header className="flex-none flex items-center justify-between px-4 py-3 bg-[#f8f8f5]/90 dark:bg-[#23220f]/90 backdrop-blur-md sticky top-0 z-20 border-b border-stone-200/50 dark:border-stone-800">
        <button onClick={onBack} className="flex size-10 items-center justify-center rounded-full hover:bg-black/5 dark:hover:bg-white/5 transition-colors text-stone-900 dark:text-white">
          <ChevronLeft size={28} />
        </button>
        <div className="flex flex-col items-center flex-1 mx-2">
          <div className="flex items-center gap-2">
            <h2 className="text-base font-bold leading-tight tracking-tight text-stone-900 dark:text-white">{chat.user.name}</h2>
            <span className="px-1.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-orange-500/10 text-orange-600 dark:text-orange-400 border border-orange-200 dark:border-orange-900">Maker</span>
          </div>
          <div className="flex items-center gap-1 mt-0.5">
            <span className="w-2 h-2 rounded-full bg-green-500"></span>
            <span className="text-xs text-stone-500 dark:text-stone-400 font-medium">@username</span>
          </div>
        </div>
        <button className="flex size-10 items-center justify-center rounded-full hover:bg-black/5 dark:hover:bg-white/5 transition-colors text-stone-900 dark:text-white">
          <Info size={24} />
        </button>
      </header>

      {/* Messages */}
      <main className="flex-1 overflow-y-auto px-4 py-6 space-y-6 scroll-smooth">
        <div className="flex justify-center">
          <span className="text-[11px] font-medium text-stone-400 dark:text-stone-500 uppercase tracking-widest bg-stone-100 dark:bg-white/5 px-3 py-1 rounded-full">Today</span>
        </div>
        {MOCK_MESSAGES.map((msg) => (
          <div key={msg.id} className={`flex items-end gap-3 group ${msg.sender === 'me' ? 'justify-end' : ''}`}>
            {msg.sender === 'them' && (
              <img src={chat.user.avatar} className="rounded-full w-8 h-8 shadow-sm border border-stone-100 dark:border-stone-700" alt="Avatar" />
            )}
            <div className={`flex flex-col gap-1 ${msg.sender === 'me' ? 'items-end' : 'items-start'} max-w-[80%]`}>
              <div className={`p-3.5 px-5 rounded-2xl shadow-sm ${msg.sender === 'me'
                ? 'bg-[#f9f506] text-black rounded-br-none shadow-[#f9f506]/20'
                : 'bg-white dark:bg-[#2c2b14] text-stone-800 dark:text-stone-100 rounded-bl-none border border-stone-100 dark:border-transparent'
                }`}>
                <p className="text-[15px] font-normal leading-relaxed">{msg.text}</p>
              </div>
              <span className={`text-[11px] text-stone-400 dark:text-stone-500 ${msg.sender === 'them' ? 'pl-1' : 'pr-1 flex items-center gap-1'}`}>
                {msg.time}
                {msg.sender === 'me' && msg.read && <Check size={14} className="text-[#f9f506]" />}
              </span>
            </div>
            {msg.sender === 'me' && (
              <img src={MOCK_USER.avatar} className="rounded-full w-8 h-8 shadow-sm border border-stone-100 dark:border-stone-700" alt="Me" />
            )}
          </div>
        ))}
      </main>

      {/* Input */}
      <footer className="flex-none p-3 pb-5 bg-[#f8f8f5] dark:bg-[#23220f] border-t border-stone-100 dark:border-stone-800">
        <div className="flex items-end gap-2">
          <button className="flex shrink-0 size-10 items-center justify-center rounded-full text-stone-400 hover:bg-stone-100 dark:hover:bg-white/5 transition-colors">
            <PlusCircle size={26} />
          </button>
          <div className="flex-1 relative">
            <textarea className="w-full py-2.5 pl-4 pr-10 bg-white dark:bg-[#2c2b14] border-stone-200 dark:border-stone-700 text-stone-900 dark:text-white placeholder:text-stone-400 rounded-[24px] focus:ring-2 focus:ring-[#f9f506] focus:border-[#f9f506] resize-none overflow-hidden max-h-32 text-[15px] leading-6" placeholder="Type a message..." rows="1"></textarea>
            <button className="absolute right-2 bottom-1.5 p-1 text-stone-400 hover:text-stone-600 dark:hover:text-stone-300 transition-colors rounded-full">
              <Smile size={20} />
            </button>
          </div>
          <button className="flex shrink-0 size-10 items-center justify-center rounded-full bg-[#f9f506] text-black shadow-md shadow-[#f9f506]/20 hover:scale-105 active:scale-95 transition-transform">
            <Send size={20} className="ml-0.5" />
          </button>
        </div>
      </footer>
    </div>
  );
};

// 4. Search View
const SearchView = ({ onBack, onChat }) => {
  return (
    <div className="h-full flex flex-col bg-[#f8f8f5] dark:bg-[#23220f] font-sans">
      <header className="sticky top-0 z-20 flex items-center justify-between px-4 pt-6 pb-2 bg-[#f8f8f5]/95 dark:bg-[#23220f]/95 backdrop-blur-md border-b border-stone-200/50 dark:border-stone-800/50">
        <button onClick={onBack} className="flex size-10 items-center justify-center rounded-full hover:bg-stone-200 dark:hover:bg-stone-800 transition-colors text-stone-900 dark:text-white">
          <X size={24} />
        </button>
        <h2 className="text-stone-900 dark:text-white text-lg font-bold leading-tight tracking-tight flex-1 text-center">New Message</h2>
        <div className="w-10"></div>
      </header>

      <div className="px-4 py-4 z-10 bg-[#f8f8f5] dark:bg-[#23220f]">
        <div className="relative group">
          <div className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none">
            <Search size={20} className="text-stone-400 group-focus-within:text-[#f9f506] transition-colors" />
          </div>
          <input autoFocus className="block w-full p-4 pl-12 text-base text-stone-900 dark:text-white bg-white dark:bg-[#2c2b14] border-0 rounded-full shadow-sm ring-1 ring-inset ring-stone-200 dark:ring-stone-800 placeholder:text-stone-400 focus:ring-2 focus:ring-[#f9f506] focus:outline-none transition-all" placeholder="Search by name or @username" type="text" />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto pb-8">
        <div className="px-4 pt-2 pb-2">
          <h3 className="text-stone-900 dark:text-white text-sm font-bold uppercase tracking-wider opacity-60 px-2 mb-2">Suggested</h3>
        </div>
        <div className="space-y-1 px-2">
          {MOCK_CHATS.map((c) => (
            <div role="button" tabIndex={0} key={c.id} onClick={() => onChat(c)} className="w-full group flex items-center gap-4 p-3 rounded-2xl hover:bg-white dark:hover:bg-[#2c2b14] hover:shadow-md transition-all duration-200 text-left border border-transparent hover:border-stone-100 dark:hover:border-stone-800 cursor-pointer">
              <img src={c.user.avatar} className="h-12 w-12 rounded-full bg-stone-200 object-cover" alt="User" />
              <div className="flex flex-col flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <p className="text-stone-900 dark:text-white text-base font-bold truncate">{c.user.name}</p>
                </div>
                <p className="text-stone-500 dark:text-stone-400 text-sm truncate">{c.user.title}</p>
              </div>
              <ArrowRight size={18} className="text-stone-900 dark:text-[#f9f506] opacity-0 group-hover:opacity-100 transition-all -translate-x-2 group-hover:translate-x-0" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// 5. Settings View
const SettingsView = ({ onBack, onLogout }) => {
  return (
    <div className="h-full flex flex-col bg-[#f8f8f5] dark:bg-[#23220f] font-sans">
      <header className="sticky top-0 z-50 flex items-center justify-between p-4 bg-[#f8f8f5]/90 dark:bg-[#23220f]/90 backdrop-blur-md">
        <button onClick={onBack} className="p-2 rounded-full hover:bg-stone-200 dark:hover:bg-stone-800 transition-colors">
          <ChevronLeft size={24} className="text-stone-900 dark:text-white" />
        </button>
        <h2 className="text-xl font-bold text-stone-900 dark:text-white flex-1 text-center">Settings</h2>
        <button className="p-2 rounded-full hover:bg-stone-200 dark:hover:bg-stone-800 transition-colors text-stone-400 dark:text-stone-500">
          <MoreHorizontal size={24} />
        </button>
      </header>

      <section className="flex flex-col items-center px-6 pt-4 pb-8">
        <div className="relative group cursor-pointer">
          <div className="absolute -inset-1 rounded-full bg-gradient-to-br from-[#f9f506] to-transparent opacity-70 blur-sm"></div>
          <img src={MOCK_USER.avatar} className="relative h-28 w-28 rounded-full border-4 border-[#f8f8f5] dark:border-[#23220f] object-cover" alt="Profile" />
          <div className="absolute bottom-1 right-1 h-6 w-6 rounded-full bg-emerald-500 border-[3px] border-[#f8f8f5] dark:border-[#23220f] flex items-center justify-center">
            <Check size={12} className="text-white font-bold" strokeWidth={4} />
          </div>
        </div>
        <div className="flex flex-col items-center mt-4 gap-1">
          <h1 className="text-2xl font-bold tracking-tight text-stone-900 dark:text-white">{MOCK_USER.displayName}</h1>
          <p className="text-stone-500 dark:text-stone-400 text-sm font-medium">@{MOCK_USER.username}</p>
          <div className="mt-2 px-3 py-1 rounded-full bg-[#f9f506]/20 text-stone-800 dark:text-[#f9f506] text-xs font-bold tracking-wider uppercase flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-pulse"></span>
            Connected to PH
          </div>
        </div>
      </section>

      <div className="px-6 pb-2 pt-2">
        <h3 className="text-xs font-bold tracking-widest text-stone-500 dark:text-stone-400 uppercase mb-2">Preferences</h3>
      </div>

      <div className="mx-4 flex flex-col gap-px bg-stone-200 dark:bg-stone-800 rounded-xl overflow-hidden border border-stone-200 dark:border-stone-800/50">
        <div className="flex items-center gap-4 bg-white dark:bg-[#2c2b14] px-4 py-4 justify-between">
          <div className="flex items-center gap-4 flex-1">
            <div className="flex items-center justify-center rounded-lg bg-stone-100 dark:bg-stone-800 shrink-0 size-10 text-stone-900 dark:text-stone-100">
              <MessageCircle size={20} />
            </div>
            <div className="flex flex-col">
              <p className="text-base font-semibold leading-tight text-stone-900 dark:text-white">Allow Direct Messages</p>
              <p className="text-xs text-stone-500 dark:text-stone-400">Receive DMs from non-contacts</p>
            </div>
          </div>
          <div className="shrink-0">
            <div className="w-12 h-7 bg-[#f9f506] rounded-full relative cursor-pointer"><div className="absolute right-1 top-1 w-5 h-5 bg-white rounded-full shadow-sm"></div></div>
          </div>
        </div>

        <div className="flex items-center gap-4 bg-white dark:bg-[#2c2b14] px-4 py-4 justify-between">
          <div className="flex items-center gap-4 flex-1">
            <div className="flex items-center justify-center rounded-lg bg-stone-100 dark:bg-stone-800 shrink-0 size-10 text-stone-900 dark:text-stone-100">
              <Bell size={20} />
            </div>
            <div className="flex flex-col">
              <p className="text-base font-semibold leading-tight text-stone-900 dark:text-white">Desktop Notifications</p>
            </div>
          </div>
          <div className="shrink-0">
            <div className="w-12 h-7 bg-[#f9f506] rounded-full relative cursor-pointer"><div className="absolute right-1 top-1 w-5 h-5 bg-white rounded-full shadow-sm"></div></div>
          </div>
        </div>
      </div>

      <div className="mt-8 px-4 flex flex-col gap-4 mb-8">
        <button onClick={onLogout} className="w-full py-4 rounded-xl bg-red-50 dark:bg-red-900/10 text-red-600 dark:text-red-400 font-bold text-base flex items-center justify-center gap-2 hover:bg-red-100 dark:hover:bg-red-900/20 transition-colors">
          <LogOut size={20} /> Log Out
        </button>
      </div>
    </div>
  );
};

// --- Main App Logic ---

export default function App() {
  // State
  const [view, setView] = useState('auth'); // auth, inbox, chat, search, settings
  const [activeChat, setActiveChat] = useState(null);
  const [isDark, setIsDark] = useState(false);
  const [scrapedUser, setScrapedUser] = useState(null);

  // Listen for messages from the extension
  useEffect(() => {
    const handleMessage = (event) => {
      // In production, verify origin
      // if (event.origin !== "https://producthunt.com") return;

      if (event.data.type === 'PH_PROFILE_LOADED') {
        console.log('Profile loaded:', event.data.user);
        setScrapedUser(event.data.user);
        // Potentially auto-open chat if we are already logged in
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  // Check auth state on load
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        setView('inbox');
        // Notify extension
        // chrome.runtime.sendMessage(...) - wait, we can't do this directly from iframe usually unless we use postMessage to parent content script
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session) {
        setView('inbox');
      } else {
        setView('auth');
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  // Navigation Handlers
  const handleLogin = () => {
    // Auth is handled by Supabase magic link, but for now we can simulate
    setView('inbox');
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setView('auth');
  };

  const handleOpenChat = (chat) => { setActiveChat(chat); setView('chat'); };
  const handleBack = () => setView('inbox');

  // Close sidebar (send message to parent)
  const closeSidebar = () => {
    window.parent.postMessage({ type: 'CLOSE_SIDEBAR' }, '*');
  };

  // Render current view
  const renderView = () => {
    switch (view) {
      case 'auth': return <AuthView onLogin={handleLogin} />;
      case 'inbox': return <InboxView onOpenChat={handleOpenChat} onSearch={() => setView('search')} onSettings={() => setView('settings')} />;
      case 'chat':
        return activeChat ? (
          <ChatView chat={activeChat} onBack={handleBack} />
        ) : (
          <InboxView
            onOpenChat={handleOpenChat}
            onSearch={() => setView('search')}
            onSettings={() => setView('settings')}
          />
        );

      case 'search': return <SearchView onBack={handleBack} onChat={(c) => { setActiveChat(c); setView('chat'); }} />;
      case 'settings': return <SettingsView onBack={handleBack} onLogout={handleLogout} />;
      default: return <InboxView />;
    }
  };

  return (
    <div className={`w-full h-screen overflow-hidden flex flex-col ${isDark ? 'dark' : ''} bg-[#f8f8f5] dark:bg-[#23220f] font-sans`}>
      {/* Close Button (In-App) */}
      <div className="absolute top-4 right-4 z-50">
        <button onClick={closeSidebar} className="p-2 bg-white/50 dark:bg-black/20 rounded-full hover:bg-white dark:hover:bg-black/40 transition-colors">
          <X size={20} className="text-stone-500" />
        </button>
      </div>

      {renderView()}
    </div>
  );
}
