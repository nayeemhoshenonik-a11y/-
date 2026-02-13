
import React, { useState } from 'react';
import { Customer, Sale } from '../types';
import { Plus, Search, User, MapPin, Phone, Store, Edit2, X, Check } from 'lucide-react';

interface Props {
  customers: Customer[];
  sales: Sale[];
  onAddCustomer: (c: Customer) => void;
  onUpdateCustomer: (c: Customer) => void;
}

const Customers: React.FC<Props> = ({ customers, sales, onAddCustomer, onUpdateCustomer }) => {
  const [showForm, setShowForm] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [formData, setFormData] = useState<Partial<Customer>>({
    shopName: '',
    ownerName: '',
    phone: '',
    address: ''
  });

  const getCustomerStats = (customerId: string) => {
    const customerSales = sales.filter(s => s.customerId === customerId);
    const totalPurchase = customerSales.reduce((sum, s) => sum + s.totalAmount, 0);
    const totalDue = customerSales.reduce((sum, s) => sum + (s.totalAmount - s.paidAmount), 0);
    return { totalPurchase, totalDue, count: customerSales.length };
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingCustomer) {
      onUpdateCustomer({ ...editingCustomer, ...formData } as Customer);
      setEditingCustomer(null);
    } else {
      onAddCustomer({
        id: `c${Date.now()}`,
        shopName: formData.shopName || '',
        ownerName: formData.ownerName || '',
        phone: formData.phone || '',
        address: formData.address || ''
      });
    }
    setShowForm(false);
    setFormData({ shopName: '', ownerName: '', phone: '', address: '' });
  };

  const startEdit = (c: Customer) => {
    setEditingCustomer(c);
    setFormData(c);
    setShowForm(true);
  };

  const filteredCustomers = customers.filter(c => 
    c.shopName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.ownerName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <h2 className="text-2xl font-black text-gray-800">কাস্টমার ম্যানেজমেন্ট</h2>
        <button 
          onClick={() => { setShowForm(true); setEditingCustomer(null); setFormData({shopName:'', ownerName:'', phone:'', address:''}); }}
          className="flex items-center justify-center gap-2 bg-amber-800 text-white px-6 py-3 rounded-2xl hover:bg-amber-900 transition-all shadow-lg font-bold"
        >
          <Plus className="w-5 h-5" />
          নতুন ক্রেতা যোগ
        </button>
      </div>

      <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-3">
        <Search className="text-gray-400 w-5 h-5" />
        <input 
          type="text" 
          placeholder="দোকান বা মালিকের নাম লিখে খুঁজুন..." 
          className="flex-1 bg-transparent border-none outline-none text-gray-700 font-medium"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-[110] p-4 backdrop-blur-sm">
          <div className="bg-white rounded-3xl p-8 w-full max-w-lg shadow-2xl animate-in zoom-in duration-200">
            <div className="flex items-center justify-between mb-8">
              <h3 className="text-2xl font-black text-gray-800">
                {editingCustomer ? 'তথ্য পরিবর্তন করুন' : 'নতুন ক্রেতার তথ্য'}
              </h3>
              <button onClick={() => setShowForm(false)} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                <X className="w-6 h-6 text-gray-400" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-sm font-bold text-gray-500 uppercase px-1">দোকানের নাম</label>
                  <input required type="text" className="w-full p-4 rounded-2xl bg-gray-50 border-2 border-transparent focus:border-amber-500 outline-none transition-all"
                    value={formData.shopName} onChange={e => setFormData({...formData, shopName: e.target.value})} />
                </div>
                <div className="space-y-1">
                  <label className="text-sm font-bold text-gray-500 uppercase px-1">মালিকের নাম</label>
                  <input required type="text" className="w-full p-4 rounded-2xl bg-gray-50 border-2 border-transparent focus:border-amber-500 outline-none transition-all"
                    value={formData.ownerName} onChange={e => setFormData({...formData, ownerName: e.target.value})} />
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-sm font-bold text-gray-500 uppercase px-1">ফোন নম্বর</label>
                <input required type="tel" className="w-full p-4 rounded-2xl bg-gray-50 border-2 border-transparent focus:border-amber-500 outline-none transition-all"
                  value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-bold text-gray-500 uppercase px-1">ঠিকানা</label>
                <textarea required rows={3} className="w-full p-4 rounded-2xl bg-gray-50 border-2 border-transparent focus:border-amber-500 outline-none transition-all resize-none"
                  value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})} />
              </div>
              <div className="flex gap-4 pt-4">
                <button type="button" onClick={() => setShowForm(false)} className="flex-1 py-4 rounded-2xl border-2 border-gray-100 text-gray-500 font-bold hover:bg-gray-50 transition-all">বাতিল</button>
                <button type="submit" className="flex-1 py-4 rounded-2xl bg-amber-800 text-white font-bold hover:bg-amber-900 transition-all shadow-lg">সংরক্ষণ করুন</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredCustomers.map(c => {
          const stats = getCustomerStats(c.id);
          return (
            <div key={c.id} className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 hover:border-amber-200 transition-all group">
              <div className="flex items-start justify-between mb-4">
                <div className="w-14 h-14 bg-amber-100 rounded-2xl flex items-center justify-center text-amber-700">
                  <Store className="w-8 h-8" />
                </div>
                <button onClick={() => startEdit(c)} className="p-2 bg-gray-50 text-gray-400 rounded-xl opacity-0 group-hover:opacity-100 transition-all hover:text-amber-700 hover:bg-amber-50">
                  <Edit2 className="w-5 h-5" />
                </button>
              </div>
              
              <h4 className="text-xl font-black text-gray-900 mb-1">{c.shopName}</h4>
              <p className="text-gray-500 font-medium flex items-center gap-2 mb-4">
                <User className="w-4 h-4" /> {c.ownerName}
              </p>
              
              <div className="space-y-3 mb-6">
                <div className="flex items-center gap-3 text-sm text-gray-600 bg-gray-50 p-3 rounded-xl">
                  <Phone className="w-4 h-4 text-amber-600" /> {c.phone}
                </div>
                <div className="flex items-center gap-3 text-sm text-gray-600 bg-gray-50 p-3 rounded-xl">
                  <MapPin className="w-4 h-4 text-amber-600" /> {c.address}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-4 border-t border-gray-50">
                <div className="text-center">
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">মোট ক্রয়</p>
                  <p className="text-lg font-black text-gray-800">৳{stats.totalPurchase}</p>
                </div>
                <div className="text-center">
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">মোট বকেয়া</p>
                  <p className={`text-lg font-black ${stats.totalDue > 0 ? 'text-red-600' : 'text-green-600'}`}>৳{stats.totalDue}</p>
                </div>
              </div>
              
              <button 
                onClick={() => setSelectedCustomer(c)}
                className="w-full mt-6 py-3 rounded-2xl bg-amber-50 text-amber-800 font-bold hover:bg-amber-100 transition-all"
              >
                বিস্তারিত দেখুন
              </button>
            </div>
          );
        })}
      </div>

      {selectedCustomer && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-[110] p-4 backdrop-blur-sm">
          <div className="bg-white rounded-3xl w-full max-w-2xl shadow-2xl max-h-[90vh] flex flex-col overflow-hidden">
            <div className="p-8 border-b border-gray-100 flex items-center justify-between">
              <div>
                <h3 className="text-2xl font-black text-gray-900">{selectedCustomer.shopName}</h3>
                <p className="text-gray-500 font-bold">মালিক: {selectedCustomer.ownerName}</p>
              </div>
              <button onClick={() => setSelectedCustomer(null)} className="p-2 hover:bg-gray-100 rounded-full">
                <X className="w-6 h-6 text-gray-400" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-8 space-y-6">
              <div className="grid grid-cols-3 gap-4">
                <div className="p-6 bg-blue-50 rounded-3xl text-center">
                  <p className="text-xs font-bold text-blue-600 uppercase mb-2">অর্ডার সংখ্যা</p>
                  <p className="text-2xl font-black text-blue-900">{getCustomerStats(selectedCustomer.id).count}</p>
                </div>
                <div className="p-6 bg-green-50 rounded-3xl text-center">
                  <p className="text-xs font-bold text-green-600 uppercase mb-2">মোট ক্রয়</p>
                  <p className="text-2xl font-black text-green-900">৳{getCustomerStats(selectedCustomer.id).totalPurchase}</p>
                </div>
                <div className="p-6 bg-red-50 rounded-3xl text-center">
                  <p className="text-xs font-bold text-red-600 uppercase mb-2">বকেয়া</p>
                  <p className="text-2xl font-black text-red-900">৳{getCustomerStats(selectedCustomer.id).totalDue}</p>
                </div>
              </div>
              
              <h4 className="text-lg font-black text-gray-800 mt-8">অর্ডার হিস্ট্রি</h4>
              <div className="space-y-4">
                {sales.filter(s => s.customerId === selectedCustomer.id).map(sale => (
                  <div key={sale.id} className="flex items-center justify-between p-5 bg-gray-50 rounded-2xl">
                    <div>
                      <p className="font-bold text-gray-900">{sale.date}</p>
                      <p className="text-sm text-gray-500">{sale.items.length} পন্য</p>
                    </div>
                    <div className="text-right">
                      <p className="font-black text-gray-900 text-lg">৳{sale.totalAmount}</p>
                      <span className={`text-[10px] font-bold px-2 py-1 rounded-full uppercase ${sale.status === 'Paid' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                        {sale.status === 'Paid' ? 'পরিশোধিত' : 'বাকি'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Customers;
