
export type Category = 'মসলা' | 'চিপস' | 'কাঁচামাল' | 'যন্ত্রপাতি' | 'প্যাকেজিং';
export type CapitalType = 'Running' | 'Fixed';
export type TransactionType = 'Income' | 'Expense';

export interface User {
  id: string;
  name: string;
  avatarColor: string;
}

export interface Customer {
  id: string;
  shopName: string;
  ownerName: string;
  phone: string;
  address: string;
}

export interface Product {
  id: string;
  name: string;
  category: Category;
  unit: string; // Main unit (e.g., বস্তা)
  subUnit?: string; // Small unit (e.g., প্যাকেট)
  conversionRate?: number; // How many subUnits in one main unit
  stock: number; // Total stock in smallest units (packets)
  costPrice: number; // Cost per smallest unit (packet)
  sellingPrice: number; // Selling price per smallest unit (packet)
  capitalType: CapitalType;
}

export interface SaleItem {
  productId: string;
  productName: string;
  quantity: number; // Quantity in smallest units
  displayQuantity: number; // Quantity in selected unit type
  unitType: 'main' | 'sub'; 
  costPrice: number; // Per smallest unit
  salePrice: number; // Per smallest unit (calculated)
}

export interface Sale {
  id: string;
  customerId: string;
  shopName: string;
  items: SaleItem[];
  totalAmount: number;
  paidAmount: number;
  date: string;
  status: 'Paid' | 'Due' | 'Pending';
  createdBy: string; // User Name
}

export interface Transaction {
  id: string;
  description: string;
  amount: number;
  date: string;
  category: string;
  type: TransactionType;
  createdBy: string; // User Name
}
