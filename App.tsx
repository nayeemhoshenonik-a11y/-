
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

  // Initial Data Load from IndexedDB
  useEffect(() => {
    const loadInitialData = async () => {
      try {
        const p = await DB.loadData<Product[]>('products');
        const c = await DB.loadData<Customer[]>('customers');
        const s = await DB.loadData<Sale[]>('sales');
        const t = await DB.loadData<Transaction[]>('transactions');
        
        if (p) setProducts(p);
        if (c) setCustomers(c);
        if (s) setSales(s);
        if (t) setTransactions(t);
        
        setIsDBLoaded(true);
      } catch (err) {
        console.error("Database failed to load:", err);
      }
    };
    loadInitialData();
  }, []);

  // Save to IndexedDB whenever data changes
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
    
    // Auto-update Inventory
    setProducts(prev => prev.map(prod => {
      const soldItem = s.items.find(item => item.productId === prod.id);
      if (soldItem && prod.capitalType === 'Running') return { ...prod, stock: Math.max(0, prod.stock - soldItem.quantity) };
      return prod;
    }));

    // Auto-log Transaction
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
           <p className="text-[10px] font-black text-slate-300 uppercase tracking-[0.4em]">Baharat Management Engine • v2.1.0 (Deep Storage) • 2024</p>
        </footer>
      </div>
    </div>
  );
};

export default App;
