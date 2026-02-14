
import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  Package, 
  ShoppingCart, 
  Wallet, 
  BrainCircuit, 
  Users,
  Menu, 
  X,
  Settings,
  ArrowRightLeft,
  LogOut,
  User as UserIcon,
  MapPin,
  Wifi,
  WifiOff,
  Database,
  ShieldCheck,
  HardDrive
} from 'lucide-react';
import { Product, Sale, Transaction, Customer, User } from './types';
import Dashboard from './components/Dashboard';
import Inventory from './components/Inventory';
import Sales from './components/Sales';
import DailyLedger from './components/DailyLedger';
import AIAdvisor from './components/AIAdvisor';
import Customers from './components/Customers';
import Login from './components/Login';
import * as DB from './services/dbService';

// Updated Business Data: Cost Price is now lower than Retail (Selling) Price to reflect profit
const initialProducts: Product[] = [
  // স্টক চলতি পুঁজি (Running Capital) - Retail prices from image used as SellingPrice
  { id: 'PRD-001', name: 'মরিচ (২) পুরাতন', category: 'মসলা', unit: 'কেজি', stock: 42.7, costPrice: 250, sellingPrice: 290, capitalType: 'Running' },
  { id: 'PRD-002', name: 'মরিচ (১) পুরাতন', category: 'মসলা', unit: 'কেজি', stock: 7, costPrice: 250, sellingPrice: 290, capitalType: 'Running' },
  { id: 'PRD-003', name: 'মরিচ নতুন', category: 'মসলা', unit: 'কেজি', stock: 149, costPrice: 245, sellingPrice: 285, capitalType: 'Running' },
  { id: 'PRD-004', name: 'হলুদ', category: 'মসলা', unit: 'কেজি', stock: 128, costPrice: 200, sellingPrice: 236, capitalType: 'Running' },
  { id: 'PRD-005', name: 'ধনিয়া', category: 'মসলা', unit: 'কেজি', stock: 1, costPrice: 170, sellingPrice: 200, capitalType: 'Running' },
  { id: 'PRD-006', name: 'গরম মসলা', category: 'মসলা', unit: 'কেজি', stock: 4.7, costPrice: 650, sellingPrice: 800, capitalType: 'Running' },
  { id: 'PRD-007', name: 'সোয়াব ছোট পলি', category: 'প্যাকেজিং', unit: 'কেজি', stock: 22.4, costPrice: 220, sellingPrice: 250, capitalType: 'Running' },
  { id: 'PRD-008', name: 'সোয়াব বড় পলি', category: 'প্যাকেজিং', unit: 'কেজি', stock: 34.4, costPrice: 220, sellingPrice: 250, capitalType: 'Running' },
  { id: 'PRD-009', name: 'তেল', category: 'কাঁচামাল', unit: 'কেজি', stock: 13.6, costPrice: 160, sellingPrice: 175, capitalType: 'Running' },
  { id: 'PRD-010', name: 'সোয়াব চিপস', category: 'চিপস', unit: 'বস্তা', subUnit: 'প্যাকেট', conversionRate: 15, stock: 399, costPrice: 50, sellingPrice: 60, capitalType: 'Running' },
  { id: 'PRD-011', name: 'চিপস', category: 'চিপস', unit: 'কেজি', stock: 65.5, costPrice: 55, sellingPrice: 65, capitalType: 'Running' },
  { id: 'PRD-012', name: 'বড় পলি', category: 'প্যাকেজিং', unit: 'কেজি', stock: 2.8, costPrice: 260, sellingPrice: 300, capitalType: 'Running' },
  { id: 'PRD-013', name: 'জার', category: 'প্যাকেজিং', unit: 'বস্তা', stock: 12, costPrice: 200, sellingPrice: 243, capitalType: 'Running' },
  { id: 'PRD-014', name: 'মেমো', category: 'প্যাকেজিং', unit: 'পিছ', stock: 31, costPrice: 70, sellingPrice: 90, capitalType: 'Running' },
  { id: 'PRD-015', name: 'ফয়েল', category: 'প্যাকেজিং', unit: 'কেজি', stock: 0.5, costPrice: 3800, sellingPrice: 4200, capitalType: 'Running' },
  { id: 'PRD-016', name: 'পলি', category: 'প্যাকেজিং', unit: 'কেজি', stock: 2, costPrice: 300, sellingPrice: 360, capitalType: 'Running' },
  
  // স্টক এর পুঁজি (Fixed Assets) - Cost and Selling are same for fixed assets as they aren't for sale
  { id: 'FIX-001', name: 'কড়াই', category: 'যন্ত্রপাতি', unit: 'টি', stock: 1, costPrice: 3940, sellingPrice: 3940, capitalType: 'Fixed' },
  { id: 'FIX-002', name: 'সিলিন্ডার ২ সেট', category: 'যন্ত্রপাতি', unit: 'সেট', stock: 1, costPrice: 10000, sellingPrice: 10000, capitalType: 'Fixed' },
  { id: 'FIX-003', name: 'জালি', category: 'যন্ত্রপাতি', unit: 'টি', stock: 1, costPrice: 400, sellingPrice: 400, capitalType: 'Fixed' },
  { id: 'FIX-004', name: 'বড় চামচ (হাতা)', category: 'যন্ত্রপাতি', unit: 'টি', stock: 1, costPrice: 350, sellingPrice: 350, capitalType: 'Fixed' },
  { id: 'FIX-005', name: 'সেলাই মেশিন', category: 'যন্ত্রপাতি', unit: 'টি', stock: 1, costPrice: 3500, sellingPrice: 3500, capitalType: 'Fixed' },
  { id: 'FIX-006', name: 'ডিজাইন', category: 'যন্ত্রপাতি', unit: 'টি', stock: 1, costPrice: 4500, sellingPrice: 4500, capitalType: 'Fixed' }
];

const initialCustomers: Customer[] = [
  { id: 'CUST-001', shopName: 'বিসমিল্লাহ ট্রেডার্স', ownerName: 'হাজী মোশাররফ', phone: '01712345678', address: 'কুলাউড়া মেইন রোড, মৌলভীবাজার', totalPurchase: 0, totalDue: 0 },
  { id: 'CUST-002', shopName: 'শাপলা জেনারেল স্টোর', ownerName: 'মোঃ ফারুক মিয়া', phone: '01822334455', address: 'ব্রাহ্মণবাজার, কুলাউড়া', totalPurchase: 0, totalDue: 0 }
];

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const savedUser = localStorage.getItem('baharat_active_user');
    return savedUser ? JSON.parse(savedUser) : null;
  });
  
  const [activeTab, setActiveTab] = useState<'dashboard' | 'inventory' | 'sales' | 'ledger' | 'ai' | 'customers'>('dashboard');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [isDBLoaded, setIsDBLoaded] = useState(false);

  const [customers, setCustomers] = useState<Customer[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  useEffect(() => {
    const loadInitialData = async () => {
      try {
        let p = await DB.loadData<Product[]>('products');
        let c = await DB.loadData<Customer[]>('customers');
        let s = await DB.loadData<Sale[]>('sales');
        let t = await DB.loadData<Transaction[]>('transactions');
        
        // Force reset products once to apply the new cost/sell price logic if they were identical
        const needsCorrection = p && p.length > 0 && p[0].costPrice === p[0].sellingPrice && p[0].capitalType === 'Running';

        if (!p || p.length === 0 || needsCorrection) {
          p = initialProducts;
          await DB.saveData('products', initialProducts);
        }
        if (!c || c.length === 0) {
          c = initialCustomers;
          await DB.saveData('customers', initialCustomers);
        }
        
        setProducts(p || []);
        setCustomers(c || []);
        setSales(s || []);
        setTransactions(t || []);
        
        setIsDBLoaded(true);
      } catch (err) {
        console.error("Database failed to load:", err);
      }
    };
    loadInitialData();
  }, []);

  useEffect(() => {
    if (isDBLoaded) {
      DB.saveData('products', products);
      DB.saveData('customers', customers);
      DB.saveData('sales', sales);
      DB.saveData('transactions', transactions);
    }
  }, [products, customers, sales, transactions, isDBLoaded]);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const handleLogin = (user: User) => {
    setCurrentUser(user);
    localStorage.setItem('baharat_active_user', JSON.stringify(user));
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('baharat_active_user');
  };

  const handleDataImport = (data: { products: Product[], sales: Sale[], transactions: Transaction[], customers: Customer[] }) => {
    setProducts(data.products || []);
    setCustomers(data.customers || []);
    setSales(data.sales || []);
    setTransactions(data.transactions || []);
    setActiveTab('dashboard');
  };

  if (!currentUser) {
    return <Login onLogin={handleLogin} />;
  }

  const addProduct = (p: Product) => setProducts([p, ...products]);
  const updateProduct = (updated: Product) => setProducts(products.map(p => p.id === updated.id ? updated : p));
  const deleteProduct = (id: string) => setProducts(products.filter(p => p.id !== id));
  
  const addCustomer = (c: Customer) => setCustomers([c, ...customers]);
  const updateCustomer = (updated: Customer) => setCustomers(customers.map(c => c.id === updated.id ? updated : c));
  
  const addSale = (s: Sale) => {
    const saleWithUser = { ...s, createdBy: currentUser.name };
    setSales([saleWithUser, ...sales]);
    setProducts(prev => prev.map(prod => {
      const soldItem = s.items.find(item => item.productId === prod.id);
      if (soldItem && prod.capitalType === 'Running') return { ...prod, stock: Math.max(0, prod.stock - soldItem.quantity) };
      return prod;
    }));
    if (s.paidAmount > 0) {
      const newTrans: Transaction = {
        id: `T-S-${Date.now()}`,
        description: `${s.shopName} - বিক্রয় বাবদ জমা`,
        amount: s.paidAmount,
        date: s.date,
        category: 'বিক্রি',
        type: 'Income',
        createdBy: currentUser.name,
        refId: s.id
      };
      setTransactions(prev => [newTrans, ...prev]);
    }
  };
  
  const addTransaction = (t: Transaction) => {
    const transWithUser = { ...t, createdBy: currentUser.name };
    setTransactions([transWithUser, ...transactions]);
  };

  const navItems = [
    { id: 'dashboard', label: 'কন্ট্রোল সেন্টার', icon: LayoutDashboard },
    { id: 'sales', label: 'বিক্রয় ও অর্ডার', icon: ShoppingCart },
    { id: 'inventory', label: 'স্টক ও ইনভেস্টমেন্ট', icon: Package },
    { id: 'customers', label: 'মার্কেট লিস্ট', icon: Users },
    { id: 'ledger', label: 'ক্যাশ খাতা', icon: ArrowRightLeft },
    { id: 'ai', label: 'অ্যাডভান্সড অ্যানালিটিক্স', icon: BrainCircuit },
  ];

  return (
    <div className="min-h-screen bg-[#fcfaf7] flex flex-col md:flex-row font-['Hind_Siliguri'] text-slate-900 selection:bg-amber-100 selection:text-amber-900">
      <aside className={`fixed inset-y-0 left-0 z-50 w-72 bg-[#2d1a11] text-white transition-transform duration-300 transform md:translate-x-0 ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'} shadow-2xl`}>
        <div className="p-8">
          <div className="flex items-center gap-3 mb-2">
             <div className="w-8 h-8 bg-amber-500 rounded-lg flex items-center justify-center">
                <ShieldCheck className="w-5 h-5 text-[#2d1a11]" />
             </div>
             <h1 className="text-2xl font-black text-white leading-tight">বাহারাত</h1>
          </div>
          <p className="text-[10px] font-black text-amber-500/60 uppercase tracking-[0.2em] mb-6">Business Management Engine</p>
          
          <div className="flex flex-col gap-2">
            {isOnline ? (
              <div className="flex items-center gap-1.5 text-green-400 text-[10px] font-black uppercase tracking-widest bg-green-400/10 w-fit px-2 py-1 rounded-md">
                <Wifi className="w-3 h-3" /> ক্লাউড সিঙ্ক সক্রিয়
              </div>
            ) : (
              <div className="flex items-center gap-1.5 text-amber-500 text-[10px] font-black uppercase tracking-widest bg-amber-500/10 w-fit px-2 py-1 rounded-md">
                <WifiOff className="w-3 h-3" /> অফলাইন প্রটেকশন
              </div>
            )}
            <div className="flex items-center gap-1.5 text-blue-400 text-[10px] font-black uppercase tracking-widest bg-blue-400/10 w-fit px-2 py-1 rounded-md">
               <HardDrive className="w-3 h-3" /> ডিপ স্টোরেজ এনক্রিপ্টেড
            </div>
          </div>
        </div>
        
        <nav className="flex-1 px-4 space-y-1.5 mt-2">
          {navItems.map(item => (
            <button
              key={item.id}
              onClick={() => { setActiveTab(item.id as any); setIsMobileMenuOpen(false); }}
              className={`w-full flex items-center gap-4 px-6 py-4 rounded-2xl transition-all duration-200 group ${
                activeTab === item.id 
                ? 'bg-amber-600 text-white shadow-lg shadow-amber-900/20 translate-x-1' 
                : 'hover:bg-white/5 text-slate-400 hover:text-white'
              }`}
            >
              <item.icon className={`w-5 h-5 transition-transform group-hover:scale-110 ${activeTab === item.id ? 'text-white' : 'text-amber-500/50'}`} />
              <span className="font-bold text-base">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="p-6 border-t border-white/5">
          <div className="flex items-center gap-3 p-4 bg-white/5 rounded-3xl mb-4 border border-white/5">
             <div className={`w-10 h-10 ${currentUser.avatarColor} rounded-xl flex items-center justify-center shadow-inner`}>
                <UserIcon className="w-5 h-5 text-white" />
             </div>
             <div className="flex-1 min-w-0">
                <p className="font-black truncate text-white text-sm">{currentUser.name}</p>
                <div className="flex items-center gap-1">
                   <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></div>
                   <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest">Digital Vault Secured</p>
                </div>
             </div>
          </div>
          <button 
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-red-950/30 text-red-400 font-bold hover:bg-red-900/50 transition-all text-sm border border-red-900/20"
          >
            <LogOut className="w-4 h-4" /> সেশন শেষ করুন
          </button>
        </div>
      </aside>

      <div className="flex-1 md:ml-72 flex flex-col min-h-screen">
        <header className="md:hidden flex items-center justify-between p-5 bg-[#2d1a11] text-white sticky top-0 z-30 shadow-xl border-b border-white/5">
          <div className="flex items-center gap-2">
             <h1 className="text-xl font-black">বাহারাত</h1>
             {!isOnline && <WifiOff className="w-4 h-4 text-amber-500" />}
          </div>
          <button onClick={() => setIsMobileMenuOpen(true)} className="p-2.5 bg-white/5 rounded-xl border border-white/10 active:bg-white/10 transition-colors"><Menu /></button>
        </header>

        <main className="p-4 md:p-10 lg:p-14 max-w-7xl mx-auto w-full flex-1">
          <div className="animate-in fade-in duration-700 slide-in-from-bottom-4">
            {!isDBLoaded ? (
              <div className="flex flex-col items-center justify-center h-[60vh] gap-4">
                 <div className="w-16 h-16 border-4 border-amber-600 border-t-transparent rounded-full animate-spin"></div>
                 <p className="font-black text-slate-400 uppercase tracking-widest text-xs">ডাটাবেস ভল্ট ওপেন হচ্ছে...</p>
              </div>
            ) : (
              <>
                {activeTab === 'dashboard' && <Dashboard products={products} sales={sales} transactions={transactions} customers={customers} onDataImport={handleDataImport} />}
                {activeTab === 'inventory' && <Inventory products={products} onAddProduct={addProduct} onUpdateProduct={updateProduct} onDeleteProduct={deleteProduct} />}
                {activeTab === 'sales' && <Sales sales={sales} products={products} customers={customers} onAddSale={addSale} onAddCustomer={addCustomer} />}
                {activeTab === 'customers' && <Customers customers={customers} sales={sales} onAddCustomer={addCustomer} onUpdateCustomer={updateCustomer} />}
                {activeTab === 'ledger' && <DailyLedger transactions={transactions} onAddTransaction={addTransaction} />}
                {activeTab === 'ai' && <AIAdvisor products={products} sales={sales} transactions={transactions} currentUser={currentUser} />}
              </>
            )}
          </div>
        </main>
        
        <footer className="p-8 text-center border-t border-slate-100">
           <p className="text-[10px] font-black text-slate-300 uppercase tracking-[0.4em]">Baharat Management Engine • v2.3.0 (Profit Fixed) • 2024</p>
        </footer>
      </div>
    </div>
  );
};

export default App;
