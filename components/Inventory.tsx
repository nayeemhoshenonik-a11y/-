
import React, { useState } from 'react';
import { Product, Category, CapitalType } from '../types';
import { Plus, Search, Edit3, X, Archive, Layers, Landmark, MoreVertical, Trash2 } from 'lucide-react';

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

  const formatStock = (product: Product) => {
    if (product.subUnit && product.conversionRate && product.conversionRate > 1) {
      const main = Math.floor(product.stock / product.conversionRate);
      const sub = Math.round(product.stock % product.conversionRate);
      return `${main} ${product.unit} ${sub > 0 ? `${sub} ${product.subUnit}` : ''}`;
    }
    return `${product.stock} ${product.unit}`;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Calculate total stock in smallest units
    let totalStock = mixedStock.main;
    if (formData.subUnit && formData.conversionRate && formData.conversionRate > 1) {
      totalStock = (mixedStock.main * formData.conversionRate) + mixedStock.sub;
    } else {
      totalStock = mixedStock.main;
    }

    const payload = {
      ...formData,
      stock: totalStock,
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
        id: Date.now().toString(),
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
        sub: Math.round(p.stock % p.conversionRate)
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
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
           <h2 className="text-4xl font-black text-gray-900 tracking-tight">পুঁজি ও ইনভেন্টরি</h2>
           <p className="text-gray-500 font-bold mt-1">এখানে পণ্যের কেনা দাম ও বিক্রয় মূল্য দুটিই রাখা যাবে।</p>
        </div>
        <button 
          onClick={() => { setShowForm(true); setEditingProduct(null); setMixedStock({main:0, sub:0}); setFormData({name: '', category: 'মসলা', unit: 'kg', subUnit: '', conversionRate: 1, stock: 0, costPrice: 0, sellingPrice: 0, capitalType: 'Running'}); }}
          className="flex items-center justify-center gap-3 bg-[#4a2c1d] text-white px-8 py-4 rounded-2xl hover:bg-[#2d1a11] transition-all shadow-xl font-black"
        >
          <Plus className="w-6 h-6" />
          নতুন ইনভেস্টমেন্ট / পন্য যোগ
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 bg-white p-6 rounded-[32px] shadow-sm border border-gray-100 flex items-center gap-4">
          <Search className="text-gray-300 w-6 h-6" />
          <input 
            type="text" 
            placeholder="পন্যের নাম লিখে খুঁজুন..." 
            className="flex-1 bg-transparent border-none outline-none text-gray-700 font-bold text-lg"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="bg-amber-600 p-6 rounded-[32px] text-white flex flex-col justify-center shadow-lg">
           <span className="text-[10px] font-black uppercase tracking-widest opacity-60">মোট কেনা মূল্য (পুঁজি)</span>
           <span className="text-3xl font-black">৳{Math.round(totalCostValue).toLocaleString()}</span>
        </div>
      </div>

      <div className="bg-white rounded-[40px] shadow-sm border border-gray-100 overflow-visible relative">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-gray-50/50 border-b border-gray-100">
                <th className="px-10 py-6 text-[10px] font-black text-gray-400 uppercase">পণ্যের নাম</th>
                <th className="px-10 py-6 text-[10px] font-black text-gray-400 uppercase">কেনা দাম (প্রতি {formData.subUnit || formData.unit})</th>
                <th className="px-10 py-6 text-[10px] font-black text-gray-400 uppercase">বিক্রয় মূল্য</th>
                <th className="px-10 py-6 text-[10px] font-black text-gray-400 uppercase">বর্তমান স্টক</th>
                <th className="px-10 py-6 text-[10px] font-black text-gray-400 uppercase text-right">ম্যানেজ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filteredProducts.map(p => (
                <tr key={p.id} className="hover:bg-amber-50/20 transition-all">
                  <td className="px-10 py-6">
                     <div className="font-black text-gray-900 text-lg">{p.name}</div>
                     <span className={`text-[9px] inline-block font-black px-2 py-0.5 rounded uppercase ${p.capitalType === 'Running' ? 'bg-blue-100 text-blue-700' : 'bg-purple-100 text-purple-700'}`}>
                        {p.capitalType === 'Running' ? 'চলমান' : 'স্থির'}
                     </span>
                  </td>
                  <td className="px-10 py-6 font-black text-gray-500">৳{p.costPrice}</td>
                  <td className="px-10 py-6 font-black text-green-700">৳{p.sellingPrice}</td>
                  <td className="px-10 py-6">
                    <span className="font-black text-gray-900">{formatStock(p)}</span>
                  </td>
                  <td className="px-10 py-6 text-right relative">
                    <button 
                      onClick={(e) => { e.stopPropagation(); setActiveMenuId(activeMenuId === p.id ? null : p.id); }}
                      className="p-3 bg-gray-50 hover:bg-white rounded-xl text-gray-400 hover:text-[#4a2c1d] transition-all"
                    >
                      <MoreVertical className="w-5 h-5" />
                    </button>
                    {activeMenuId === p.id && (
                      <div className="absolute right-12 top-10 w-40 bg-white rounded-2xl shadow-2xl border border-gray-100 z-50 overflow-hidden py-2">
                        <button onClick={() => startEdit(p)} className="w-full text-left px-5 py-3 hover:bg-gray-50 font-bold flex items-center gap-2 text-gray-700">
                          <Edit3 className="w-4 h-4 text-blue-500" /> এডিট
                        </button>
                        <button onClick={() => {if(confirm('মুছে ফেলবেন?')) onDeleteProduct(p.id)}} className="w-full text-left px-5 py-3 hover:bg-red-50 font-bold flex items-center gap-2 text-red-600">
                          <Trash2 className="w-4 h-4" /> ডিলিট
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
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-[200] p-4 backdrop-blur-md overflow-y-auto">
          <div className="bg-white rounded-[40px] p-8 md:p-12 w-full max-w-2xl shadow-2xl my-8">
            <h3 className="text-3xl font-black text-gray-900 mb-8">{editingProduct ? 'তথ্য পরিবর্তন' : 'নতুন পুঁজি/স্টক যোগ'}</h3>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <label className="text-xs font-black text-gray-400 uppercase tracking-widest">নাম</label>
                <input required type="text" className="w-full p-5 rounded-2xl bg-gray-50 border-2 border-transparent focus:border-amber-500 outline-none font-bold text-lg"
                  value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
              </div>
              
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="text-xs font-black text-gray-400 uppercase mb-2 block">প্রধান ইউনিট (বস্তা/কেজি)</label>
                  <input required type="text" className="w-full p-4 rounded-2xl bg-gray-50 border-2 border-transparent focus:border-amber-500 outline-none font-bold"
                    value={formData.unit} onChange={e => setFormData({...formData, unit: e.target.value})} />
                </div>
                <div>
                  <label className="text-xs font-black text-gray-400 uppercase mb-2 block">সাব-ইউনিট (প্যাকেট/গ্রাম - না থাকলে ফাঁকা)</label>
                  <input type="text" className="w-full p-4 rounded-2xl bg-gray-50 border-2 border-transparent focus:border-amber-500 outline-none font-bold"
                    value={formData.subUnit} onChange={e => setFormData({...formData, subUnit: e.target.value})} />
                </div>
              </div>

              {formData.subUnit && (
                <div className="space-y-2">
                  <label className="text-xs font-black text-gray-400 uppercase mb-2 block">প্রতি {formData.unit}-এ কত {formData.subUnit}?</label>
                  <input type="number" className="w-full p-4 rounded-2xl bg-amber-50 border-2 border-amber-200 outline-none font-black"
                    value={formData.conversionRate} onChange={e => setFormData({...formData, conversionRate: Number(e.target.value)})} />
                </div>
              )}

              <div className="bg-gray-50 p-6 rounded-3xl space-y-4">
                <p className="text-xs font-black text-gray-400 uppercase">স্টকের পরিমাণ লিখুন</p>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <input type="number" placeholder={formData.unit} className="w-full p-4 rounded-2xl bg-white border border-gray-100 font-black"
                      value={mixedStock.main} onChange={e => setMixedStock({...mixedStock, main: Number(e.target.value)})} />
                  </div>
                  {formData.subUnit && (
                    <div>
                      <input type="number" placeholder={formData.subUnit} className="w-full p-4 rounded-2xl bg-white border border-gray-100 font-black"
                        value={mixedStock.sub} onChange={e => setMixedStock({...mixedStock, sub: Number(e.target.value)})} />
                    </div>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="text-xs font-black text-gray-400 uppercase mb-2 block">কেনা দাম (প্রতি {formData.subUnit || formData.unit})</label>
                  <input required type="number" className="w-full p-5 rounded-2xl bg-gray-50 border-2 border-transparent focus:border-amber-500 outline-none font-black text-lg"
                    value={formData.costPrice} onChange={e => setFormData({...formData, costPrice: Number(e.target.value)})} />
                </div>
                <div>
                  <label className="text-xs font-black text-gray-400 uppercase mb-2 block">বিক্রয় মূল্য (প্রতি {formData.subUnit || formData.unit})</label>
                  <input required type="number" className="w-full p-5 rounded-2xl bg-gray-50 border-2 border-transparent focus:border-amber-500 outline-none font-black text-lg text-green-700"
                    value={formData.sellingPrice} onChange={e => setFormData({...formData, sellingPrice: Number(e.target.value)})} />
                </div>
              </div>

              <div className="flex gap-4 pt-6">
                <button type="button" onClick={() => setShowForm(false)} className="flex-1 py-5 rounded-2xl border-2 border-gray-100 font-black">বাতিল</button>
                <button type="submit" className="flex-1 py-5 rounded-2xl bg-[#4a2c1d] text-white font-black hover:bg-[#2d1a11] shadow-xl">সংরক্ষণ করুন</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Inventory;
