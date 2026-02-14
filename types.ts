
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
  totalPurchase: number;
  totalDue: number;
}

export interface Product {
  id: string;
  name: string;
  category: Category;
  unit: string; 
  subUnit?: string; 
  conversionRate?: number; 
  stock: number; // Total stock in sub-units
  costPrice: number; // Cost per sub-unit
  sellingPrice: number; // Sale price per sub-unit
  capitalType: CapitalType;
}

export interface SaleItem {
  productId: string;
  productName: string;
  quantity: number; 
  displayQuantity: number; 
  unitType: 'main' | 'sub'; 
  costPrice: number; 
  salePrice: number; 
}

export interface Sale {
  id: string;
  customerId: string;
  shopName: string;
  items: SaleItem[];
  totalAmount: number;
  paidAmount: number;
  date: string;
  // Added 'Pending' to the allowed status values
  status: 'Paid' | 'Due' | 'Pending';
  createdBy: string;
}

export interface Transaction {
  id: string;
  description: string;
  amount: number;
  date: string;
  category: string;
  type: TransactionType;
  createdBy: string;
  refId?: string; // Reference to a Sale ID if automated
}
