
import React, { useState, useEffect, useRef } from 'react';
import { User } from '../types';
import { Bot, Send, User as UserIcon, MapPin, Sparkles, ChevronRight } from 'lucide-react';

interface Props {
  onLogin: (user: User) => void;
}

interface Message {
  role: 'ai' | 'user';
  text: string;
}

const Login: React.FC<Props> = ({ onLogin }) => {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'ai', text: 'আসসালামু আলাইকুম! বাহারাত ফুড প্রোডাক্ট (কুলাউড়া) ডিজিটাল ডায়েরিতে আপনাকে স্বাগতম। আজ কার সাথে কথা বলছি? আপনার শুভ নামটি কি বলবেন?' }
  ]);
  const [input, setInput] = useState('');
  const [step, setStep] = useState<'name' | 'confirm' | 'final'>('name');
  const [userName, setUserName] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = () => {
    if (!input.trim()) return;

    const userText = input.trim();
    setMessages(prev => [...prev, { role: 'user', text: userText }]);
    setInput('');

    if (step === 'name') {
      setUserName(userText);
      setStep('confirm');
      setTimeout(() => {
        setMessages(prev => [...prev, { 
          role: 'ai', 
          text: `চমৎকার, ${userText}! আপনি কি আজ বাহারাত ফুড প্রোডাক্টের যাবতীয় লেনদেন এবং স্টক তদারকি করবেন? (হ্যাঁ/না)` 
        }]);
      }, 800);
    } else if (step === 'confirm') {
      setStep('final');
      setTimeout(() => {
        setMessages(prev => [...prev, { 
          role: 'ai', 
          text: `ঠিক আছে। আমি আপনার নামে সেশন প্রস্তুত করছি। শুভ হোক আপনার আজকের ব্যবসা!` 
        }]);
        
        setTimeout(() => {
          const newUser: User = {
            id: `u-${Date.now()}`,
            name: userName,
            avatarColor: 'bg-amber-600'
          };
          onLogin(newUser);
        }, 1500);
      }, 800);
    }
  };

  return (
    <div className="min-h-screen bg-[#4a2c1d] flex flex-col items-center justify-center p-4 font-['Hind_Siliguri']">
      {/* Decorative Circles */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none opacity-20">
        <div className="absolute top-[-10%] left-[-5%] w-96 h-96 bg-amber-500 rounded-full blur-[100px]"></div>
        <div className="absolute bottom-[-5%] right-[-5%] w-96 h-96 bg-amber-700 rounded-full blur-[100px]"></div>
      </div>

      <div className="w-full max-w-xl bg-white/10 backdrop-blur-2xl border border-white/20 rounded-[48px] overflow-hidden shadow-2xl flex flex-col h-[600px] relative z-10">
        {/* Header */}
        <div className="bg-white/5 p-8 border-b border-white/10 text-center">
          <h1 className="text-3xl font-black text-white mb-1">বাহারাত ফুড প্রোডাক্ট</h1>
          <div className="flex items-center justify-center gap-2 text-amber-400 font-bold text-xs uppercase tracking-widest">
            <MapPin className="w-4 h-4" /> কুলাউড়া, মৌলভীবাজার
          </div>
        </div>

        {/* Chat Area */}
        <div ref={scrollRef} className="flex-1 p-6 overflow-y-auto space-y-6 custom-scrollbar">
          {messages.map((msg, idx) => (
            <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-in fade-in slide-in-from-bottom-2`}>
              <div className={`max-w-[85%] flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                <div className={`w-10 h-10 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-lg ${msg.role === 'user' ? 'bg-amber-600' : 'bg-white'}`}>
                  {msg.role === 'user' ? <UserIcon className="w-5 h-5 text-white" /> : <Bot className="w-6 h-6 text-amber-900" />}
                </div>
                <div className={`p-5 rounded-[28px] font-bold leading-relaxed ${
                  msg.role === 'user' 
                  ? 'bg-amber-600 text-white rounded-tr-none' 
                  : 'bg-white text-gray-800 rounded-tl-none shadow-xl'
                }`}>
                  {msg.text}
                </div>
              </div>
            </div>
          ))}
          {step === 'final' && (
            <div className="flex justify-center">
              <div className="bg-white/20 px-6 py-2 rounded-full text-amber-200 text-xs font-black animate-pulse uppercase tracking-[0.2em]">
                সিস্টেম লোড হচ্ছে...
              </div>
            </div>
          )}
        </div>

        {/* Input Area */}
        <div className="p-6 bg-black/20 border-t border-white/10">
          <div className="flex gap-3 bg-white/10 p-2 rounded-3xl border border-white/10 focus-within:border-amber-500 transition-all">
            <input 
              type="text" 
              placeholder="এখানে লিখুন..." 
              className="flex-1 px-6 py-4 bg-transparent outline-none font-bold text-white placeholder:text-white/30"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSend()}
              disabled={step === 'final'}
            />
            <button 
              onClick={handleSend}
              disabled={!input.trim() || step === 'final'}
              className="bg-amber-500 text-white p-4 rounded-2xl hover:bg-amber-400 disabled:opacity-30 transition-all shadow-lg active:scale-95"
            >
              <Send className="w-6 h-6" />
            </button>
          </div>
        </div>
      </div>
      
      <p className="mt-8 text-white/40 font-black text-[10px] uppercase tracking-[0.3em]">
        BAHARAT FOOD PRODUCT • KULAURA BRANCH
      </p>
    </div>
  );
};

export default Login;
