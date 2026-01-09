
import React, { useState } from 'react';
import { parseMedicineList } from '../services/geminiService';
import { MedicineItem } from '../types';
import { SoftCard } from './ClayCard';
import { COLORS } from '../constants';

interface MedicineOrderProps {
  onAddItems: (items: MedicineItem[]) => void;
}

export const MedicineOrder: React.FC<MedicineOrderProps> = ({ onAddItems }) => {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [items, setItems] = useState<MedicineItem[]>([]);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [error, setError] = useState('');

  const extractNumber = (str: string): number => {
    if (!str) return 0;
    const bnMap: Record<string, string> = { '০': '0', '১': '1', '২': '2', '৩': '3', '৪': '4', '৫': '5', '৬': '6', '৭': '7', '৮': '8', '৯': '9' };
    const sanitized = String(str).replace(/[০-৯]/g, d => bnMap[d]);
    const match = sanitized.match(/(\d+\.?\d*)/);
    return match ? parseFloat(match[0]) : 0;
  };

  const handleParse = async () => {
    if (!input.trim()) return;
    setLoading(true);
    setError('');
    try {
      const parsedItems = await parseMedicineList(input);
      const enrichedItems = parsedItems.map(item => {
        const qtyNum = extractNumber(item.quantity) || 1;
        return {
          ...item,
          unitPrice: item.unitPrice || parseFloat((item.estimatedPrice / qtyNum).toFixed(2))
        };
      });
      setItems(enrichedItems);
      setSelectedIds(new Set(enrichedItems.map(item => item.id)));
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const toggleSelection = (id: string) => {
    const newSelected = new Set(selectedIds);
    if (newSelected.has(id)) newSelected.delete(id);
    else newSelected.add(id);
    setSelectedIds(newSelected);
  };

  const handleItemUpdate = (id: string, field: keyof MedicineItem, value: any) => {
    setItems(prev => prev.map(item => {
      if (item.id !== id) return item;
      const updatedItem = { ...item, [field]: value };
      
      if (field === 'quantity' || field === 'unitPrice') {
        const qty = extractNumber(String(updatedItem.quantity));
        const rate = parseFloat(String(updatedItem.unitPrice)) || 0;
        updatedItem.estimatedPrice = Math.round(qty * rate);
      } else if (field === 'estimatedPrice') {
        const qty = extractNumber(String(updatedItem.quantity)) || 1;
        updatedItem.unitPrice = parseFloat((updatedItem.estimatedPrice / qty).toFixed(2));
      }
      return updatedItem;
    }));
  };

  const handleConfirm = () => {
    const itemsToAdd = items.filter(item => selectedIds.has(item.id));
    if (itemsToAdd.length === 0) return;
    onAddItems(itemsToAdd);
    setItems([]);
    setSelectedIds(new Set());
    setInput('');
  };

  const selectedTotal = items.filter(i => selectedIds.has(i.id)).reduce((acc, curr) => acc + curr.estimatedPrice, 0);

  return (
    <div className="space-y-6 animate-modern pb-20">
      <h2 className="text-2xl font-bold text-slate-900">ওষুধের তালিকা</h2>

      <SoftCard className="!p-4">
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          className="w-full h-40 p-4 soft-inset focus:ring-2 focus:ring-red-100 outline-none resize-none text-slate-700 placeholder:text-slate-300"
          placeholder="উদাহরণ: নাপা ৫টা, এন্টাসিড ১০ পিস..."
        />
        <button
          onClick={handleParse}
          disabled={loading || !input.trim()}
          className="w-full mt-4 py-4 btn-primary flex items-center justify-center gap-2 disabled:opacity-50"
        >
          {loading ? <i className="fa-solid fa-circle-notch animate-spin"></i> : <i className="fa-solid fa-magic"></i>}
          অটোমেটিক লিস্ট করুন
        </button>
      </SoftCard>

      {error && <div className="p-4 bg-red-50 text-red-600 rounded-xl text-sm font-bold text-center">{error}</div>}

      {items.length > 0 && (
        <SoftCard className="!p-0 overflow-hidden animate-modern">
          <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
            <span className="font-bold text-slate-800">পাওয়া গেছে ({items.length})</span>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">সিলেক্ট করুন</span>
          </div>

          <div className="p-4 space-y-2">
            {items.map((item) => (
              <div key={item.id} className="list-item flex items-center gap-3">
                <input 
                  type="checkbox" 
                  checked={selectedIds.has(item.id)}
                  onChange={() => toggleSelection(item.id)}
                  className="w-5 h-5 rounded-lg accent-red-600 cursor-pointer"
                />
                <div className="flex-1 min-w-0">
                  <input 
                    className="w-full bg-transparent font-bold text-slate-800 outline-none truncate"
                    value={item.name}
                    onChange={(e) => handleItemUpdate(item.id, 'name', e.target.value)}
                  />
                  <input 
                    className="text-xs text-slate-400 bg-transparent outline-none"
                    value={item.quantity}
                    onChange={(e) => handleItemUpdate(item.id, 'quantity', e.target.value)}
                  />
                </div>
                <div className="text-right">
                  <span className="text-sm font-bold text-red-600">৳{item.estimatedPrice}</span>
                </div>
              </div>
            ))}
          </div>

          <div className="p-5 bg-slate-50 border-t border-slate-100">
            <div className="flex justify-between items-end mb-5">
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase">সিলেক্টেড মোট</p>
                <h4 className="text-2xl font-black text-slate-900">৳{selectedTotal}</h4>
              </div>
              <button
                onClick={handleConfirm}
                disabled={selectedIds.size === 0}
                className="px-6 py-3 btn-primary disabled:opacity-50"
              >
                কার্টে যোগ করুন
              </button>
            </div>
          </div>
        </SoftCard>
      )}
    </div>
  );
};
