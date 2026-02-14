
import React, { useState, useRef, useEffect } from 'react';
import { Product, Sale, Transaction, User } from '../types';
import { getAIAdvice } from '../services/geminiService';
// Fix: Corrected library name from 'lucide-center' to 'lucide-react'
import { Send, Bot, User as UserIcon, Loader2, Sparkles, WifiOff, Terminal, ShieldAlert } from 'lucide-react';

interface Props {
  products: Product[];
  sales: Sale[];
  transactions: Transaction[];
  currentUser: User;
}

const AIAdvisor: React.FC<Props> = ({ products, sales, transactions, currentUser }) => {
  const [messages, setMessages] = useState<{ role: 'ai' | 'user'; text: string }[]>([
    { role: 'ai', text: `অভিনন্দন ${currentUser.name}! বাহারাত ম্যানেজমেন্ট সিস্টেমের অ্যানালিটিক্স প্যানেলে আপনাকে স্বাগতম। আপনার ডাটাবেস বিশ্লেষণ করে আমি কোনো সুনির্দিষ্ট রিপোর্ট বা ব্যবসার উন্নতির জন্য পরামর্শ দিতে পারি। আপনি কি জানতে চান?` }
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
        { role: 'ai', text: "সিস্টেম বর্তমানে অফলাইনে আছে। অ্যাডভান্সড অ্যানালিটিক্স ব্যবহারের জন্য ক্লাউড কানেকশন প্রয়োজন।" }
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
    <div className="flex flex-col h-[calc(100vh-180px)] max-w-5xl mx-auto bg-white rounded-[40px] shadow-2xl shadow-slate-200 border border-slate-100 overflow-hidden font-['Hind_Siliguri'] border-t-8 border-t-amber-800">
      <div className="bg-[#2d1a11] p-6 text-white flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="bg-amber-600 p-3.5 rounded-2xl shadow-lg ring-4 ring-amber-600/20">
            <Terminal className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="font-black text-xl tracking-tight uppercase tracking-[0.05em]">সিস্টেম অ্যানালিটিক্স</h2>
            <div className="flex items-center gap-2">
               <div className={`w-2 h-2 rounded-full ${isOnline ? 'bg-green-500 animate-pulse' : 'bg-amber-500'}`}></div>
               <p className="text-[10px] text-amber-200/60 font-black uppercase tracking-[0.2em]">Engine ID: {currentUser.id.slice(0,8)}</p>
            </div>
          </div>
        </div>
        {!isOnline && (
          <div className="flex items-center gap-2 bg-red-500/10 px-4 py-1.5 rounded-full border border-red-500/20">
            <ShieldAlert className="w-4 h-4 text-red-400" />
            <span className="text-[10px] font-black uppercase text-red-200 tracking-widest">Offline Mode</span>
          </div>
        )}
      </div>

      <div ref={scrollRef} className="flex-1 p-8 space-y-8 overflow-y-auto bg-slate-50/30 custom-scrollbar">
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-in fade-in slide-in-from-bottom-4 duration-500`}>
            <div className={`max-w-[80%] flex gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
              <div className={`flex-shrink-0 w-11 h-11 rounded-2xl flex items-center justify-center shadow-lg transform transition-transform hover:rotate-12 ${
                msg.role === 'user' ? 'bg-amber-700' : 'bg-white border border-slate-200'
              }`}>
                {msg.role === 'user' ? <UserIcon className="w-5 h-5 text-white" /> : <Bot className="w-6 h-6 text-amber-800" />}
              </div>
              <div className={`p-6 rounded-[32px] text-sm md:text-base font-medium leading-[1.7] shadow-sm ${
                msg.role === 'user' 
                ? 'bg-[#2d1a11] text-white rounded-tr-none' 
                : 'bg-white text-slate-800 border border-slate-100 rounded-tl-none'
              }`}>
                {msg.text}
              </div>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-white p-6 rounded-[32px] shadow-sm border border-slate-100 flex items-center gap-4">
              <div className="flex space-x-1">
                 <div className="w-2 h-2 bg-amber-600 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                 <div className="w-2 h-2 bg-amber-600 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                 <div className="w-2 h-2 bg-amber-600 rounded-full animate-bounce"></div>
              </div>
              <span className="text-[11px] font-black text-slate-400 uppercase tracking-widest">Engine Processing Data...</span>
            </div>
          </div>
        )}
      </div>

      <div className="p-8 border-t border-slate-100 bg-white">
        <div className={`flex gap-3 p-2.5 rounded-[32px] border-2 transition-all duration-300 ${isOnline ? 'bg-slate-50 border-slate-100 focus-within:border-amber-700 focus-within:bg-white shadow-sm' : 'bg-slate-100 border-slate-200 opacity-60'}`}>
          <input 
            type="text" 
            placeholder={isOnline ? `বিশ্লেষণের জন্য এখানে লিখুন...` : "অফলাইন কানেকশন সংরক্ষিত"} 
            className="flex-1 px-6 py-4 bg-transparent outline-none font-bold text-slate-700 placeholder:text-slate-400 disabled:cursor-not-allowed"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSend()}
            disabled={isLoading || !isOnline}
          />
          <button 
            onClick={handleSend}
            disabled={isLoading || (!isOnline && input === "")}
            className={`p-5 rounded-[24px] transition-all duration-300 shadow-xl active:scale-95 flex items-center justify-center ${isOnline ? 'bg-amber-700 text-white hover:bg-black hover:shadow-amber-900/20' : 'bg-slate-300 text-slate-500'}`}
          >
            <Send className="w-6 h-6" />
          </button>
        </div>
        <div className="mt-4 flex justify-between items-center px-4">
           <p className="text-[9px] text-slate-400 font-black uppercase tracking-[0.3em]">
             Cloud Analysis Secure
           </p>
           <p className="text-[9px] text-amber-700 font-black uppercase tracking-[0.3em]">
             Baharat Proprietary Logic
           </p>
        </div>
      </div>
    </div>
  );
};

export default AIAdvisor;
