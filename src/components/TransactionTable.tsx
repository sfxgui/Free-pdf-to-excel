import React, { useState, useMemo } from 'react';
import {
  Search,
  ArrowUpDown,
  Trash2,
  Plus,
  Edit2,
  Check,
  X,
  Filter,
  Tag,
  ArrowUpRight,
  ArrowDownLeft,
  ChevronDown,
} from 'lucide-react';
import { Transaction, TransactionType } from '../types';

interface TransactionTableProps {
  transactions: Transaction[];
  onUpdateTransactions: (updated: Transaction[]) => void;
  currency?: string;
}

const CATEGORY_COLORS: Record<string, string> = {
  Groceries: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  Dining: 'bg-amber-50 text-amber-800 border-amber-200',
  Travel: 'bg-sky-50 text-sky-800 border-sky-200',
  Transportation: 'bg-blue-50 text-blue-800 border-blue-200',
  Shopping: 'bg-purple-50 text-purple-800 border-purple-200',
  Subscription: 'bg-indigo-50 text-indigo-800 border-indigo-200',
  Utilities: 'bg-cyan-50 text-cyan-800 border-cyan-200',
  'Health & Wellness': 'bg-teal-50 text-teal-800 border-teal-200',
  Payment: 'bg-emerald-100 text-emerald-900 border-emerald-300 font-semibold',
  Transfer: 'bg-stone-100 text-stone-800 border-stone-300',
  Income: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  Fees: 'bg-rose-50 text-rose-800 border-rose-200',
  Entertainment: 'bg-fuchsia-50 text-fuchsia-800 border-fuchsia-200',
  Other: 'bg-stone-50 text-stone-700 border-stone-200',
};

const KNOWN_CATEGORIES = [
  'Groceries',
  'Dining',
  'Travel',
  'Transportation',
  'Shopping',
  'Subscription',
  'Utilities',
  'Health & Wellness',
  'Entertainment',
  'Payment',
  'Transfer',
  'Fees',
  'Other',
];

export const TransactionTable: React.FC<TransactionTableProps> = ({
  transactions,
  onUpdateTransactions,
  currency = 'USD',
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'purchases' | 'payments'>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [sortField, setSortField] = useState<'date' | 'description' | 'amount' | 'category'>('date');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');

  // Multi-select state
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  // Inline editing state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Partial<Transaction>>({});

  // Add new row state
  const [isAddingRow, setIsAddingRow] = useState(false);
  const [newRow, setNewRow] = useState<Partial<Transaction>>({
    date: new Date().toISOString().split('T')[0],
    description: '',
    amount: 0,
    type: 'purchase',
    category: 'Shopping',
  });

  // Extract all categories with count
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    transactions.forEach((t) => {
      const cat = t.category || 'Other';
      counts[cat] = (counts[cat] || 0) + 1;
    });
    return counts;
  }, [transactions]);

  // Filter and Sort
  const filteredTransactions = useMemo(() => {
    return transactions
      .filter((t) => {
        // Search filter
        if (searchTerm) {
          const query = searchTerm.toLowerCase();
          const matchDesc = t.description.toLowerCase().includes(query);
          const matchCat = t.category.toLowerCase().includes(query);
          const matchAmt = t.amount.toString().includes(query);
          const matchDate = t.date.includes(query);
          if (!matchDesc && !matchCat && !matchAmt && !matchDate) return false;
        }

        // Type filter (purchases > 0, payments/credits < 0)
        if (typeFilter === 'purchases' && t.amount <= 0) return false;
        if (typeFilter === 'payments' && t.amount > 0) return false;

        // Category filter
        if (selectedCategory !== 'all' && t.category !== selectedCategory) return false;

        return true;
      })
      .sort((a, b) => {
        let valA = a[sortField];
        let valB = b[sortField];

        if (sortField === 'amount') {
          return sortDirection === 'asc' ? a.amount - b.amount : b.amount - a.amount;
        }

        if (typeof valA === 'string' && typeof valB === 'string') {
          return sortDirection === 'asc'
            ? valA.localeCompare(valB)
            : valB.localeCompare(valA);
        }

        return 0;
      });
  }, [transactions, searchTerm, typeFilter, selectedCategory, sortField, sortDirection]);

  // Sort toggle handler
  const handleSort = (field: 'date' | 'description' | 'amount' | 'category') => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  // Selection handlers
  const toggleSelectAll = () => {
    if (selectedIds.size === filteredTransactions.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filteredTransactions.map((t) => t.id)));
    }
  };

  const toggleSelectOne = (id: string) => {
    const next = new Set(selectedIds);
    if (next.has(id)) {
      next.delete(id);
    } else {
      next.add(id);
    }
    setSelectedIds(next);
  };

  // Inline edit handlers
  const startEdit = (t: Transaction) => {
    setEditingId(t.id);
    setEditForm({ ...t });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditForm({});
  };

  const saveEdit = () => {
    if (!editingId) return;
    const updated = transactions.map((t) => {
      if (t.id === editingId) {
        const amt = typeof editForm.amount === 'number' ? editForm.amount : parseFloat(editForm.amount as any) || 0;
        return {
          ...t,
          ...editForm,
          amount: amt,
          type: (amt < 0 ? 'payment' : 'purchase') as TransactionType,
        };
      }
      return t;
    });
    onUpdateTransactions(updated);
    setEditingId(null);
    setEditForm({});
  };

  // Delete row
  const handleDeleteRow = (id: string) => {
    onUpdateTransactions(transactions.filter((t) => t.id !== id));
    if (selectedIds.has(id)) {
      const next = new Set(selectedIds);
      next.delete(id);
      setSelectedIds(next);
    }
  };

  // Bulk Delete
  const handleBulkDelete = () => {
    if (selectedIds.size === 0) return;
    onUpdateTransactions(transactions.filter((t) => !selectedIds.has(t.id)));
    setSelectedIds(new Set());
  };

  // Bulk Category Assign
  const handleBulkCategory = (category: string) => {
    if (selectedIds.size === 0) return;
    const updated = transactions.map((t) => {
      if (selectedIds.has(t.id)) {
        return { ...t, category };
      }
      return t;
    });
    onUpdateTransactions(updated);
  };

  // Save new row
  const handleSaveNewRow = () => {
    if (!newRow.description || !newRow.date) return;
    const amt = typeof newRow.amount === 'number' ? newRow.amount : parseFloat(newRow.amount as any) || 0;
    const item: Transaction = {
      id: `tx-manual-${Date.now()}`,
      date: newRow.date,
      description: newRow.description,
      amount: amt,
      type: (amt < 0 ? 'payment' : 'purchase') as TransactionType,
      category: newRow.category || 'Other',
      notes: newRow.notes || 'Manually added',
    };
    onUpdateTransactions([item, ...transactions]);
    setIsAddingRow(false);
    setNewRow({
      date: new Date().toISOString().split('T')[0],
      description: '',
      amount: 0,
      type: 'purchase',
      category: 'Shopping',
    });
  };

  // Summary of filtered rows
  const filteredPurchasesTotal = filteredTransactions
    .filter((t) => t.amount > 0)
    .reduce((a, b) => a + b.amount, 0);
  const filteredPaymentsTotal = filteredTransactions
    .filter((t) => t.amount < 0)
    .reduce((a, b) => a + b.amount, 0);

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden space-y-4 p-4 sm:p-6">
      {/* Controls Bar: Search, Filters, Bulk Actions, Add Button */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        {/* Left: Search & Filter Tabs */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Search Box */}
          <div className="relative min-w-[240px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search vendor, date, or amount..."
              id="input-search-transactions"
              className="w-full pl-9 pr-3.5 py-1.5 bg-slate-50 border border-slate-200 rounded-md text-xs sm:text-sm text-slate-900 focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500 transition-all"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Type Filter Pills */}
          <div className="flex items-center bg-slate-100 p-1 rounded-xl text-xs font-semibold text-slate-600">
            <button
              onClick={() => setTypeFilter('all')}
              id="filter-type-all"
              className={`px-3 py-1 rounded-lg transition-all ${
                typeFilter === 'all' ? 'bg-white text-slate-900 shadow-2xs' : 'hover:text-slate-900'
              }`}
            >
              All ({transactions.length})
            </button>
            <button
              onClick={() => setTypeFilter('purchases')}
              id="filter-type-purchases"
              className={`px-3 py-1 rounded-lg transition-all ${
                typeFilter === 'purchases'
                  ? 'bg-white text-slate-900 shadow-2xs'
                  : 'hover:text-slate-900'
              }`}
            >
              Purchases ({transactions.filter((t) => t.amount > 0).length})
            </button>
            <button
              onClick={() => setTypeFilter('payments')}
              id="filter-type-payments"
              className={`px-3 py-1 rounded-lg transition-all ${
                typeFilter === 'payments'
                  ? 'bg-white text-slate-900 shadow-2xs'
                  : 'hover:text-slate-900'
              }`}
            >
              Payments ({transactions.filter((t) => t.amount < 0).length})
            </button>
          </div>

          {/* Category Dropdown */}
          <div className="relative">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              id="select-category-filter"
              className="appearance-none bg-slate-50 border border-slate-200 text-slate-700 text-xs font-medium py-1.5 pl-3 pr-8 rounded-md focus:ring-1 focus:ring-indigo-500 outline-none cursor-pointer"
            >
              <option value="all">All Categories ({Object.keys(categoryCounts).length})</option>
              {Object.entries(categoryCounts).map(([cat, count]) => (
                <option key={cat} value={cat}>
                  {cat} ({count})
                </option>
              ))}
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>

        {/* Right: Add Row & Bulk Actions */}
        <div className="flex items-center space-x-2">
          {selectedIds.size > 0 && (
            <div className="flex items-center space-x-2 bg-slate-100 px-3 py-1 rounded-md text-xs font-semibold">
              <span className="text-slate-700">{selectedIds.size} selected</span>
              <button
                onClick={handleBulkDelete}
                className="text-rose-600 hover:text-rose-800 flex items-center gap-1 hover:underline"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Delete
              </button>
            </div>
          )}

          <button
            onClick={() => setIsAddingRow(!isAddingRow)}
            id="btn-add-transaction-row"
            className="px-3.5 py-1.5 bg-slate-900 hover:bg-black text-white text-xs font-semibold rounded-md shadow-2xs transition-colors flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Row</span>
          </button>
        </div>
      </div>

      {/* Inline Add Row Form */}
      {isAddingRow && (
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 grid grid-cols-1 sm:grid-cols-5 gap-2.5 text-xs animate-in fade-in duration-200">
          <div>
            <label className="font-semibold text-slate-700 block mb-1">Date</label>
            <input
              type="date"
              value={newRow.date}
              onChange={(e) => setNewRow({ ...newRow, date: e.target.value })}
              className="w-full p-1.5 bg-white border border-slate-300 rounded-md"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="font-semibold text-slate-700 block mb-1">Merchant / Description</label>
            <input
              type="text"
              placeholder="e.g. STARBUCKS COFFEE #12499"
              value={newRow.description}
              onChange={(e) => setNewRow({ ...newRow, description: e.target.value })}
              className="w-full p-1.5 bg-white border border-slate-300 rounded-md"
            />
          </div>
          <div>
            <label className="font-semibold text-slate-700 block mb-1">Category</label>
            <select
              value={newRow.category}
              onChange={(e) => setNewRow({ ...newRow, category: e.target.value })}
              className="w-full p-1.5 bg-white border border-slate-300 rounded-md"
            >
              {KNOWN_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="font-semibold text-slate-700 block mb-1">
              Amount (+$ charge, -$ payment)
            </label>
            <div className="flex items-center gap-1">
              <input
                type="number"
                step="0.01"
                placeholder="12.50"
                value={newRow.amount || ''}
                onChange={(e) => setNewRow({ ...newRow, amount: parseFloat(e.target.value) || 0 })}
                className="w-full p-1.5 bg-white border border-slate-300 rounded-md"
              />
              <button
                onClick={handleSaveNewRow}
                className="p-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-md"
                title="Save Row"
              >
                <Check className="w-4 h-4" />
              </button>
              <button
                onClick={() => setIsAddingRow(false)}
                className="p-1.5 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-md"
                title="Cancel"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Table */}
      <div className="overflow-x-auto border border-slate-200 rounded-xl">
        <table className="w-full text-left border-collapse text-xs sm:text-sm">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-100 text-slate-400 font-bold text-[10px] uppercase tracking-wider">
              <th className="py-3 px-4 w-10 text-center">
                <input
                  type="checkbox"
                  checked={
                    filteredTransactions.length > 0 &&
                    selectedIds.size === filteredTransactions.length
                  }
                  onChange={toggleSelectAll}
                  className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                />
              </th>
              <th
                onClick={() => handleSort('date')}
                className="py-3 px-4 cursor-pointer hover:text-slate-900 transition-colors whitespace-nowrap"
              >
                <div className="flex items-center gap-1">
                  <span>Date</span>
                  <ArrowUpDown className="w-3 h-3 text-slate-400" />
                </div>
              </th>
              <th
                onClick={() => handleSort('description')}
                className="py-3 px-4 cursor-pointer hover:text-slate-900 transition-colors"
              >
                <div className="flex items-center gap-1">
                  <span>Description</span>
                  <ArrowUpDown className="w-3 h-3 text-slate-400" />
                </div>
              </th>
              <th
                onClick={() => handleSort('category')}
                className="py-3 px-4 cursor-pointer hover:text-slate-900 transition-colors whitespace-nowrap"
              >
                <div className="flex items-center gap-1">
                  <span>Category</span>
                  <ArrowUpDown className="w-3 h-3 text-slate-400" />
                </div>
              </th>
              <th className="py-3 px-4 whitespace-nowrap">Type</th>
              <th
                onClick={() => handleSort('amount')}
                className="py-3 px-4 text-right cursor-pointer hover:text-slate-900 transition-colors whitespace-nowrap"
              >
                <div className="flex items-center justify-end gap-1">
                  <span>Amount</span>
                  <ArrowUpDown className="w-3 h-3 text-slate-400" />
                </div>
              </th>
              <th className="py-3 px-4 text-center w-16">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-slate-800">
            {filteredTransactions.length === 0 ? (
              <tr>
                <td colSpan={7} className="text-center py-12 text-slate-500">
                  <p className="font-medium text-slate-700">No transactions match your filter.</p>
                  <p className="text-xs text-slate-400 mt-1">Try resetting the search or category filters.</p>
                </td>
              </tr>
            ) : (
              filteredTransactions.map((tx, idx) => {
                const isEditing = editingId === tx.id;
                const isSelected = selectedIds.has(tx.id);
                const isNegative = tx.amount < 0;
                const categoryStyle =
                  CATEGORY_COLORS[tx.category] || 'bg-slate-50 text-slate-700 border-slate-200';

                return (
                  <tr
                    key={tx.id}
                    className={`hover:bg-slate-50/50 transition-colors ${
                      isSelected ? 'bg-indigo-50/30' : isNegative ? 'bg-slate-50/20' : 'bg-white'
                    }`}
                  >
                    {/* Checkbox */}
                    <td className="py-3 px-4 text-center">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => toggleSelectOne(tx.id)}
                        className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                      />
                    </td>

                    {/* Date */}
                    <td className="py-3 px-4 font-mono text-sm text-slate-600 whitespace-nowrap">
                      {isEditing ? (
                        <input
                          type="date"
                          value={editForm.date || ''}
                          onChange={(e) => setEditForm({ ...editForm, date: e.target.value })}
                          className="p-1 border border-slate-300 rounded text-xs"
                        />
                      ) : (
                        tx.date
                      )}
                    </td>

                    {/* Description */}
                    <td className="py-3 px-4 max-w-md">
                      {isEditing ? (
                        <input
                          type="text"
                          value={editForm.description || ''}
                          onChange={(e) =>
                            setEditForm({ ...editForm, description: e.target.value })
                          }
                          className="w-full p-1 border border-slate-300 rounded text-xs"
                        />
                      ) : (
                        <div>
                          <div className={`text-sm font-medium ${isNegative ? 'text-indigo-600 font-bold' : 'text-slate-800'}`}>
                            {tx.description}
                          </div>
                          {tx.originalDescription && tx.originalDescription !== tx.description && (
                            <div className="text-[11px] text-slate-400 truncate max-w-sm">
                              Raw: {tx.originalDescription.replace(/\n/g, ' ↵ ')}
                            </div>
                          )}
                        </div>
                      )}
                    </td>

                    {/* Category */}
                    <td className="py-3 px-4 whitespace-nowrap">
                      {isEditing ? (
                        <select
                          value={editForm.category || ''}
                          onChange={(e) =>
                            setEditForm({ ...editForm, category: e.target.value })
                          }
                          className="p-1 border border-slate-300 rounded text-xs"
                        >
                          {KNOWN_CATEGORIES.map((c) => (
                            <option key={c} value={c}>
                              {c}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium border ${categoryStyle}`}
                        >
                          {tx.category || 'Other'}
                        </span>
                      )}
                    </td>

                    {/* Type Badge */}
                    <td className="py-3 px-4 whitespace-nowrap">
                      {isNegative ? (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-100 uppercase">
                          <ArrowDownLeft className="w-3 h-3" />
                          Payment
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[10px] font-medium text-slate-500 bg-slate-100 px-2 py-0.5 rounded uppercase">
                          <ArrowUpRight className="w-3 h-3" />
                          Charge
                        </span>
                      )}
                    </td>

                    {/* Amount */}
                    <td className="py-3 px-4 text-right font-mono text-sm whitespace-nowrap">
                      {isEditing ? (
                        <input
                          type="number"
                          step="0.01"
                          value={editForm.amount ?? 0}
                          onChange={(e) =>
                            setEditForm({
                              ...editForm,
                              amount: parseFloat(e.target.value) || 0,
                            })
                          }
                          className="w-24 p-1 border border-slate-300 rounded text-xs text-right"
                        />
                      ) : (
                        <span
                          className={`font-semibold ${isNegative ? 'text-indigo-600 font-bold' : 'text-slate-900'}`}
                        >
                          {isNegative ? '-' : ''}
                          {Math.abs(tx.amount).toLocaleString('en-US', {
                            style: 'currency',
                            currency,
                            minimumFractionDigits: 2,
                          })}
                        </span>
                      )}
                    </td>

                    {/* Actions */}
                    <td className="py-3 px-4 text-center whitespace-nowrap">
                      {isEditing ? (
                        <div className="flex items-center justify-center space-x-1">
                          <button
                            onClick={saveEdit}
                            className="p-1 text-indigo-600 hover:bg-indigo-50 rounded"
                            title="Save Changes"
                          >
                            <Check className="w-4 h-4" />
                          </button>
                          <button
                            onClick={cancelEdit}
                            className="p-1 text-slate-500 hover:bg-slate-200 rounded"
                            title="Cancel Edit"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center justify-center space-x-1 opacity-80 group-hover:opacity-100">
                          <button
                            onClick={() => startEdit(tx)}
                            className="p-1 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded transition-colors"
                            title="Edit transaction"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteRow(tx.id)}
                            className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded transition-colors"
                            title="Delete transaction"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Table Footer with Filtered Totals */}
      <div className="flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 border-t border-slate-100 pt-3 gap-2">
        <div>
          Showing <span className="font-semibold text-slate-900">{filteredTransactions.length}</span> of{' '}
          <span className="font-semibold text-slate-900">{transactions.length}</span> line items
        </div>

        <div className="flex items-center space-x-4">
          <div>
            Filtered Charges:{' '}
            <span className="font-bold text-slate-900">
              ${filteredPurchasesTotal.toFixed(2)}
            </span>
          </div>
          <div>
            Filtered Payments:{' '}
            <span className="font-bold text-indigo-600">
              ${filteredPaymentsTotal.toFixed(2)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
