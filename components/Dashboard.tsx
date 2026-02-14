
import React, { useRef, useState, useEffect } from 'react';
import { Product, Sale, Transaction, Customer } from '../types';
import { 
  TrendingUp, 
  TrendingDown, 
  AlertTriangle, 
  ShoppingCart, 
  Store, 
  Boxes, 
  Coins, 
  Smile, 
  BookOpen, 
  MapPin,
  FileSpreadsheet,
  Download,
  Upload,
  RefreshCw,
  ShieldCheck,
  Database,
  Info,
  HardDrive
} from 'lucide-react';
import * as XLSX from 'xlsx';

interface Props {
  products: Product[];
  sales: Sale[];
  transactions: Transaction[];
  customers: Customer[];
  onDataImport: (data: { products: Product[], sales: Sale[], transactions: Transaction[], customers: Customer[] }) => void;
}

interface StatCardProps {
  title: string;
  value: string;
  icon: React.ReactNode;
  bgColor: string;
}

const StatCard: React.FC<StatCardProps> = ({ title, value, icon, bgColor }) => (
  <div className={`p-6 rounded-[32px] shadow-sm border border-gray-100 flex items-center gap-5 transition-all hover:shadow-md bg-white`}>
    <div className={`w-16 h-16 ${bgColor} rounded-2xl flex items-center justify-center`}>
      {icon}
    </div>
    <div>
      <p className="text-xs font-black text-gray-400 uppercase tracking-widest mb-1">{title}</p>
      <h4 className="text-2xl font-black text-gray-900">{value}</h4>
    </div>
  </div>
);

const Dashboard: React.FC<Props> = ({ products, sales, transactions, customers, onDataImport }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [lastSaved, setLastSaved] = useState<string>(new Date().toLocaleTimeString());

  useEffect(() => {
    setLastSaved(new Date().toLocaleTimeString());
  }, [products, sales, transactions, customers]);

  const totalSales = sales.reduce((sum, s) => sum + s.totalAmount, 0);
  const totalDue = sales.reduce((sum, s) => sum + (s.totalAmount - s.paidAmount), 0);
  
  const salesProfit = sales.reduce((sum, s) => {
    const saleProfit = s.items.reduce((pSum, item) => pSum + ((item.salePrice - item.costPrice) * item.quantity), 0);
    return sum + saleProfit;
  }, 0);

  const ledgerIncome = transactions.filter(t => t.type === 'Income').reduce((s, t) => s + t.amount, 0);
  const ledgerExpense = transactions.filter(t => t.type === 'Expense').reduce((s, t) => s + t.amount, 0);
  
  const netProfit = (salesProfit + ledgerIncome) - ledgerExpense;

  const runningCapitalValue = products
    .filter(p => p.capitalType === 'Running')
    .reduce((sum, p) => sum + (p.stock * p.costPrice), 0);
    
  const fixedCapitalValue = products
    .filter(p => p.capitalType === 'Fixed')
    .reduce((sum, p) => sum + (p.stock * p.costPrice), 0);

  const lowStockItems = products.filter(p => p.capitalType === 'Running' && p.stock < 10);

  const exportToExcel = () => {
    const wb = XLSX.utils.book_new();
    const productsData = products.map(p => ({ 'পন্যের নাম': p.name, 'ক্যাটাগরি': p.category, 'স্টক': p.stock, 'ইউনিট': p.unit, 'কেনা দাম': p.costPrice, 'বিক্রয় মূল্য': p.sellingPrice, 'পুঁজি ধরণ': p.capitalType }));
    const salesData = sales.map(s => ({ 'অর্ডার আইডি': s.id, 'দোকান': s.shopName, 'তারিখ': s.date, 'মোট': s.totalAmount, 'পেমেন্ট': s.paidAmount, 'বকেয়া': s.totalAmount - s.paidAmount, 'এন্ট্রি': s.createdBy }));
    const ledgerData = transactions.map(t => ({ 'তারিখ': t.date, 'বিবরণ': t.description, 'ধরণ': t.type, 'টাকা': t.amount, 'এন্ট্রি': t.createdBy }));
    const customerData = customers.map(c => ({ 'দোকান': c.shopName, 'মালিক': c.ownerName, 'ফোন': c.phone, 'ঠিকানা': c.address }));

    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(productsData), "Stock List");
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(salesData), "Sales History");
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(ledgerData), "Daily Ledger");
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(customerData), "Customers");

    XLSX.writeFile(wb, `Baharat_Database_${new Date().toLocaleDateString()}.xlsx`);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      const bstr = evt.target?.result;
      const wb = XLSX.read(bstr, { type: 'binary' });
      const stockSheet = wb.Sheets["Stock List"];
      if (!stockSheet) { alert("ভুল ফাইল!"); return; }

      const importedProducts = XLSX.utils.sheet_to_json(stockSheet).map((row: any, i: number) => ({
        id: `p-${i}-${Date.now()}`,
        name: row['পন্যের নাম'] || row['Name'],
        category: row['ক্যাটাগরি'] || 'মসলা',
        unit: row['ইউনিট'] || 'kg',
        stock: Number(row['স্টক'] || 0),
        costPrice: Number(row['কেনা দাম'] || 0),
        sellingPrice: Number(row['বিক্রয় মূল্য'] || 0),
        capitalType: row['পুঁজি ধরণ'] || 'Running'
      } as Product));

      onDataImport({ products: importedProducts, customers: [], sales: [], transactions: [] });
      alert("এক্সেল থেকে ডেটা লোড হয়েছে!");
    };
    reader.readAsBinaryString(file);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500 font-['Hind_Siliguri']">
      {/* Dynamic Header Section */}
      <div className="bg-[#4a2c1d] rounded-[48px] p-10 text-white relative overflow-hidden shadow-2xl">
        <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/10 rounded-full -mr-20 -mt-20 blur-3xl"></div>
        <div className="relative z-10">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <div className="flex items-center gap-2 text-amber-400 font-bold uppercase tracking-widest text-xs mb-3">
                 <ShieldCheck className="w-4 h-4 text-green-400" /> এন্টারপ্রাইজ ভল্ট প্রোটেকশন সক্রিয়
              </div>
              <h2 className="text-5xl font-black mb-2">বাহারাত ফুড প্রোডাক্ট</h2>
              <p className="text-amber-100/60 text-lg font-medium">ডিপ-স্টোরেজ ভিত্তিক ডিজিটাল হিসাব খাতা</p>
            </div>
            
            <div className="flex flex-wrap gap-4">
              <button 
                onClick={() => fileInputRef.current?.click()}
                className="group bg-amber-600 hover:bg-amber-500 text-white px-6 py-4 rounded-3xl font-black flex items-center gap-3 transition-all shadow-xl shadow-amber-900/20 transform active:scale-95"
              >
                <Upload className="w-5 h-5" />
                <span className="text-sm">এক্সেল আপলোড</span>
                <input type="file" ref={fileInputRef} className="hidden" accept=".xlsx, .xls" onChange={handleImport} />
              </button>

              <button 
                onClick={exportToExcel}
                className="group bg-green-600 hover:bg-green-700 text-white px-6 py-4 rounded-3xl font-black flex items-center gap-3 transition-all shadow-xl shadow-green-900/20 transform active:scale-95"
              >
                <Download className="w-5 h-5" />
                <span className="text-sm">স্থায়ী ব্যাকআপ ডাউনলোড</span>
              </button>
            </div>
          </div>
          
          <div className="flex flex-wrap gap-4 mt-10">
            <div className="bg-white/10 backdrop-blur-md px-6 py-3 rounded-2xl border border-white/10 flex items-center gap-3">
              <RefreshCw className="text-green-400 w-5 h-5 animate-spin-slow" />
              <span className="font-black text-white text-xs">ভল্টে সেভ হয়েছে: {lastSaved}</span>
            </div>
            <div className="bg-white/10 backdrop-blur-md px-6 py-3 rounded-2xl border border-white/10 flex items-center gap-3">
              <HardDrive className="text-blue-400 w-5 h-5" />
              <span className="font-black text-white text-xs">অফলাইন ডিপ-স্টোরেজ সক্রিয়</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="মোট বিক্রি" 
          value={`৳${totalSales.toLocaleString()}`} 
          icon={<TrendingUp className="text-green-600 w-8 h-8" />} 
          bgColor="bg-green-100/50"
        />
        <StatCard 
          title="নিট লাভ" 
          value={`৳${Math.round(netProfit).toLocaleString()}`} 
          icon={<Smile className="text-blue-600 w-8 h-8" />} 
          bgColor="bg-blue-100/50"
        />
        <StatCard 
          title="চলমান পুঁজি" 
          value={`৳${Math.round(runningCapitalValue).toLocaleString()}`} 
          icon={<Boxes className="text-amber-600 w-8 h-8" />} 
          bgColor="bg-amber-100/50"
        />
        <StatCard 
          title="বকেয়া টাকা" 
          value={`৳${totalDue.toLocaleString()}`} 
          icon={<AlertTriangle className="text-red-600 w-8 h-8" />} 
          bgColor="bg-red-100/50"
        />
      </div>

      {/* Security & Alerts Info */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white p-8 rounded-[40px] shadow-sm border border-gray-100">
          <h3 className="text-2xl font-black text-gray-900 mb-6 flex items-center gap-3">
            <ShieldCheck className="text-green-600 w-6 h-6" />
            সিস্টেম সিকিউরিটি ও ডাটা স্থায়িত্ব
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
             <div className="p-6 bg-gray-50 rounded-3xl border border-gray-100">
                <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-sm mb-3">
                  <HardDrive className="w-5 h-5 text-blue-700" />
                </div>
                <h4 className="font-black text-gray-900 mb-1">IndexedDB ডিপ স্টোরেজ</h4>
                <p className="text-sm text-gray-500 font-bold">আপনার ডাটা ব্রাউজার কুকিজে নয়, বরং ব্রাউজারের ভেতর একটি স্থায়ী ডাটাবেসে সেভ হয়। এটি লোকাল স্টোরেজের চেয়ে অনেক বেশি নিরাপদ।</p>
             </div>
             <div className="p-6 bg-gray-50 rounded-3xl border border-gray-100">
                <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-sm mb-3">
                  <Database className="w-5 h-5 text-green-700" />
                </div>
                <h4 className="font-black text-gray-900 mb-1">পারমানেন্ট আর্কিটেকচার</h4>
                <p className="text-sm text-gray-500 font-bold">কুকিজ ক্লিন করলেও এই ডাটাবেস সাধারণত প্রভাবিত হয় না। তবুও সর্বোচ্চ নিরাপত্তার জন্য প্রতি সপ্তাহে একবার ব্যাকআপ ডাউনলোড করুন।</p>
             </div>
          </div>
          <div className="mt-6 p-4 bg-amber-50 rounded-2xl flex items-start gap-3 border border-amber-100">
             <Info className="w-5 h-5 text-amber-600 mt-1 flex-shrink-0" />
             <p className="text-xs text-amber-800 font-bold leading-relaxed">
                গুরুত্বপূর্ণ সতর্কতা: ব্রাউজারের "Site Data" বা "Application Storage" ম্যানুয়ালি রিসেট করলে ডাটা মুছে যাবে। আপনার ডাটা চিরস্থায়ী করতে ডাউনলোড করা ব্যাকআপ ফাইলটি আপনার পার্সোনাল ইমেইল বা গুগল ড্রাইভে সেভ করে রাখুন।
             </p>
          </div>
        </div>

        <div className="bg-white p-8 rounded-[40px] shadow-sm border border-gray-100">
          <h3 className="text-2xl font-black text-gray-900 mb-6 flex items-center gap-3">
            <AlertTriangle className="text-red-600 w-6 h-6" />
            স্টক অ্যালার্ট
          </h3>
          <div className="space-y-4 max-h-[350px] overflow-y-auto pr-2 custom-scrollbar">
            {lowStockItems.length === 0 ? (
              <div className="text-center py-16 bg-gray-50 rounded-3xl border border-dashed border-gray-200">
                <p className="text-gray-400 font-bold text-lg">স্টক সব ঠিক আছে ✅</p>
              </div>
            ) : (
              lowStockItems.map(item => (
                <div key={item.id} className="flex items-center justify-between p-4 bg-red-50/50 rounded-2xl border border-red-100">
                    <div className="font-black text-gray-800 text-sm">{item.name}</div>
                    <div className="text-xs font-black text-red-600">{item.stock} {item.unit}</div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
