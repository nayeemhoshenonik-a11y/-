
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
  Database
} from 'lucide-react';
import { Product, Sale, Transaction, Customer, User } from './types';
import Dashboard from './components/Dashboard';
import Inventory from './components/Inventory';
import Sales from './components/Sales';
import DailyLedger from './components/DailyLedger';
import AIAdvisor from './components/AIAdvisor';
import Customers from './components/Customers';
import Login from './components/Login';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const savedUser = localStorage.getItem('baharat_active_user');
    return savedUser ? JSON.parse(savedUser) : null;
  });
  
  const [activeTab, setActiveTab] = useState<'dashboard' | 'inventory' | 'sales' | 'ledger' | 'ai' | 'customers'>('dashboard');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isOnline, setIsOnline] = useState(navigator.onLine);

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

  const [customers, setCustomers] = useState<Customer[]>(() => {
    const saved = localStorage.getItem('baharat_customers');
    return saved ? JSON.parse(saved) : [{ id: 'c1', shopName: 'বিসমিল্লাহ স্টোর', ownerName: 'আব্দুর রহিম', phone: '01712345678', address: 'কুলাউড়া' }];
  });

  const [products, setProducts] = useState<Product[]>(() => {
    const saved = localStorage.getItem('baharat_products');
    return saved ? JSON.parse(saved) : [
      { id: 'r1', name: 'মরিচ (২) পুরাতন', category: 'মসলা', unit: 'kg', stock: 42.7, costPrice: 290, sellingPrice: 320, capitalType: 'Running' },
      { id: 'r10', name: 'সোয়াব চিপস', category: 'চিপস', unit: 'বস্তা', subUnit: 'প্যাকেট', conversionRate: 15, stock: 399, costPrice: 60, sellingPrice: 75, capitalType: 'Running' }
    ];
  });

  const [sales, setSales] = useState<Sale[]>(() => {
    const saved = localStorage.getItem('baharat_sales');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const saved = localStorage.getItem('baharat_transactions');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('baharat_products', JSON.stringify(products));
    localStorage.setItem('baharat_customers', JSON.stringify(customers));
    localStorage.setItem('baharat_sales', JSON.stringify(sales));
    localStorage.setItem('baharat_transactions', JSON.stringify(transactions));
  }, [products, customers, sales, transactions]);

  const handleLogin = (user: User) => {
    setCurrentUser(user);
    localStorage.setItem('baharat_active_user', JSON.stringify(user));
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('baharat_active_user');
  };

  const handleDataImport = (data: { products: Product[], sales: Sale[], transactions: Transaction[], customers: Customer[] }) => {
    setProducts(data.products);
    setCustomers(data.customers);
    setSales(data.sales);
    setTransactions(data.transactions);
    setActiveTab('dashboard');
  };

  if (!currentUser) {
    return <Login onLogin={handleLogin} />;
  }

  const addProduct = (p: Product) => setProducts([...products, p]);
  const updateProduct = (updated: Product) => setProducts(products.map(p => p.id === updated.id ? updated : p));
  const deleteProduct = (id: string) => setProducts(products.filter(p => p.id !== id));
  
  const addCustomer = (c: Customer) => setCustomers([...customers, c]);
  const updateCustomer = (updated: Customer) => setCustomers(customers.map(c => c.id === updated.id ? updated : c));
  
  const addSale = (s: Sale) => {
    const saleWithUser = { ...s, createdBy: currentUser.name };
    setSales([saleWithUser, ...sales]);
    setProducts(prev => prev.map(prod => {
      const soldItem = s.items.find(item => item.productId === prod.id);
      if (soldItem && prod.capitalType === 'Running') return { ...prod, stock: Math.max(0, prod.stock - soldItem.quantity) };
      return prod;
    }));
  };
  
  const addTransaction = (t: Transaction) => {
    const transWithUser = { ...t, createdBy: currentUser.name };
    setTransactions([transWithUser, ...transactions]);
  };

  const navItems = [
    { id: 'dashboard', label: 'সঙ্করণ কেন্দ্র', icon: LayoutDashboard },
    { id: 'sales', label: 'বিক্রয় এন্ট্রি', icon: ShoppingCart },
    { id: 'inventory', label: 'স্টক ও পুঁজি', icon: Package },
    { id: 'customers', label: 'ক্রেতা লিস্ট', icon: Users },
    { id: 'ledger', label: 'দৈনিক হিসাব', icon: ArrowRightLeft },
    { id: 'ai', label: 'এআই পরামর্শ', icon: BrainCircuit },
  ];

  return (
    <div className="min-h-screen bg-[#fcfaf7] flex flex-col md:flex-row font-['Hind_Siliguri']">
      <aside className={`fixed inset-y-0 left-0 z-50 w-72 bg-[#4a2c1d] text-white transition-transform duration-300 transform md:translate-x-0 ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="p-8">
          <h1 className="text-2xl font-black text-white leading-tight">বাহারাত ফুড<br/>প্রোডাক্ট</h1>
          <div className="flex flex-col gap-2 mt-4">
            <div className="flex items-center gap-1.5 text-amber-400 text-[10px] font-bold uppercase tracking-widest bg-white/5 w-fit px-2 py-1 rounded-md">
              <MapPin className="w-3 h-3" /> কুলাউড়া, সিলেট
            </div>
            {isOnline ? (
              <div className="flex items-center gap-1.5 text-green-400 text-[10px] font-bold uppercase tracking-widest bg-green-400/10 w-fit px-2 py-1 rounded-md">
                <Wifi className="w-3 h-3" /> অনলাইন মোড
              </div>
            ) : (
              <div className="flex items-center gap-1.5 text-amber-500 text-[10px] font-bold uppercase tracking-widest bg-amber-500/10 w-fit px-2 py-1 rounded-md">
                <WifiOff className="w-3 h-3" /> অফলাইন মোড (ডেটা সুরক্ষিত)
              </div>
            )}
          </div>
        </div>
        
        <nav className="flex-1 px-4 space-y-2 mt-4">
          {navItems.map(item => (
            <button
              key={item.id}
              onClick={() => { setActiveTab(item.id as any); setIsMobileMenuOpen(false); }}
              className={`w-full flex items-center gap-4 px-6 py-4 rounded-2xl transition-all ${
                activeTab === item.id 
                ? 'bg-amber-600 text-white shadow-lg' 
                : 'hover:bg-white/5 text-gray-400 hover:text-white'
              }`}
            >
              <item.icon className="w-5 h-5" />
              <span className="font-bold text-lg">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="p-6 border-t border-white/10">
          <div className="flex items-center gap-3 p-4 bg-white/5 rounded-3xl mb-4">
             <div className={`w-10 h-10 ${currentUser.avatarColor} rounded-xl flex items-center justify-center`}>
                <UserIcon className="w-5 h-5 text-white" />
             </div>
             <div className="flex-1 min-w-0">
                <p className="font-black truncate text-white text-sm">{currentUser.name}</p>
                <div className="flex items-center gap-1">
                   <Database className="w-2.5 h-2.5 text-green-400" />
                   <p className="text-[10px] text-green-400 font-bold uppercase tracking-widest">লোকাল সেভ সচল</p>
                </div>
             </div>
          </div>
          <button 
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-red-900/30 text-red-400 font-bold hover:bg-red-900/50 transition-all text-sm"
          >
            <LogOut className="w-4 h-4" /> লগ আউট
          </button>
        </div>
      </aside>

      {isMobileMenuOpen && (
        <div className="fixed inset-0 bg-black/50 z-40 md:hidden" onClick={() => setIsMobileMenuOpen(false)}></div>
      )}

      <div className="flex-1 md:ml-72">
        <header className="md:hidden flex items-center justify-between p-5 bg-[#4a2c1d] text-white sticky top-0 z-30 shadow-lg">
          <div className="flex items-center gap-3">
             <h1 className="text-xl font-black">বাহারাত ফুড</h1>
             {!isOnline && <WifiOff className="w-4 h-4 text-amber-500" />}
          </div>
          <button onClick={() => setIsMobileMenuOpen(true)} className="p-2 bg-white/10 rounded-xl"><Menu /></button>
        </header>

        <main className="p-4 md:p-12 max-w-7xl mx-auto">
          {activeTab === 'dashboard' && <Dashboard products={products} sales={sales} transactions={transactions} customers={customers} onDataImport={handleDataImport} />}
          {activeTab === 'inventory' && <Inventory products={products} onAddProduct={addProduct} onUpdateProduct={updateProduct} onDeleteProduct={deleteProduct} />}
          {activeTab === 'sales' && <Sales sales={sales} products={products} customers={customers} onAddSale={addSale} onAddCustomer={addCustomer} />}
          {activeTab === 'customers' && <Customers customers={customers} sales={sales} onAddCustomer={addCustomer} onUpdateCustomer={updateCustomer} />}
          {activeTab === 'ledger' && <DailyLedger transactions={transactions} onAddTransaction={addTransaction} />}
          {activeTab === 'ai' && <AIAdvisor products={products} sales={sales} transactions={transactions} currentUser={currentUser} />}
        </main>
      </div>
    </div>
  );
};

export default App;
