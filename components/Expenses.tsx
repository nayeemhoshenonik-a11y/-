
import React, { useState } from 'react';
import { Transaction } from '../types';
import { Plus, Receipt, DollarSign, Tag, Calendar } from 'lucide-react';

interface Props {
  // Fixed: Replaced Expense with Transaction
  transactions: Transaction[];
  onAddTransaction: (t: Transaction) => void;
}

const Expenses: React.FC<Props> = ({ transactions, onAddTransaction }) => {
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    description: '',
    amount: 0,
    category: 'উৎপাদন'
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Fixed: Transaction requires a 'type' field and an 'id', and 'createdBy'
    const newTransaction: Transaction = {
      id: `E${Date.now()}`,
      description: formData.description,
      amount: formData.amount,
      category: formData.category,
      type: 'Expense',
      date: new Date().toISOString().split('T')[0],
      createdBy: '' // Will be filled by App component
    };
    onAddTransaction(newTransaction);
    setShowForm(false);
    setFormData({ description: '', amount: 0, category: 'উৎপাদন' });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <h2 className="text-2xl font-bold text-gray-800">ব্যবসায়িক খরচ (Expenses)</h2>
        <button 
          onClick={() => setShowForm(true)}
          className="flex items-center justify-center gap-2 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors"
        >
          <Plus className="w-5 h-5" />
          নতুন খরচ যোগ করুন
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-semibold mb-6 flex items-center gap-2">
            <Tag className="w-5 h-5 text-red-500" />
            সাম্প্রতিক খরচসমূহ
          </h3>
          <div className="space-y-4">
            {transactions.map(expense => (
              <div key={expense.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="bg-white p-2 rounded-lg shadow-sm">
                    <Receipt className="w-5 h-5 text-gray-400" />
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">{expense.description}</p>
                    <p className="text-xs text-gray-500">{expense.date} • {expense.category}</p>
                  </div>
                </div>
                <div className="text-lg font-bold text-red-600">৳{expense.amount}</div>
              </div>
            ))}
          </div>
        </div>

        {showForm && (
          <div className="bg-white p-6 rounded-xl shadow-lg border-2 border-red-100 animate-fade-in h-fit">
            <h3 className="text-xl font-bold mb-6 text-gray-800">খরচের বিবরণ</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">খরচের খাত</label>
                <input 
                  required
                  type="text" 
                  className="w-full p-3 rounded-lg border border-gray-200 focus:ring-2 focus:ring-red-500 outline-none"
                  placeholder="যেমন: বিদ্যুৎ বিল বা বেতন"
                  value={formData.description}
                  onChange={e => setFormData({...formData, description: e.target.value})}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">টাকার পরিমাণ</label>
                  <input 
                    required
                    type="number" 
                    className="w-full p-3 rounded-lg border border-gray-200 focus:ring-2 focus:ring-red-500 outline-none"
                    value={formData.amount}
                    onChange={e => setFormData({...formData, amount: Number(e.target.value)})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">ক্যাটাগরি</label>
                  <select 
                    className="w-full p-3 rounded-lg border border-gray-200 focus:ring-2 focus:ring-red-500 outline-none"
                    value={formData.category}
                    onChange={e => setFormData({...formData, category: e.target.value})}
                  >
                    <option value="উৎপাদন">উৎপাদন</option>
                    <option value="ইউটিলিটি">ইউটিলিটি</option>
                    <option value="বেতন">বেতন</option>
                    <option value="পরিবহন">পরিবহন</option>
                    <option value="অন্যান্য">অন্যান্য</option>
                  </select>
                </div>
              </div>
              <div className="flex gap-3 pt-4">
                <button 
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="flex-1 px-4 py-3 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors"
                >
                  বাতিল
                </button>
                <button 
                  type="submit"
                  className="flex-1 px-4 py-3 rounded-lg bg-red-600 text-white hover:bg-red-700 transition-colors"
                >
                  খরচ যোগ করুন
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};

export default Expenses;
