
import React, { useState, useRef, useEffect } from 'react';
import { Product, Sale, Transaction, User } from '../types';
import { getAIAdvice } from '../services/geminiService';
import { Send, Bot, User as UserIcon, Loader2, Sparkles, WifiOff } from 'lucide-react';

interface Props {
  products: Product[];
  sales: Sale[];
  transactions: Transaction[];
  currentUser: User;
}

const AIAdvisor: React.FC<Props> = ({ products, sales, transactions, currentUser }) => {
  const [messages, setMessages] = useState<{ role: 'ai' | 'user'; text: string }[]>([
    { role: 'ai', text: `আসসালামু আলাইকুম ${currentUser.name}! আমি আপনার ব্যবসায়িক এআই সহকারী। আপনার কোনো নির্দিষ্ট বিষয়ে কি পরামর্শ লাগবে?` }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleStatus = () => setIsOnline(navigator.onLine);
    window.addEventListener('online', handleStatus);
    window.addEventListener('offline', handleStatus);
    return () => {
      window.removeEventListener('online', handleStatus);
      window.removeEventListener('offline', handleStatus);
    };
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;
    if (!isOnline) {
      setMessages(prev => [...prev, 
        { role: 'user', text: input },
        { role: 'ai', text: "দুঃখিত, আমি এই মুহূর্তে অফলাইনে আছি। এআই পরামর্শের জন্য আপনার ইন্টারনেট সংযোগ প্রয়োজন। আপনার অন্যান্য সব হিসাব কিন্তু অফলাইনেই নিরাপদ আছে!" }
      ]);
      setInput('');
      return;
    }

    const userMsg = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setIsLoading(true);

    const advice = await getAIAdvice(products, sales, transactions, userMsg, currentUser);
    
    setMessages(prev => [...prev, { role: 'ai', text: advice }]);
    setIsLoading(false);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] max-w-4xl mx-auto bg-white rounded-[40px] shadow-sm border border-gray-100 overflow-hidden font-['Hind_Siliguri']">
      <div className="bg-[#4a2c1d] p-6 text-white flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="bg-amber-500 p-3 rounded-2xl shadow-lg">
            <Sparkles className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="font-black text-xl">বিজনেস এআই গুরু</h2>
            <p className="text-xs text-amber-200 font-bold opacity-70">আইডি: {currentUser.id} • {isOnline ? 'অনলাইন' : 'অফলাইন'}</p>
          </div>
        </div>
        {!isOnline && (
          <div className="flex items-center gap-2 bg-red-500/20 px-3 py-1 rounded-full border border-red-500/30">
            <WifiOff className="w-4 h-4 text-red-400" />
            <span className="text-[10px] font-black uppercase text-red-200">ইন্টারনেট নেই</span>
          </div>
        )}
      </div>

      <div ref={scrollRef} className="flex-1 p-6 space-y-6 overflow-y-auto bg-gray-50/50 custom-scrollbar">
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-in fade-in slide-in-from-bottom-2`}>
            <div className={`max-w-[85%] p-5 rounded-[32px] flex gap-4 ${
              msg.role === 'user' 
              ? 'bg-amber-600 text-white rounded-tr-none shadow-md' 
              : 'bg-white text-gray-800 shadow-sm border border-gray-100 rounded-tl-none'
            }`}>
              <div className={`flex-shrink-0 w-10 h-10 rounded-2xl flex items-center justify-center ${
                msg.role === 'user' ? 'bg-white/20' : 'bg-amber-50'
              }`}>
                {msg.role === 'user' ? <UserIcon className="w-5 h-5 text-white" /> : <Bot className="w-6 h-6 text-amber-700" />}
              </div>
              <p className="leading-relaxed whitespace-pre-wrap font-medium">{msg.text}</p>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-white p-5 rounded-[32px] shadow-sm border border-gray-100 flex items-center gap-3">
              <Loader2 className="w-5 h-5 animate-spin text-amber-700" />
              <span className="text-sm font-black text-gray-400">এআই ডাটা বিশ্লেষণ করছে...</span>
            </div>
          </div>
        )}
      </div>

      <div className="p-6 border-t border-gray-100 bg-white">
        <div className={`flex gap-3 p-2 rounded-[28px] border transition-all ${isOnline ? 'bg-gray-50 border-gray-100 focus-within:border-amber-500' : 'bg-gray-100 border-gray-200 cursor-not-allowed'}`}>
          <input 
            type="text" 
            placeholder={isOnline ? `${currentUser.name}, আপনার প্রশ্নটি এখানে লিখুন...` : "অফলাইনে এআই কাজ করবে না"} 
            className="flex-1 px-6 py-4 bg-transparent outline-none font-bold text-gray-700 disabled:text-gray-400"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSend()}
            disabled={isLoading || (!isOnline && input === "")}
          />
          <button 
            onClick={handleSend}
            disabled={isLoading || (!isOnline && input === "")}
            className={`p-5 rounded-3xl transition-all shadow-lg active:scale-95 ${isOnline ? 'bg-[#4a2c1d] text-white hover:bg-black' : 'bg-gray-300 text-gray-500'}`}
          >
            <Send className="w-6 h-6" />
          </button>
        </div>
        {!isOnline && (
          <p className="text-[10px] text-amber-700 font-bold mt-3 text-center uppercase tracking-widest">
            অফলাইনে থাকাকালীন শুধুমাত্র স্টক ও বিক্রয় এন্ট্রি কাজ করবে
          </p>
        )}
      </div>
    </div>
  );
};

export default AIAdvisor;
