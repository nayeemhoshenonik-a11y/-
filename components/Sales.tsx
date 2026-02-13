
import React, { useState, useMemo } from 'react';
import { Sale, Product, Customer, SaleItem } from '../types';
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
  Layers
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
  
  const [pendingOrders, setPendingOrders] = useState<Sale[]>([]);
  const [confirmingOrder, setConfirmingOrder] = useState<Sale | null>(null);
  const [paymentType, setPaymentType] = useState<'Full' | 'Partial' | 'Due'>('Full');
  const [manualPaidAmount, setManualPaidAmount] = useState<string>('');
  
  const [showQuickCustomer, setShowQuickCustomer] = useState(false);
  const [quickCustData, setQuickCustData] = useState({ shopName: '', ownerName: '', phone: '', address: '' });

  const filteredProducts = products.filter(p => 
    p.capitalType === 'Running' && p.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const selectedCustomer = customers.find(c => c.id === selectedCustomerId);

  // Cart total: quantity (smallest units) * salePrice (per smallest unit)
  const cartTotal = useMemo(() => cart.reduce((sum, item) => sum + (item.salePrice * item.quantity), 0), [cart]);
  
  const expectedProfit = useMemo(() => {
    return cart.reduce((sum, item) => sum + ((item.salePrice - item.costPrice) * item.quantity), 0);
  }, [cart]);

  const addToCart = (product: Product) => {
    const existing = cart.find(item => item.productId === product.id);
    if (existing) {
      // Add 1 sub-unit by default
      const newQty = existing.quantity + 1;
      setCart(cart.map(item => item.productId === product.id ? { ...item, quantity: newQty, displayQuantity: item.unitType === 'main' ? newQty / (product.conversionRate || 1) : newQty } : item));
    } else {
      setCart([...cart, { 
        productId: product.id, 
        productName: product.name, 
        quantity: 1, 
        displayQuantity: 1,
        unitType: 'sub', // Default to sub-unit if available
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
          // Switching from packet to sack
          newDisplay = Math.ceil(item.quantity / rate);
          newQty = newDisplay * rate;
        } else if (unitType === 'sub' && item.unitType === 'main') {
          // Switching from sack to packet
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

  const addCustomItem = () => {
    const customId = `custom-${Date.now()}`;
    setCart([...cart, { 
      productId: customId, 
      productName: 'নতুন পন্য', 
      quantity: 1, 
      displayQuantity: 1,
      unitType: 'sub',
      costPrice: 0,
      salePrice: 0
    }]);
  };

  const removeFromCart = (productId: string) => {
    setCart(cart.filter(item => item.productId !== productId));
  };

  const updateCartItem = (productId: string, updates: Partial<SaleItem>) => {
    setCart(cart.map(item => item.productId === productId ? { ...item, ...updates } : item));
  };

  const handleCreateOrder = () => {
    if (!selectedCustomerId || cart.length === 0) return;
    // Fix: Added createdBy to match the Sale interface. It will be updated by the App component.
    const newPendingOrder: Sale = {
      id: `P${Date.now()}`,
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

  const handleQuickCustomerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newId = `c${Date.now()}`;
    onAddCustomer({ id: newId, ...quickCustData });
    setSelectedCustomerId(newId);
    setShowQuickCustomer(false);
    setQuickCustData({ shopName: '', ownerName: '', phone: '', address: '' });
  };

  const finalizeOrder = () => {
    if (!confirmingOrder) return;
    let paid = paymentType === 'Full' ? confirmingOrder.totalAmount : (paymentType === 'Due' ? 0 : Number(manualPaidAmount));
    const finalizedOrder: Sale = {
      ...confirmingOrder,
      id: `S${Date.now()}`,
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
      <div className="flex bg-white p-2 rounded-2xl shadow-sm border border-gray-100 w-fit">
        <button onClick={() => setActiveTab('create')} className={`px-6 py-3 rounded-xl font-bold transition-all ${activeTab === 'create' ? 'bg-amber-800 text-white shadow-md' : 'text-gray-500'}`}>অর্ডার তৈরি</button>
        <button onClick={() => setActiveTab('pending')} className={`px-6 py-3 rounded-xl font-bold transition-all ${activeTab === 'pending' ? 'bg-amber-800 text-white shadow-md' : 'text-gray-500'}`}>পেন্ডিং ({pendingOrders.length})</button>
        <button onClick={() => setActiveTab('history')} className={`px-6 py-3 rounded-xl font-bold transition-all ${activeTab === 'history' ? 'bg-amber-800 text-white shadow-md' : 'text-gray-500'}`}>ইতিহাস</button>
      </div>

      {activeTab === 'create' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-black text-gray-800 flex items-center gap-2">
                  <Store className="w-5 h-5 text-amber-600" /> ক্রেতা নির্বাচন করুন
                </h3>
                <button onClick={() => setShowQuickCustomer(true)} className="text-amber-700 font-bold text-sm bg-amber-50 px-3 py-1.5 rounded-lg border border-amber-200"><UserPlus className="w-4 h-4" /> নতুন কাস্টমার</button>
              </div>
              <select className="w-full p-4 rounded-2xl bg-gray-50 border-2 border-transparent focus:border-amber-500 font-bold text-lg outline-none"
                value={selectedCustomerId} onChange={(e) => setSelectedCustomerId(e.target.value)}>
                <option value="">-- কাস্টমার বাছাই করুন --</option>
                {customers.map(c => <option key={c.id} value={c.id}>{c.shopName} ({c.ownerName})</option>)}
              </select>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                <h3 className="text-lg font-black text-gray-800">পণ্য নির্বাচন করুন</h3>
                <div className="flex gap-2">
                  <div className="relative">
                    <Search className="absolute left-3 top-3 text-gray-400 w-4 h-4" />
                    <input type="text" placeholder="স্টক খুঁজুন..." className="pl-10 p-2.5 rounded-xl bg-gray-50 outline-none font-bold w-48 md:w-64"
                      value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
                  </div>
                  <button onClick={addCustomItem} className="bg-amber-50 text-amber-800 px-4 py-2.5 rounded-xl font-bold border border-amber-200"><PackagePlus className="w-4 h-4" /></button>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-h-[500px] overflow-y-auto pr-2">
                {filteredProducts.map(p => (
                  <div key={p.id} className="p-4 bg-gray-50 rounded-2xl border-2 border-transparent hover:border-amber-200 flex justify-between items-center group transition-all">
                    <div>
                      <p className="font-bold text-gray-800">{p.name}</p>
                      <p className="text-xs text-green-700 font-black">বিক্রয় মূল্য: ৳{p.sellingPrice}/{p.subUnit || p.unit}</p>
                      <p className="text-[10px] text-gray-400 font-bold">
                        স্টক: {p.conversionRate && p.conversionRate > 1 
                          ? `${Math.floor(p.stock/p.conversionRate)} ${p.unit} ${Math.round(p.stock%p.conversionRate)} ${p.subUnit}`
                          : `${p.stock} ${p.unit}`}
                      </p>
                    </div>
                    <button onClick={() => addToCart(p)} className="p-3 bg-amber-800 text-white rounded-xl shadow-md"><Plus className="w-5 h-5" /></button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-3xl shadow-xl border border-gray-100 flex flex-col h-fit sticky top-8">
            <h3 className="text-xl font-black text-gray-800 mb-6 flex items-center gap-2"><ShoppingCart className="w-6 h-6 text-amber-600" /> অর্ডার কার্ট</h3>
            
            <div className="space-y-4 mb-6">
              {cart.length === 0 ? (
                <div className="py-10 text-center opacity-30 font-bold">কার্ট খালি</div>
              ) : (
                cart.map(item => {
                  const product = products.find(p => p.id === item.productId);
                  return (
                    <div key={item.productId} className="p-5 bg-gray-50 rounded-3xl space-y-4 border border-gray-100">
                      <div className="flex justify-between items-start gap-4">
                        <input type="text" className="w-full bg-transparent font-black text-gray-900 outline-none" value={item.productName} onChange={(e) => updateCartItem(item.productId, { productName: e.target.value })} />
                        <button onClick={() => removeFromCart(item.productId)} className="text-red-300"><Trash2 className="w-4 h-4" /></button>
                      </div>
                      
                      {product?.subUnit && (
                        <div className="flex gap-2 p-1 bg-white rounded-xl border border-gray-100">
                          <button onClick={() => updateCartItemUnit(item.productId, 'main')} className={`flex-1 py-2 text-xs font-black rounded-lg ${item.unitType === 'main' ? 'bg-amber-800 text-white' : 'text-gray-400'}`}>{product.unit}</button>
                          <button onClick={() => updateCartItemUnit(item.productId, 'sub')} className={`flex-1 py-2 text-xs font-black rounded-lg ${item.unitType === 'sub' ? 'bg-amber-800 text-white' : 'text-gray-400'}`}>{product.subUnit}</button>
                        </div>
                      )}

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="text-[9px] text-gray-400 font-bold uppercase block">পরিমাণ ({item.unitType === 'main' ? product?.unit : (product?.subUnit || product?.unit)})</label>
                          <input type="number" step="any" className="w-full p-2 bg-white rounded-xl font-black text-sm border border-gray-100 outline-none" value={item.displayQuantity} 
                            onChange={(e) => updateCartItemQuantity(item.productId, Number(e.target.value))} />
                        </div>
                        <div>
                          <label className="text-[9px] text-gray-400 font-bold uppercase block text-right">মূল্য (৳)</label>
                          <input type="number" className="w-full p-2 bg-white rounded-xl font-black text-amber-900 text-right border border-gray-100 outline-none"
                            value={item.unitType === 'main' ? (item.salePrice * (product?.conversionRate || 1)) : item.salePrice} 
                            onChange={(e) => {
                              const newPrice = Number(e.target.value);
                              const pricePerSmall = item.unitType === 'main' ? newPrice / (product?.conversionRate || 1) : newPrice;
                              updateCartItem(item.productId, { salePrice: pricePerSmall });
                            }} 
                          />
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {cart.length > 0 && (
              <div className="pt-6 border-t border-gray-100 space-y-4">
                <div className="p-4 bg-green-50 rounded-2xl flex items-center justify-between text-green-700">
                  <div className="flex items-center gap-2"><TrendingUp className="w-5 h-5" /><span className="text-sm font-black">সম্ভাব্য লাভ:</span></div>
                  <span className="text-xl font-black">৳{Math.round(expectedProfit)}</span>
                </div>
                <div className="flex justify-between items-center"><span className="text-gray-400 font-black text-xs uppercase">মোট বিল</span><span className="text-4xl font-black text-gray-900">৳{cartTotal}</span></div>
                <button onClick={handleCreateOrder} disabled={!selectedCustomerId} className="w-full py-5 rounded-2xl bg-amber-800 text-white font-black text-xl hover:bg-amber-900 shadow-xl disabled:opacity-50">অর্ডার সেভ করুন</button>
              </div>
            )}
          </div>
        </div>
      )}

      {showQuickCustomer && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-[250] p-4 backdrop-blur-md">
          <div className="bg-white rounded-[40px] p-8 w-full max-w-md shadow-2xl">
            <div className="flex justify-between mb-8"><h3 className="text-2xl font-black">নতুন কাস্টমার</h3><button onClick={() => setShowQuickCustomer(false)}><X className="text-gray-400" /></button></div>
            <form onSubmit={handleQuickCustomerSubmit} className="space-y-4">
              <input required placeholder="দোকানের নাম" className="w-full p-4 rounded-2xl bg-gray-50 font-bold outline-none" value={quickCustData.shopName} onChange={e => setQuickCustData({...quickCustData, shopName: e.target.value})} />
              <input required placeholder="মালিকের নাম" className="w-full p-4 rounded-2xl bg-gray-50 font-bold outline-none" value={quickCustData.ownerName} onChange={e => setQuickCustData({...quickCustData, ownerName: e.target.value})} />
              <input required placeholder="ফোন" type="tel" className="w-full p-4 rounded-2xl bg-gray-50 font-bold outline-none" value={quickCustData.phone} onChange={e => setQuickCustData({...quickCustData, phone: e.target.value})} />
              <input required placeholder="ঠিকানা" className="w-full p-4 rounded-2xl bg-gray-50 font-bold outline-none" value={quickCustData.address} onChange={e => setQuickCustData({...quickCustData, address: e.target.value})} />
              <button type="submit" className="w-full py-4 rounded-2xl bg-amber-800 text-white font-black shadow-lg">সেভ করুন</button>
            </form>
          </div>
        </div>
      )}

      {activeTab === 'pending' && (
        <div className="space-y-4">
          <h3 className="text-2xl font-black text-gray-800">পেন্ডিং অর্ডারসমূহ ({pendingOrders.length})</h3>
          {pendingOrders.map(order => (
            <div key={order.id} className="bg-white p-8 rounded-[32px] shadow-sm border border-gray-100 flex justify-between items-center">
              <div><h4 className="text-2xl font-black text-gray-900">{order.shopName}</h4><p className="text-sm font-bold text-gray-400">{order.date}</p></div>
              <div className="flex items-center gap-8 text-right">
                <div><p className="text-3xl font-black">৳{order.totalAmount}</p></div>
                <button onClick={() => setConfirmingOrder(order)} className="bg-green-600 text-white px-10 py-5 rounded-2xl font-black shadow-xl">নিশ্চিত করুন</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'history' && (
        <div className="space-y-4">
          <h3 className="text-2xl font-black text-gray-800">বিক্রয় ইতিহাস</h3>
          {sales.map(sale => (
            <div key={sale.id} className="bg-white p-6 rounded-[32px] shadow-sm border border-gray-100 flex items-center justify-between">
              <div className="flex items-center gap-6">
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${sale.status === 'Paid' ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'}`}><CheckCircle className="w-7 h-7" /></div>
                <div><h4 className="text-xl font-black text-gray-900">{sale.shopName}</h4><p className="text-xs font-bold text-gray-400">{sale.date}</p></div>
              </div>
              <div className="text-right">
                <p className="text-2xl font-black">৳{sale.totalAmount}</p>
                <p className={`text-[10px] font-black uppercase tracking-widest ${sale.status === 'Paid' ? 'text-green-600' : 'text-red-600'}`}>{sale.status === 'Paid' ? 'পরিশোধিত' : 'বকেয়া'}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {confirmingOrder && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-[200] p-4 backdrop-blur-md">
          <div className="bg-white rounded-[40px] p-10 w-full max-w-lg shadow-2xl">
            <h3 className="text-2xl font-black text-center mb-8">পেমেন্ট নিশ্চিত করুন</h3>
            <div className="bg-gray-50 p-8 rounded-[32px] mb-8 flex justify-between items-center"><span className="text-gray-500 font-bold text-lg">মোট বিল</span><span className="text-4xl font-black text-gray-900">৳{confirmingOrder.totalAmount}</span></div>
            <div className="grid grid-cols-3 gap-3 mb-8">
              <button onClick={() => setPaymentType('Full')} className={`py-5 rounded-2xl font-black border-2 ${paymentType === 'Full' ? 'bg-amber-800 text-white' : 'bg-white'}`}>পুরো টাকা</button>
              <button onClick={() => setPaymentType('Partial')} className={`py-5 rounded-2xl font-black border-2 ${paymentType === 'Partial' ? 'bg-amber-800 text-white' : 'bg-white'}`}>আংশিক</button>
              <button onClick={() => setPaymentType('Due')} className={`py-5 rounded-2xl font-black border-2 ${paymentType === 'Due' ? 'bg-amber-800 text-white' : 'bg-white'}`}>পুরো বাকি</button>
            </div>
            {paymentType === 'Partial' && <input type="number" className="w-full p-6 rounded-2xl bg-gray-50 border-2 border-amber-500 mb-8 text-2xl font-black" value={manualPaidAmount} onChange={(e) => setManualPaidAmount(e.target.value)} />}
            <div className="flex gap-4"><button onClick={() => setConfirmingOrder(null)} className="flex-1 py-5 rounded-2xl border-2 font-black text-gray-400">বাতিল</button><button onClick={finalizeOrder} className="flex-1 py-5 rounded-2xl bg-[#4a2c1d] text-white font-black">কনফার্ম</button></div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Sales;
