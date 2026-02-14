
import React, { useState, useMemo } from 'react';
import { Product, Category, CapitalType } from '../types';
import { Plus, Search, Edit3, X, Archive, Layers, Landmark, MoreVertical, Trash2, Scale, TrendingUp } from 'lucide-react';

interface Props {
  products: Product[];
  onAddProduct: (p: Product) => void;
  onUpdateProduct: (p: Product) => void;
  onDeleteProduct: (id: string) => void;
}

const Inventory: React.FC<Props> = ({ products, onAddProduct, onUpdateProduct, onDeleteProduct }) => {
  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [capitalFilter, setCapitalFilter] = useState<CapitalType | 'All'>('All');
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);
  
  const [formData, setFormData] = useState<Partial<Product>>({
    name: '',
    category: 'মসলা',
    unit: 'kg',
    subUnit: '',
    conversionRate: 1,
    stock: 0,
    costPrice: 0,
    sellingPrice: 0,
    capitalType: 'Running'
  });

  const [mixedStock, setMixedStock] = useState({ main: 0, sub: 0 });

  // Calculation for profit margin percentage
  const profitMargin = useMemo(() => {
    if (!formData.costPrice || !formData.sellingPrice || formData.costPrice <= 0) return 0;
    const profit = formData.sellingPrice - formData.costPrice;
    return (profit / formData.costPrice) * 100;
  }, [formData.costPrice, formData.sellingPrice]);

  const formatStock = (product: Product) => {
    if (product.subUnit && product.conversionRate && product.conversionRate > 1) {
      const main = Math.floor(product.stock / product.conversionRate);
      const sub = Number((product.stock % product.conversionRate).toFixed(2));
      return `${main} ${product.unit} ${sub > 0 ? `${sub} ${product.subUnit}` : ''}`;
    }
    return `${Number(product.stock.toFixed(2))} ${product.unit}`;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    let totalStock = mixedStock.main;
    if (formData.subUnit && formData.conversionRate && formData.conversionRate > 1) {
      totalStock = (mixedStock.main * formData.conversionRate) + mixedStock.sub;
    } else {
      totalStock = mixedStock.main;
    }

    const payload = {
      ...formData,
      stock: Number(totalStock),
      costPrice: Number(formData.costPrice),
      sellingPrice: Number(formData.sellingPrice),
      conversionRate: Number(formData.conversionRate)
    } as Product;

    if (editingProduct) {
      onUpdateProduct({ ...editingProduct, ...payload });
      setEditingProduct(null);
    } else {
      onAddProduct({
        ...payload,
        id: `PRD-${Date.now().toString().slice(-6)}`,
      });
    }
    setShowForm(false);
    setMixedStock({ main: 0, sub: 0 });
    setFormData({ name: '', category: 'মসলা', unit: 'kg', subUnit: '', conversionRate: 1, stock: 0, costPrice: 0, sellingPrice: 0, capitalType: 'Running' });
  };

  const startEdit = (p: Product) => {
    setEditingProduct(p);
    setFormData(p);
    if (p.subUnit && p.conversionRate && p.conversionRate > 1) {
      setMixedStock({
        main: Math.floor(p.stock / p.conversionRate),
        sub: Number((p.stock % p.conversionRate).toFixed(2))
      });
    } else {
      setMixedStock({ main: p.stock, sub: 0 });
    }
    setShowForm(true);
    setActiveMenuId(null);
  };

  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCapital = capitalFilter === 'All' || p.capitalType === capitalFilter;
    return matchesSearch && matchesCapital;
  });

  const totalCostValue = filteredProducts.reduce((sum, p) => sum + (p.stock * p.costPrice), 0);

  return (
    <div className="space-y-8 animate-in fade-in duration-500 font-['Hind_Siliguri']">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
        <div>
           <h2 className="text-5xl font-black text-slate-900 tracking-tighter">পুঁজি ও ইনভেন্টরি</h2>
           <p className="text-slate-400 font-bold mt-2 text-lg">স্টক এবং ইনভেস্টমেন্ট ম্যানেজমেন্ট সিস্টেম</p>
        </div>
        <button 
          onClick={() => { setShowForm(true); setEditingProduct(null); setMixedStock({main:0, sub:0}); setFormData({name: '', category: 'মসলা', unit: 'kg', subUnit: '', conversionRate: 1, stock: 0, costPrice: 0, sellingPrice: 0, capitalType: 'Running'}); }}
          className="flex items-center justify-center gap-3 bg-[#2d1a11] text-white px-10 py-5 rounded-[28px] hover:bg-black transition-all shadow-2xl shadow-slate-300 font-black text-lg active:scale-95"
        >
          <Plus className="w-6 h-6" />
          নতুন স্টক এন্ট্রি
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-3 bg-white p-6 rounded-[32px] shadow-sm border border-slate-100 flex items-center gap-6">
          <div className="bg-slate-100 p-4 rounded-2xl text-slate-400">
            <Search className="w-7 h-7" />
          </div>
          <input 
            type="text" 
            placeholder="ডাটাবেস থেকে পণ্য খুঁজুন..." 
            className="flex-1 bg-transparent border-none outline-none text-slate-700 font-black text-xl placeholder:text-slate-300"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="bg-amber-600 p-8 rounded-[40px] text-white flex flex-col justify-center shadow-2xl shadow-amber-900/20 relative overflow-hidden group">
           <div className="absolute -right-4 -bottom-4 opacity-10 group-hover:scale-125 transition-transform">
              <Landmark className="w-32 h-32" />
           </div>
           <span className="text-[10px] font-black uppercase tracking-[0.3em] opacity-60 mb-1">মোট নিট ইনভেস্টমেন্ট</span>
           <span className="text-4xl font-black tracking-tighter">৳{Math.round(totalCostValue).toLocaleString()}</span>
        </div>
      </div>

      <div className="bg-white rounded-[48px] shadow-sm border border-slate-100 overflow-visible relative">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50/50 border-b border-slate-100">
                <th className="px-10 py-8 text-[11px] font-black text-slate-400 uppercase tracking-widest">পণ্যের বিবরণ</th>
                <th className="px-10 py-8 text-[11px] font-black text-slate-400 uppercase tracking-widest">কেনা দর (প্রতি ইউনিট)</th>
                <th className="px-10 py-8 text-[11px] font-black text-slate-400 uppercase tracking-widest">বিক্রয় মূল্য</th>
                <th className="px-10 py-8 text-[11px] font-black text-slate-400 uppercase tracking-widest">সিস্টেম স্টক</th>
                <th className="px-10 py-8 text-[11px] font-black text-slate-400 uppercase tracking-widest text-right">অ্যাকশন</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filteredProducts.map(p => (
                <tr key={p.id} className="hover:bg-slate-50/50 transition-all duration-300 group">
                  <td className="px-10 py-7">
                     <div className="font-black text-slate-900 text-xl group-hover:text-amber-900 transition-colors">{p.name}</div>
                     <div className="flex items-center gap-2 mt-1">
                        <span className={`text-[9px] font-black px-2 py-0.5 rounded-full uppercase tracking-widest ${p.capitalType === 'Running' ? 'bg-blue-100 text-blue-700' : 'bg-purple-100 text-purple-700'}`}>
                           {p.capitalType === 'Running' ? 'Running Assets' : 'Fixed Assets'}
                        </span>
                        <span className="text-[9px] font-black text-slate-300 uppercase">{p.category}</span>
                     </div>
                  </td>
                  <td className="px-10 py-7 font-black text-slate-500 text-lg">৳{p.costPrice.toFixed(2)}</td>
                  <td className="px-10 py-7 font-black text-green-700 text-lg">৳{p.sellingPrice.toFixed(2)}</td>
                  <td className="px-10 py-7">
                    <div className="flex items-center gap-3">
                       <div className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center text-slate-400">
                          <Scale className="w-5 h-5" />
                       </div>
                       <span className="font-black text-slate-900 text-lg">{formatStock(p)}</span>
                    </div>
                  </td>
                  <td className="px-10 py-7 text-right relative">
                    <button 
                      onClick={(e) => { e.stopPropagation(); setActiveMenuId(activeMenuId === p.id ? null : p.id); }}
                      className="p-4 bg-slate-100 hover:bg-white rounded-2xl text-slate-400 hover:text-[#2d1a11] transition-all shadow-sm hover:shadow-md border border-transparent hover:border-slate-100"
                    >
                      <MoreVertical className="w-5 h-5" />
                    </button>
                    {activeMenuId === p.id && (
                      <div className="absolute right-12 top-10 w-48 bg-white rounded-3xl shadow-2xl border border-slate-100 z-[100] overflow-hidden py-3 animate-in zoom-in duration-200">
                        <button onClick={() => startEdit(p)} className="w-full text-left px-6 py-4 hover:bg-slate-50 font-black flex items-center gap-3 text-slate-700 transition-colors">
                          <Edit3 className="w-4 h-4 text-blue-500" /> তথ্য পরিবর্তন
                        </button>
                        <button onClick={() => {if(confirm('মুছে ফেলবেন?')) onDeleteProduct(p.id)}} className="w-full text-left px-6 py-4 hover:bg-red-50 font-black flex items-center gap-3 text-red-600 transition-colors">
                          <Trash2 className="w-4 h-4" /> ডাটাবেস থেকে ডিলিট
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-slate-900/70 flex items-center justify-center z-[200] p-4 backdrop-blur-md overflow-y-auto">
          <div className="bg-white rounded-[48px] p-10 md:p-14 w-full max-w-2xl shadow-2xl my-8 border border-slate-100 animate-in zoom-in duration-300">
            <h3 className="text-4xl font-black text-slate-900 mb-10 tracking-tight">{editingProduct ? 'স্টক মডিফিকেশন' : 'নতুন ইনভেস্টমেন্ট এন্ট্রি'}</h3>
            <form onSubmit={handleSubmit} className="space-y-8">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] ml-2">পণ্যের নাম</label>
                <input required type="text" className="w-full p-6 rounded-3xl bg-slate-50 border-4 border-transparent focus:border-amber-600 outline-none font-black text-xl transition-all"
                  value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
              </div>
              
              <div className="grid grid-cols-2 gap-8">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2 block">প্রধান একক (যেমন: বস্তা)</label>
                  <input required type="text" className="w-full p-5 rounded-3xl bg-slate-50 border-2 border-transparent focus:border-amber-600 outline-none font-black"
                    value={formData.unit} onChange={e => setFormData({...formData, unit: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2 block">উপ-একক (যেমন: প্যাকেট)</label>
                  <input type="text" className="w-full p-5 rounded-3xl bg-slate-50 border-2 border-transparent focus:border-amber-600 outline-none font-black"
                    value={formData.subUnit} onChange={e => setFormData({...formData, subUnit: e.target.value})} />
                </div>
              </div>

              {formData.subUnit && (
                <div className="space-y-2 animate-in slide-in-from-top-4">
                  <label className="text-[10px] font-black text-amber-700 uppercase tracking-widest ml-2 block">প্রতি {formData.unit}-এ কত {formData.subUnit} (Conversion Rate)?</label>
                  <input type="number" step="any" className="w-full p-6 rounded-3xl bg-amber-50 border-4 border-amber-200 outline-none font-black text-2xl"
                    value={formData.conversionRate} onChange={e => setFormData({...formData, conversionRate: Number(e.target.value)})} />
                </div>
              )}

              <div className="bg-slate-50 p-8 rounded-[40px] space-y-4 border border-slate-100">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">স্টক ব্যালেন্স এন্ট্রি</p>
                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-1">
                    <span className="text-[9px] font-bold text-slate-400 ml-2">{formData.unit}</span>
                    <input type="number" step="any" placeholder={formData.unit} className="w-full p-5 rounded-2xl bg-white border-2 border-slate-100 font-black text-xl shadow-sm"
                      value={mixedStock.main} onChange={e => setMixedStock({...mixedStock, main: Number(e.target.value)})} />
                  </div>
                  {formData.subUnit && (
                    <div className="space-y-1">
                      <span className="text-[9px] font-bold text-slate-400 ml-2">{formData.subUnit}</span>
                      <input type="number" step="any" placeholder={formData.subUnit} className="w-full p-5 rounded-2xl bg-white border-2 border-slate-100 font-black text-xl shadow-sm"
                        value={mixedStock.sub} onChange={e => setMixedStock({...mixedStock, sub: Number(e.target.value)})} />
                    </div>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-8">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2 block">কেনা দর (প্রতি {formData.subUnit || formData.unit})</label>
                  <input required type="number" step="any" className="w-full p-6 rounded-3xl bg-slate-50 border-4 border-transparent focus:border-amber-600 outline-none font-black text-2xl transition-all"
                    value={formData.costPrice} onChange={e => setFormData({...formData, costPrice: Number(e.target.value)})} />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2 block text-green-700">বিক্রয় দর (প্রতি {formData.subUnit || formData.unit})</label>
                  <input required type="number" step="any" className="w-full p-6 rounded-3xl bg-slate-50 border-4 border-transparent focus:border-green-600 outline-none font-black text-2xl text-green-700 transition-all"
                    value={formData.sellingPrice} onChange={e => setFormData({...formData, sellingPrice: Number(e.target.value)})} />
                </div>
              </div>

              {/* Profit Indicator */}
              <div className="bg-green-50 p-6 rounded-3xl border border-green-200 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="bg-green-600 text-white p-2 rounded-xl"><TrendingUp className="w-5 h-5" /></div>
                  <span className="text-sm font-black text-green-900">Profit Projection</span>
                </div>
                <div className="text-right">
                  <p className="text-xs font-black text-green-700 uppercase tracking-widest">নিট লাভ মার্জিন</p>
                  <p className="text-2xl font-black text-green-900">{profitMargin > 0 ? `${profitMargin.toFixed(1)}%` : '0%'}</p>
                </div>
              </div>

              <div className="flex gap-6 pt-6">
                <button type="button" onClick={() => setShowForm(false)} className="flex-1 py-6 rounded-3xl border-4 border-slate-100 font-black text-slate-400 hover:bg-slate-50 transition-all">বাতিল</button>
                <button type="submit" className="flex-1 py-6 rounded-3xl bg-[#2d1a11] text-white font-black text-xl hover:bg-black shadow-2xl shadow-slate-300 transition-all active:scale-95">সংরক্ষণ করুন</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Inventory;
