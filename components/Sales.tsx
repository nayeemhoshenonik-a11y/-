
import React, { useState, useMemo } from 'react';
import { Sale, Product, Customer, SaleItem, Category } from '../types';
import { 
  Plus, 
  ShoppingBag, 
  Store, 
  Search, 
  Trash2, 
  ShoppingCart, 
  CheckCircle, 
  CreditCard, 
  ChevronRight, 
  AlertCircle,
  Clock,
  X,
  History,
  FileText,
  TrendingUp,
  PackagePlus,
  Edit2,
  UserPlus,
  Layers,
  Scale,
  Filter
} from 'lucide-react';

interface Props {
  sales: Sale[];
  products: Product[];
  customers: Customer[];
  onAddSale: (s: Sale) => void;
  onAddCustomer: (c: Customer) => void;
}

const Sales: React.FC<Props> = ({ sales, products, customers, onAddSale, onAddCustomer }) => {
  const [activeTab, setActiveTab] = useState<'create' | 'pending' | 'history'>('create');
  const [selectedCustomerId, setSelectedCustomerId] = useState('');
  const [cart, setCart] = useState<SaleItem[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<Category | 'সব'>('সব');
  
  const [pendingOrders, setPendingOrders] = useState<Sale[]>([]);
  const [confirmingOrder, setConfirmingOrder] = useState<Sale | null>(null);
  const [paymentType, setPaymentType] = useState<'Full' | 'Partial' | 'Due'>('Full');
  const [manualPaidAmount, setManualPaidAmount] = useState<string>('');
  
  const [showQuickCustomer, setShowQuickCustomer] = useState(false);
  const [quickCustData, setQuickCustData] = useState({ shopName: '', ownerName: '', phone: '', address: '' });

  const handleQuickCustomerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newCustomer: Customer = {
      id: `CUST-${Date.now()}`,
      shopName: quickCustData.shopName,
      ownerName: quickCustData.ownerName,
      phone: quickCustData.phone,
      address: quickCustData.address,
      totalPurchase: 0,
      totalDue: 0
    };
    onAddCustomer(newCustomer);
    setSelectedCustomerId(newCustomer.id);
    setShowQuickCustomer(false);
    setQuickCustData({ shopName: '', ownerName: '', phone: '', address: '' });
  };

  // Logic: Only show 'Running' assets and exclude internal categories like 'যন্ত্রপাতি', 'প্যাকেজিং', 'কাঁচামাল' by default
  const filteredProducts = useMemo(() => {
    return products.filter(p => {
      const isSellable = p.capitalType === 'Running' && (p.category === 'মসলা' || p.category === 'চিপস');
      const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = selectedCategory === 'সব' || p.category === selectedCategory;
      return isSellable && matchesSearch && matchesCategory;
    });
  }, [products, searchTerm, selectedCategory]);

  const selectedCustomer = customers.find(c => c.id === selectedCustomerId);

  const cartTotal = useMemo(() => cart.reduce((sum, item) => sum + (item.salePrice * item.quantity), 0), [cart]);
  
  const expectedProfit = useMemo(() => {
    return cart.reduce((sum, item) => sum + ((item.salePrice - item.costPrice) * item.quantity), 0);
  }, [cart]);

  const addToCart = (product: Product) => {
    const existing = cart.find(item => item.productId === product.id);
    if (existing) {
      const newQty = existing.quantity + 1;
      setCart(cart.map(item => item.productId === product.id ? { ...item, quantity: newQty, displayQuantity: item.unitType === 'main' ? newQty / (product.conversionRate || 1) : newQty } : item));
    } else {
      setCart([...cart, { 
        productId: product.id, 
        productName: product.name, 
        quantity: 1, 
        displayQuantity: 1,
        unitType: product.subUnit ? 'sub' : 'main',
        costPrice: product.costPrice,
        salePrice: product.sellingPrice 
      }]);
    }
  };

  const updateCartItemUnit = (productId: string, unitType: 'main' | 'sub') => {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    setCart(cart.map(item => {
      if (item.productId === productId) {
        const rate = product.conversionRate || 1;
        let newQty = item.quantity;
        let newDisplay = item.displayQuantity;

        if (unitType === 'main' && item.unitType === 'sub') {
          newDisplay = Math.ceil(item.quantity / rate);
          newQty = newDisplay * rate;
        } else if (unitType === 'sub' && item.unitType === 'main') {
          newDisplay = item.quantity;
          newQty = item.quantity;
        }

        return { ...item, unitType, quantity: newQty, displayQuantity: newDisplay };
      }
      return item;
    }));
  };

  const updateCartItemQuantity = (productId: string, val: number) => {
    const product = products.find(p => p.id === productId);
    setCart(cart.map(item => {
      if (item.productId === productId) {
        const rate = (product?.conversionRate || 1);
        const newQty = item.unitType === 'main' ? val * rate : val;
        return { ...item, displayQuantity: val, quantity: newQty };
      }
      return item;
    }));
  };

  const removeFromCart = (productId: string) => {
    setCart(cart.filter(item => item.productId !== productId));
  };

  const updateCartItem = (productId: string, updates: Partial<SaleItem>) => {
    setCart(cart.map(item => item.productId === productId ? { ...item, ...updates } : item));
  };

  const handleCreateOrder = () => {
    if (!selectedCustomerId || cart.length === 0) return;
    const newPendingOrder: Sale = {
      id: `ORD-${Date.now().toString().slice(-6)}`,
      customerId: selectedCustomerId,
      shopName: selectedCustomer?.shopName || 'Unknown',
      items: [...cart],
      totalAmount: cartTotal,
      paidAmount: 0,
      date: new Date().toISOString().split('T')[0],
      status: 'Pending',
      createdBy: ''
    };
    setPendingOrders([newPendingOrder, ...pendingOrders]);
    setCart([]);
    setSelectedCustomerId('');
    setActiveTab('pending');
  };

  const finalizeOrder = () => {
    if (!confirmingOrder) return;
    let paid = paymentType === 'Full' ? confirmingOrder.totalAmount : (paymentType === 'Due' ? 0 : Number(manualPaidAmount));
    const finalizedOrder: Sale = {
      ...confirmingOrder,
      paidAmount: paid,
      status: paid >= confirmingOrder.totalAmount ? 'Paid' : 'Due'
    };
    onAddSale(finalizedOrder);
    setPendingOrders(pendingOrders.filter(o => o.id !== confirmingOrder.id));
    setConfirmingOrder(null);
    setActiveTab('history');
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto font-['Hind_Siliguri']">
      <div className="flex bg-white/50 backdrop-blur-md p-1.5 rounded-2xl shadow-sm border border-slate-200 w-fit">
        <button onClick={() => setActiveTab('create')} className={`px-8 py-3.5 rounded-xl font-black transition-all duration-300 ${activeTab === 'create' ? 'bg-[#2d1a11] text-white shadow-lg' : 'text-slate-500 hover:bg-slate-100'}`}>অর্ডার তৈরি</button>
        <button onClick={() => setActiveTab('pending')} className={`px-8 py-3.5 rounded-xl font-black transition-all duration-300 ${activeTab === 'pending' ? 'bg-[#2d1a11] text-white shadow-lg' : 'text-slate-500 hover:bg-slate-100'}`}>পেন্ডিং খাতা ({pendingOrders.length})</button>
        <button onClick={() => setActiveTab('history')} className={`px-8 py-3.5 rounded-xl font-black transition-all duration-300 ${activeTab === 'history' ? 'bg-[#2d1a11] text-white shadow-lg' : 'text-slate-500 hover:bg-slate-100'}`}>পুরাতন বিক্রয়</button>
      </div>

      {activeTab === 'create' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white p-8 rounded-[32px] border border-slate-100 shadow-sm relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:scale-110 transition-transform">
                 <Store className="w-24 h-24 text-amber-900" />
              </div>
              <div className="relative z-10">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-xl font-black text-slate-800 flex items-center gap-3">
                    <UserPlus className="w-6 h-6 text-amber-700" /> কাস্টমার সিলেক্ট করুন
                  </h3>
                  <button onClick={() => setShowQuickCustomer(true)} className="text-amber-800 font-black text-xs uppercase tracking-widest bg-amber-50 px-4 py-2 rounded-xl border border-amber-100 hover:bg-amber-100 transition-colors">দ্রুত এড</button>
                </div>
                <select className="w-full p-5 rounded-2xl bg-slate-50 border-2 border-transparent focus:border-amber-700 font-black text-lg outline-none transition-all appearance-none cursor-pointer"
                  value={selectedCustomerId} onChange={(e) => setSelectedCustomerId(e.target.value)}>
                  <option value="">-- মার্কেট থেকে দোকান নির্বাচন করুন --</option>
                  {customers.map(c => <option key={c.id} value={c.id}>{c.shopName} — {c.ownerName}</option>)}
                </select>
              </div>
            </div>

            <div className="bg-white p-8 rounded-[32px] border border-slate-100 shadow-sm">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
                <h3 className="text-xl font-black text-slate-800 flex items-center gap-3">
                   <Layers className="w-6 h-6 text-amber-700" /> আইটেম নির্বাচন
                </h3>
                <div className="flex flex-wrap gap-2">
                  {['সব', 'মসলা', 'চিপস'].map(cat => (
                    <button 
                      key={cat}
                      onClick={() => setSelectedCategory(cat as any)}
                      className={`px-4 py-2 rounded-xl text-xs font-black transition-all border ${selectedCategory === cat ? 'bg-amber-700 text-white border-amber-700 shadow-lg' : 'bg-slate-50 text-slate-400 border-slate-100 hover:bg-slate-100'}`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mb-6 relative">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
                  <input type="text" placeholder="পণ্যের নাম লিখে খুঁজুন..." className="w-full pl-12 pr-6 py-4 rounded-2xl bg-slate-50 outline-none font-black text-slate-700 border-2 border-transparent focus:border-amber-700 transition-all shadow-inner"
                    value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-h-[480px] overflow-y-auto pr-2 custom-scrollbar">
                {filteredProducts.length === 0 ? (
                  <div className="col-span-full py-20 text-center bg-slate-50 rounded-3xl border-2 border-dashed border-slate-100">
                    <p className="text-slate-400 font-bold">এই ক্যাটাগরিতে কোনো বিক্রয়যোগ্য পণ্য নেই</p>
                  </div>
                ) : (
                  filteredProducts.map(p => (
                    <div key={p.id} className="p-6 bg-slate-50 rounded-[24px] border border-slate-100 hover:border-amber-300 hover:bg-white hover:shadow-xl hover:shadow-amber-900/5 transition-all group cursor-pointer" onClick={() => addToCart(p)}>
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <p className="font-black text-slate-900 text-lg mb-1 leading-tight">{p.name}</p>
                          <div className="flex items-center gap-2 mb-2">
                             <span className="text-[10px] font-black uppercase text-amber-700 bg-amber-50 px-2 py-0.5 rounded">{p.category}</span>
                          </div>
                          <p className="text-xs text-green-700 font-black">দর: ৳{p.sellingPrice}/{p.subUnit || p.unit}</p>
                          <p className="text-[10px] text-slate-400 font-bold mt-1">
                            স্টক: {p.conversionRate && p.conversionRate > 1 
                              ? `${Math.floor(p.stock/p.conversionRate)} ${p.unit} ${Math.round(p.stock%p.conversionRate)} ${p.subUnit}`
                              : `${p.stock} ${p.unit}`}
                          </p>
                        </div>
                        <div className="p-3 bg-white rounded-xl shadow-sm text-amber-700 group-hover:bg-[#2d1a11] group-hover:text-white transition-all">
                          <Plus className="w-5 h-5" />
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          <div className="bg-white p-8 rounded-[40px] shadow-2xl shadow-slate-200 border border-slate-100 flex flex-col h-fit sticky top-8 border-t-8 border-t-[#2d1a11]">
            <h3 className="text-2xl font-black text-slate-900 mb-8 flex items-center gap-3"><ShoppingCart className="w-7 h-7 text-amber-700" /> ফাইনাল মেমো</h3>
            
            <div className="space-y-5 mb-8 flex-1 overflow-y-auto max-h-[450px] pr-2 custom-scrollbar">
              {cart.length === 0 ? (
                <div className="py-20 text-center flex flex-col items-center gap-4">
                   <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center">
                      <ShoppingCart className="w-8 h-8 text-slate-200" />
                   </div>
                   <p className="text-slate-300 font-black uppercase tracking-[0.2em] text-xs">কার্ট বর্তমানে খালি</p>
                </div>
              ) : (
                cart.map(item => {
                  const product = products.find(p => p.id === item.productId);
                  return (
                    <div key={item.productId} className="p-6 bg-slate-50 rounded-[28px] space-y-5 border border-slate-100 hover:bg-white transition-all">
                      <div className="flex justify-between items-start gap-4">
                        <h4 className="font-black text-slate-900 leading-tight">{item.productName}</h4>
                        <button onClick={() => removeFromCart(item.productId)} className="text-slate-300 hover:text-red-500 transition-colors"><X className="w-5 h-5" /></button>
                      </div>
                      
                      {product?.subUnit && (
                        <div className="flex gap-2 p-1 bg-slate-200/50 rounded-xl">
                          <button onClick={() => updateCartItemUnit(item.productId, 'main')} className={`flex-1 py-2 text-[10px] font-black rounded-lg transition-all ${item.unitType === 'main' ? 'bg-[#2d1a11] text-white shadow-md' : 'text-slate-500'}`}>{product.unit}</button>
                          <button onClick={() => updateCartItemUnit(item.productId, 'sub')} className={`flex-1 py-2 text-[10px] font-black rounded-lg transition-all ${item.unitType === 'sub' ? 'bg-[#2d1a11] text-white shadow-md' : 'text-slate-500'}`}>{product.subUnit}</button>
                        </div>
                      )}

                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <label className="text-[9px] text-slate-400 font-black uppercase tracking-widest block ml-2">পরিমাণ</label>
                          <div className="relative">
                            <input type="number" step="any" className="w-full p-4 bg-white rounded-2xl font-black text-slate-800 border-2 border-transparent focus:border-amber-700 outline-none shadow-sm" 
                              value={item.displayQuantity} 
                              onChange={(e) => updateCartItemQuantity(item.productId, Number(e.target.value))} />
                          </div>
                        </div>
                        <div className="space-y-1">
                          <label className="text-[9px] text-slate-400 font-black uppercase tracking-widest block text-right mr-2">দর (৳)</label>
                          <input type="number" className="w-full p-4 bg-white rounded-2xl font-black text-amber-900 text-right border-2 border-transparent focus:border-amber-700 outline-none shadow-sm"
                            value={item.unitType === 'main' ? (item.salePrice * (product?.conversionRate || 1)) : item.salePrice} 
                            onChange={(e) => {
                              const newPrice = Number(e.target.value);
                              const pricePerSmall = item.unitType === 'main' ? newPrice / (product?.conversionRate || 1) : newPrice;
                              updateCartItem(item.productId, { salePrice: pricePerSmall });
                            }} 
                          />
                        </div>
                      </div>
                      <div className="flex justify-between items-center px-2">
                         <span className="text-[10px] text-slate-400 font-bold">আইটেম সাব-টোটাল:</span>
                         <span className="text-sm font-black text-slate-900">৳{(item.salePrice * item.quantity).toFixed(2)}</span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {cart.length > 0 && (
              <div className="pt-8 border-t border-slate-100 space-y-5">
                <div className="bg-green-50/50 p-5 rounded-3xl border border-green-100 flex items-center justify-between text-green-800">
                  <div className="flex items-center gap-3">
                    <div className="bg-green-600 text-white p-2 rounded-xl"><TrendingUp className="w-5 h-5" /></div>
                    <span className="text-xs font-black uppercase tracking-widest">নিট লাভ</span>
                  </div>
                  <span className="text-2xl font-black">৳{Math.round(expectedProfit).toLocaleString()}</span>
                </div>
                <div className="flex justify-between items-end mb-2">
                   <span className="text-slate-400 font-black text-[10px] uppercase tracking-[0.3em]">সর্বমোট বিল</span>
                   <span className="text-5xl font-black text-slate-900 tracking-tighter">৳{Math.round(cartTotal).toLocaleString()}</span>
                </div>
                <button onClick={handleCreateOrder} disabled={!selectedCustomerId} className="w-full py-6 rounded-[28px] bg-[#2d1a11] text-white font-black text-xl hover:bg-black transition-all shadow-2xl shadow-slate-300 disabled:opacity-50 active:scale-95 flex items-center justify-center gap-3">
                  <CheckCircle className="w-6 h-6" /> অর্ডার সাবমিট
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {showQuickCustomer && (
        <div className="fixed inset-0 bg-slate-900/60 flex items-center justify-center z-[250] p-4 backdrop-blur-md">
          <div className="bg-white rounded-[40px] p-10 w-full max-w-md shadow-2xl border border-slate-100 animate-in zoom-in duration-300">
            <div className="flex justify-between items-center mb-10">
               <h3 className="text-3xl font-black text-slate-900">নতুন কাস্টমার</h3>
               <button onClick={() => setShowQuickCustomer(false)} className="p-3 bg-slate-100 rounded-full hover:bg-slate-200 transition-colors"><X className="text-slate-500" /></button>
            </div>
            <form onSubmit={handleQuickCustomerSubmit} className="space-y-5">
              <input required placeholder="দোকানের নাম" className="w-full p-5 rounded-2xl bg-slate-50 font-black outline-none border-2 border-transparent focus:border-amber-700 transition-all" value={quickCustData.shopName} onChange={e => setQuickCustData({...quickCustData, shopName: e.target.value})} />
              <input required placeholder="মালিকের নাম" className="w-full p-5 rounded-2xl bg-slate-50 font-black outline-none border-2 border-transparent focus:border-amber-700 transition-all" value={quickCustData.ownerName} onChange={e => setQuickCustData({...quickCustData, ownerName: e.target.value})} />
              <input required placeholder="ফোন নম্বর" type="tel" className="w-full p-5 rounded-2xl bg-slate-50 font-black outline-none border-2 border-transparent focus:border-amber-700 transition-all" value={quickCustData.phone} onChange={e => setQuickCustData({...quickCustData, phone: e.target.value})} />
              <textarea required placeholder="ঠিকানা" className="w-full p-5 rounded-2xl bg-slate-50 font-black outline-none border-2 border-transparent focus:border-amber-700 transition-all resize-none" rows={3} value={quickCustData.address} onChange={e => setQuickCustData({...quickCustData, address: e.target.value})} />
              <button type="submit" className="w-full py-5 rounded-2xl bg-amber-800 text-white font-black shadow-xl shadow-amber-900/20 hover:bg-amber-900 transition-all text-lg">সংরক্ষণ করুন</button>
            </form>
          </div>
        </div>
      )}

      {activeTab === 'pending' && (
        <div className="space-y-6 max-w-5xl mx-auto">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-3xl font-black text-slate-900 flex items-center gap-4">
               <div className="w-12 h-12 bg-amber-100 text-amber-700 rounded-2xl flex items-center justify-center"><Clock className="w-7 h-7" /></div>
               পেন্ডিং ডেলিভারি ({pendingOrders.length})
            </h3>
          </div>
          {pendingOrders.length === 0 ? (
            <div className="bg-white p-20 rounded-[40px] text-center border-2 border-dashed border-slate-100 flex flex-col items-center gap-6">
               <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center">
                  <FileText className="w-10 h-10 text-slate-200" />
               </div>
               <p className="text-slate-400 font-black text-xl">বর্তমানে কোনো পেন্ডিং অর্ডার নেই</p>
            </div>
          ) : (
            pendingOrders.map(order => (
              <div key={order.id} className="bg-white p-8 rounded-[40px] shadow-sm border border-slate-100 flex flex-col md:flex-row justify-between items-center gap-8 hover:shadow-xl hover:shadow-slate-200/50 transition-all border-l-8 border-l-amber-600">
                <div className="flex-1">
                   <p className="text-[10px] font-black text-amber-600 uppercase tracking-[0.3em] mb-1">Memo: {order.id}</p>
                   <h4 className="text-3xl font-black text-slate-900 mb-1">{order.shopName}</h4>
                   <p className="text-sm font-bold text-slate-400 flex items-center gap-2"><Clock className="w-4 h-4" /> {order.date} • {order.items.length}টি আইটেম</p>
                </div>
                <div className="flex items-center gap-12 text-right w-full md:w-auto">
                  <div className="flex-1 md:flex-none">
                     <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-1">মোট বিল</p>
                     <p className="text-4xl font-black text-slate-900 tracking-tighter">৳{Math.round(order.totalAmount).toLocaleString()}</p>
                  </div>
                  <button onClick={() => setConfirmingOrder(order)} className="bg-green-600 text-white px-12 py-5 rounded-[24px] font-black shadow-xl shadow-green-900/10 hover:bg-green-700 active:scale-95 transition-all text-lg flex items-center gap-3">
                     <CreditCard className="w-6 h-6" /> টাকা রিসিভ করুন
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === 'history' && (
        <div className="space-y-6 max-w-5xl mx-auto">
          <div className="bg-white p-10 rounded-[48px] shadow-sm border border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-8 mb-10">
             <div>
                <h3 className="text-4xl font-black text-slate-900 mb-2">বিক্রয় আর্কাইভ</h3>
                <p className="text-slate-400 font-bold">আপনার ব্যবসার প্রতিটি মেমো এখানে সংরক্ষিত আছে।</p>
             </div>
             <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100 flex items-center gap-6">
                <div className="text-right">
                   <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">মোট বিক্রয়</p>
                   <p className="text-3xl font-black text-slate-900">৳{Math.round(sales.reduce((s, o) => s + o.totalAmount, 0)).toLocaleString()}</p>
                </div>
                <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center shadow-sm text-green-600">
                   <TrendingUp className="w-8 h-8" />
                </div>
             </div>
          </div>
          <div className="space-y-4">
            {sales.map(sale => (
              <div key={sale.id} className="bg-white p-6 rounded-[32px] shadow-sm border border-slate-100 flex items-center justify-between group hover:bg-slate-50 transition-all">
                <div className="flex items-center gap-6">
                  <div className={`w-16 h-16 rounded-[24px] flex items-center justify-center shadow-inner ${sale.status === 'Paid' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                    {sale.status === 'Paid' ? <CheckCircle className="w-8 h-8" /> : <Clock className="w-8 h-8" />}
                  </div>
                  <div>
                    <h4 className="text-xl font-black text-slate-900 group-hover:text-amber-900 transition-colors">{sale.shopName}</h4>
                    <p className="text-xs font-bold text-slate-400">{sale.date} • {sale.createdBy} এর দ্বারা এন্ট্রি</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-black text-slate-900 tracking-tight">৳{Math.round(sale.totalAmount).toLocaleString()}</p>
                  <p className={`text-[10px] font-black uppercase tracking-[0.2em] mt-1 ${sale.status === 'Paid' ? 'text-green-600' : 'text-red-600'}`}>{sale.status === 'Paid' ? 'Paid Full' : 'Outstanding'}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {confirmingOrder && (
        <div className="fixed inset-0 bg-slate-900/80 flex items-center justify-center z-[250] p-4 backdrop-blur-lg">
          <div className="bg-white rounded-[48px] p-12 w-full max-w-xl shadow-2xl border border-slate-100 animate-in zoom-in duration-300">
            <h3 className="text-3xl font-black text-center mb-10 text-slate-900">পেমেন্ট কালেকশন</h3>
            <div className="bg-slate-50 p-10 rounded-[40px] mb-10 flex flex-col items-center gap-2">
               <span className="text-slate-400 font-black text-xs uppercase tracking-[0.4em]">পেন্ডিং এমাউন্ট</span>
               <span className="text-6xl font-black text-slate-900 tracking-tighter">৳{Math.round(confirmingOrder.totalAmount).toLocaleString()}</span>
            </div>
            <div className="grid grid-cols-3 gap-4 mb-10">
              <button onClick={() => setPaymentType('Full')} className={`py-6 rounded-3xl font-black text-sm transition-all border-2 ${paymentType === 'Full' ? 'bg-[#2d1a11] border-[#2d1a11] text-white shadow-xl shadow-amber-900/20 scale-105' : 'bg-white border-slate-100 text-slate-400'}`}>পুরো নগদ</button>
              <button onClick={() => setPaymentType('Partial')} className={`py-6 rounded-3xl font-black text-sm transition-all border-2 ${paymentType === 'Partial' ? 'bg-[#2d1a11] border-[#2d1a11] text-white shadow-xl shadow-amber-900/20 scale-105' : 'bg-white border-slate-100 text-slate-400'}`}>আংশিক জমা</button>
              <button onClick={() => setPaymentType('Due')} className={`py-6 rounded-3xl font-black text-sm transition-all border-2 ${paymentType === 'Due' ? 'bg-[#2d1a11] border-[#2d1a11] text-white shadow-xl shadow-amber-900/20 scale-105' : 'bg-white border-slate-100 text-slate-400'}`}>পুরো বকেয়া</button>
            </div>
            {paymentType === 'Partial' && (
               <div className="mb-10 animate-in slide-in-from-top-4">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 block ml-4">জমার পরিমাণ (৳)</label>
                  <input type="number" className="w-full p-8 rounded-[32px] bg-slate-50 border-4 border-amber-600/20 focus:border-amber-600 outline-none text-4xl font-black text-slate-900 text-center transition-all" value={manualPaidAmount} onChange={(e) => setManualPaidAmount(e.target.value)} autoFocus />
               </div>
            )}
            <div className="flex gap-4">
               <button onClick={() => setConfirmingOrder(null)} className="flex-1 py-6 rounded-[28px] border-2 border-slate-100 font-black text-slate-400 hover:bg-slate-50 transition-all">বাতিল</button>
               <button onClick={finalizeOrder} className="flex-1 py-6 rounded-[28px] bg-green-600 text-white font-black text-xl hover:bg-green-700 shadow-xl shadow-green-900/10 transition-all active:scale-95">লেনদেন সম্পন্ন করুন</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Sales;
