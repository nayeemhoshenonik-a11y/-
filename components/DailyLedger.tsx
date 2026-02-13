
import React, { useState, useMemo } from 'react';
import { Transaction, TransactionType } from '../types';
import { Plus, Receipt, DollarSign, Tag, Calendar, ArrowUpCircle, ArrowDownCircle, X, Search, TrendingUp, TrendingDown, BookOpen, User } from 'lucide-react';

interface Props {
  transactions: Transaction[];
  onAddTransaction: (t: Transaction) => void;
}

const DailyLedger: React.FC<Props> = ({ transactions, onAddTransaction }) => {
  const [showForm, setShowForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<'All' | TransactionType>('All');
  const [formData, setFormData] = useState({
    description: '',
    amount: 0,
    category: 'ব্যক্তিগত',
    type: 'Expense' as TransactionType
  });

  const stats = useMemo(() => {
    const today = new Date().toISOString().split('T')[0];
    const todayTrans = transactions.filter(t => t.date === today);
    const todayIncome = todayTrans.filter(t => t.type === 'Income').reduce((s, t) => s + t.amount, 0);
    const todayExpense = todayTrans.filter(t => t.type === 'Expense').reduce((s, t) => s + t.amount, 0);
    return { todayIncome, todayExpense };
  }, [transactions]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newTransaction: Transaction = {
      id: `T${Date.now()}`,
      description: formData.description,
      amount: formData.amount,
      category: formData.category,
      type: formData.type,
      date: new Date().toISOString().split('T')[0],
      createdBy: '' // Will be filled by App component
    };
    onAddTransaction(newTransaction);
    setShowForm(false);
    setFormData({ description: '', amount: 0, category: 'ব্যক্তিগত', type: 'Expense' });
  };

  const filteredTransactions = transactions.filter(t => {
    const matchesSearch = t.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = filterType === 'All' || t.type === filterType;
    return matchesSearch && matchesType;
  });

  return (
    <div className="space-y-8 animate-in fade-in duration-500 max-w-5xl mx-auto font-['Hind_Siliguri']">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-4xl font-black text-gray-900 tracking-tight flex items-center gap-3">
             <BookOpen className="text-amber-800" /> দৈনিক হিসাব
          </h2>
          <p className="text-gray-500 font-bold mt-1">জমা ও খরচের সঠিক ডায়েরি।</p>
        </div>
        <button 
          onClick={() => setShowForm(true)}
          className="flex items-center justify-center gap-3 bg-[#4a2c1d] text-white px-8 py-4 rounded-2xl hover:bg-black transition-all shadow-xl font-black transform active:scale-95"
        >
          <Plus className="w-6 h-6" />
          হিসাব যোগ করুন
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-8 rounded-[40px] shadow-sm border border-gray-100 flex items-center justify-between group hover:shadow-md transition-all">
          <div>
            <p className="text-xs font-black text-gray-400 uppercase tracking-widest mb-1">আজকের মোট জমা</p>
            <h4 className="text-3xl font-black text-green-600">৳{stats.todayIncome.toLocaleString()}</h4>
          </div>
          <div className="w-16 h-16 bg-green-50 rounded-2xl flex items-center justify-center text-green-600">
            <TrendingUp className="w-8 h-8" />
          </div>
        </div>
        <div className="bg-white p-8 rounded-[40px] shadow-sm border border-gray-100 flex items-center justify-between group hover:shadow-md transition-all">
          <div>
            <p className="text-xs font-black text-gray-400 uppercase tracking-widest mb-1">আজকের মোট খরচ</p>
            <h4 className="text-3xl font-black text-red-600">৳{stats.todayExpense.toLocaleString()}</h4>
          </div>
          <div className="w-16 h-16 bg-red-50 rounded-2xl flex items-center justify-center text-red-600">
            <TrendingDown className="w-8 h-8" />
          </div>
        </div>
      </div>

      <div className="bg-white p-6 rounded-[40px] shadow-sm border border-gray-100 space-y-6">
        <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
           <div className="relative flex-1 w-full">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input 
                type="text" 
                placeholder="বিবরণ লিখে খুঁজুন..." 
                className="w-full pl-12 pr-6 py-4 rounded-2xl bg-gray-50 border-transparent border-2 focus:border-amber-500 outline-none font-bold"
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
              />
           </div>
           <div className="flex bg-gray-50 p-1.5 rounded-2xl border border-gray-100">
              <button onClick={() => setFilterType('All')} className={`px-6 py-2.5 rounded-xl font-black text-xs transition-all ${filterType === 'All' ? 'bg-amber-800 text-white shadow-md' : 'text-gray-400 hover:text-gray-600'}`}>সব</button>
              <button onClick={() => setFilterType('Income')} className={`px-6 py-2.5 rounded-xl font-black text-xs transition-all ${filterType === 'Income' ? 'bg-green-600 text-white shadow-md' : 'text-gray-400 hover:text-green-600'}`}>জমা</button>
              <button onClick={() => setFilterType('Expense')} className={`px-6 py-2.5 rounded-xl font-black text-xs transition-all ${filterType === 'Expense' ? 'bg-red-600 text-white shadow-md' : 'text-gray-400 hover:text-red-600'}`}>খরচ</button>
           </div>
        </div>

        <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
          {filteredTransactions.map(t => (
            <div key={t.id} className="flex items-center justify-between p-6 bg-gray-50 rounded-[32px] border border-transparent hover:border-amber-100 transition-all">
              <div className="flex items-center gap-5">
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${t.type === 'Income' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                  {t.type === 'Income' ? <ArrowUpCircle className="w-8 h-8" /> : <ArrowDownCircle className="w-8 h-8" />}
                </div>
                <div>
                  <h4 className="text-xl font-black text-gray-900">{t.description}</h4>
                  <div className="flex items-center gap-2 mt-0.5">
                    <p className="text-xs font-bold text-gray-400">{t.date} • {t.category}</p>
                    <span className="w-1 h-1 bg-gray-300 rounded-full"></span>
                    <p className="text-xs font-black text-amber-700 flex items-center gap-1">
                      <User className="w-3 h-3" /> {t.createdBy}
                    </p>
                  </div>
                </div>
              </div>
              <div className={`text-2xl font-black ${t.type === 'Income' ? 'text-green-600' : 'text-red-600'}`}>
                {t.type === 'Income' ? '+' : '-'} ৳{t.amount.toLocaleString()}
              </div>
            </div>
          ))}
        </div>
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-[250] p-4 backdrop-blur-md">
          <div className="bg-white rounded-[40px] p-10 w-full max-w-lg shadow-2xl animate-in zoom-in duration-300">
            <div className="flex items-center justify-between mb-10">
              <h3 className="text-3xl font-black text-gray-900">নতুন এন্ট্রি</h3>
              <button onClick={() => setShowForm(false)} className="p-3 hover:bg-gray-100 rounded-full">
                <X className="w-6 h-6 text-gray-400" />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-2 gap-4 p-1.5 bg-gray-50 rounded-2xl">
                <button type="button" onClick={() => setFormData({...formData, type: 'Income'})}
                  className={`py-4 rounded-xl font-black transition-all flex items-center justify-center gap-2 ${formData.type === 'Income' ? 'bg-green-600 text-white shadow-lg' : 'text-gray-400'}`}>
                  জমা
                </button>
                <button type="button" onClick={() => setFormData({...formData, type: 'Expense'})}
                  className={`py-4 rounded-xl font-black transition-all flex items-center justify-center gap-2 ${formData.type === 'Expense' ? 'bg-red-600 text-white shadow-lg' : 'text-gray-400'}`}>
                  খরচ
                </button>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-black text-gray-400 uppercase tracking-widest ml-2">বিবরণ</label>
                <input required type="text" className="w-full p-5 rounded-2xl bg-gray-50 border-2 border-transparent focus:border-amber-500 outline-none font-bold text-lg"
                  value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} />
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-xs font-black text-gray-400 uppercase tracking-widest ml-2">টাকা</label>
                  <input required type="number" className="w-full p-5 rounded-2xl bg-gray-50 border-2 border-transparent focus:border-amber-500 outline-none font-black text-2xl"
                    value={formData.amount} onChange={e => setFormData({...formData, amount: Number(e.target.value)})} />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-black text-gray-400 uppercase tracking-widest ml-2">ধরণ</label>
                  <select className="w-full p-5 rounded-2xl bg-gray-50 border-2 border-transparent focus:border-amber-500 font-black text-lg outline-none"
                    value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})}>
                    <option value="বিক্রি">বিক্রি</option>
                    <option value="বেতন">বেতন</option>
                    <option value="ভাড়া">ভাড়া</option>
                    <option value="পরিবহন">পরিবহন</option>
                    <option value="অন্যান্য">অন্যান্য</option>
                  </select>
                </div>
              </div>
              <button type="submit" className={`w-full py-5 rounded-2xl text-white font-black shadow-xl transition-all ${formData.type === 'Income' ? 'bg-green-600 hover:bg-green-700' : 'bg-red-600 hover:bg-red-700'}`}>সেভ করুন</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default DailyLedger;
