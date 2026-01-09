
import React, { useState } from 'react';
import { MedicineItem, DeliveryZone, Order } from '../types';
import { ClayCard } from './ClayCard';
import { COLORS, DELIVERY_ZONES, MIN_ORDER_VALUE } from '../constants';

interface CartProps {
  items: MedicineItem[];
  onRemoveItem: (id: string) => void;
  onUpdateItem: (item: MedicineItem) => void;
  onSubmit: (orderDetails: Partial<Order>) => void;
}

export const Cart: React.FC<CartProps> = ({ items, onRemoveItem, onUpdateItem, onSubmit }) => {
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [selectedZone, setSelectedZone] = useState<DeliveryZone>(DELIVERY_ZONES[0]);
  const [paymentMethod, setPaymentMethod] = useState<'bkash' | 'nagad' | 'rocket' | 'cod'>('cod');

  const subtotal = items.reduce((sum, item) => sum + (Number(item.estimatedPrice) || 0), 0);
  const total = subtotal + selectedZone.charge;
  const isMinOrderMet = subtotal >= MIN_ORDER_VALUE;

  const extractNumber = (str: string): number => {
    if (!str) return 0;
    const bnMap: Record<string, string> = { '০': '0', '১': '1', '২': '2', '৩': '3', '৪': '4', '৫': '5', '৬': '6', '৭': '7', '৮': '8', '৯': '9' };
    const sanitized = String(str).replace(/[০-৯]/g, d => bnMap[d]);
    const match = sanitized.match(/(\d+\.?\d*)/);
    return match ? parseFloat(match[0]) : 0;
  };

  const handleCheckout = () => {
    if (!customerName || !phone || !address) {
      alert('সবগুলো ঘর পূরণ করুন');
      return;
    }
    if (!isMinOrderMet) {
      alert(`সর্বনিম্ন অর্ডার ২০০ টাকা হতে হবে।`);
      return;
    }
    onSubmit({ customerName, phone, address, deliveryCharge: selectedZone.charge, total, paymentMethod });
  };

  const updateLineItem = (item: MedicineItem, field: keyof MedicineItem, value: any) => {
    const updated = { ...item, [field]: value };
    if (field === 'quantity' || field === 'unitPrice') {
      const qty = extractNumber(String(updated.quantity));
      const rate = parseFloat(String(updated.unitPrice)) || 0;
      updated.estimatedPrice = Math.round(qty * rate);
    } else if (field === 'estimatedPrice') {
      const qty = extractNumber(String(updated.quantity)) || 1;
      updated.unitPrice = parseFloat((updated.estimatedPrice / qty).toFixed(2));
    }
    onUpdateItem(updated);
  };

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-gray-400 animate-in fade-in zoom-in duration-500">
        <div className="w-24 h-24 bg-white shadow-clay-inset rounded-full flex items-center justify-center mb-6">
          <i className="fa-solid fa-cart-flatbed text-4xl opacity-20"></i>
        </div>
        <p className="text-xl font-black text-slate-800">কার্ট খালি</p>
        <p className="text-sm mt-2 font-bold">ওষুধ যোগ করতে হোম পেজে ফিরে যান</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-52">
      <ClayCard className="!p-0 overflow-hidden rural-border">
        <div className="p-6 bg-slate-50 border-b border-gray-100 flex justify-between items-center">
          <h2 className="text-xl font-black flex items-center gap-2 text-slate-800">
            <i className="fa-solid fa-clipboard-list text-red-600"></i> আপনার অর্ডার
          </h2>
          <div className="gamcha-accent px-4 py-1.5 rounded-2xl border border-red-200">
             <span className="text-[10px] font-black text-red-600 uppercase tracking-widest">{items.length} ITEMS</span>
          </div>
        </div>

        <div className="hisaab-khata">
          {items.map((item) => (
            <div key={item.id} className="khata-row group py-2">
               <button onClick={() => onRemoveItem(item.id)} className="shrink-0 w-8 h-8 rounded-xl bg-red-50 text-red-400 mr-4 z-20 hover:scale-110 active:scale-90 transition-all">
                  <i className="fa-solid fa-trash-can text-xs"></i>
               </button>
               <div className="flex-1 grid grid-cols-12 gap-2 items-center">
                  <div className="col-span-5">
                    <p className="font-bold text-slate-800 text-xs truncate">{item.name}</p>
                  </div>
                  <div className="col-span-3">
                    <input 
                      type="text"
                      value={item.quantity}
                      onChange={(e) => updateLineItem(item, 'quantity', e.target.value)}
                      className="w-full bg-white/50 text-[11px] font-bold text-center focus:outline-none clay-inset p-2 rounded-lg border-none"
                    />
                  </div>
                  <div className="col-span-4 text-right pr-2">
                    <div className="flex items-center justify-end font-black text-red-600">
                      <span className="text-[10px] mr-1">৳</span>
                      <input 
                        type="number"
                        value={item.estimatedPrice}
                        onChange={(e) => updateLineItem(item, 'estimatedPrice', parseFloat(e.target.value) || 0)}
                        className="w-full max-w-[4rem] bg-white/50 text-right focus:outline-none clay-inset p-2 rounded-lg border-none"
                      />
                    </div>
                  </div>
               </div>
            </div>
          ))}
        </div>

        <div className="p-8 bg-[#fffdf7] border-t-2 border-dashed border-gray-100">
           <div className="flex justify-between items-center">
             <div>
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">সাবটোটাল</p>
                <span className="text-3xl font-black text-slate-800 leading-none">৳ {subtotal}</span>
             </div>
             {!isMinOrderMet && (
              <div className="bg-red-50 px-4 py-2 rounded-2xl border border-red-100 flex items-center gap-2 animate-pulse">
                <i className="fa-solid fa-circle-exclamation text-red-500 text-xs"></i>
                <p className="text-[9px] font-black text-red-700 leading-tight">
                  অর্ডারের জন্য আরও ৳{MIN_ORDER_VALUE - subtotal} প্রয়োজন
                </p>
              </div>
            )}
           </div>
        </div>
      </ClayCard>

      <ClayCard className="rural-border">
        <h3 className="text-xl font-black mb-6 flex items-center gap-2">
          <i className="fa-solid fa-map-location-dot text-red-600"></i> ডেলিভারি তথ্য
        </h3>
        <div className="space-y-4">
          <input
            placeholder="আপনার নাম"
            className="w-full p-5 clay-inset focus:outline-none border-none bg-white font-bold text-slate-700 placeholder:text-gray-300"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
          />
          <input
            placeholder="মোবাইল নম্বর"
            className="w-full p-5 clay-inset focus:outline-none border-none bg-white font-bold text-slate-700 placeholder:text-gray-300"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            type="tel"
          />
          <textarea
            placeholder="বিস্তারিত ঠিকানা লিখুন (যেমন: বাড়ি নং, রাস্তার নাম)"
            className="w-full p-5 clay-inset focus:outline-none h-28 resize-none border-none bg-white font-bold text-slate-700 placeholder:text-gray-300"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
          />
          
          <div className="pt-4">
            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4 flex items-center gap-2">
               ডেলিভারি এলাকা <i className="fa-solid fa-caret-down"></i>
            </p>
            <div className="space-y-3">
              {DELIVERY_ZONES.map((zone) => (
                <button
                  key={zone.name}
                  onClick={() => setSelectedZone(zone)}
                  className={`w-full p-5 rounded-3xl border-2 flex justify-between items-center transition-all ${
                    selectedZone.name === zone.name ? 'border-red-500 bg-red-50 shadow-lg scale-[1.02]' : 'border-gray-100 bg-white shadow-sm'
                  }`}
                >
                  <div className="text-left flex items-center gap-4">
                    <div className={`w-6 h-6 rounded-full border-4 ${selectedZone.name === zone.name ? 'border-red-500' : 'border-gray-200'}`}></div>
                    <div>
                      <p className="font-black text-sm text-slate-800">{zone.name}</p>
                      <p className="text-[10px] font-bold text-gray-400">{zone.distance}</p>
                    </div>
                  </div>
                  <span className="font-black text-red-600">৳ {zone.charge}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </ClayCard>

      <ClayCard className="rural-border">
        <h3 className="text-xl font-black mb-6 flex items-center gap-2">
           <i className="fa-solid fa-hand-holding-dollar text-red-600"></i> পেমেন্ট মেথড
        </h3>
        <div className="grid grid-cols-2 gap-4">
          {[
            { id: 'cod', name: 'ক্যাশ অন ডেলিভারি', icon: 'fa-truck-ramp-box' },
            { id: 'bkash', name: 'বিকাশ পেমেন্ট', icon: 'fa-wallet' },
            { id: 'nagad', name: 'নগদ পেমেন্ট', icon: 'fa-wallet' },
            { id: 'rocket', name: 'রকেট পেমেন্ট', icon: 'fa-wallet' },
          ].map((method) => (
            <button
              key={method.id}
              onClick={() => setPaymentMethod(method.id as any)}
              className={`p-5 rounded-3xl border-2 flex flex-col items-center gap-3 transition-all ${
                paymentMethod === method.id ? 'border-red-500 bg-red-50 shadow-lg scale-[1.05]' : 'border-gray-100 bg-white shadow-sm'
              }`}
            >
              <i className={`fa-solid ${method.icon} text-2xl ${paymentMethod === method.id ? 'text-red-500' : 'text-gray-300'}`}></i>
              <span className="text-[10px] font-black uppercase text-center leading-tight">{method.name}</span>
            </button>
          ))}
        </div>
      </ClayCard>

      <div className="fixed bottom-0 left-0 right-0 p-5 pb-12 bg-white/90 backdrop-blur-xl shadow-[0_-15px_50px_rgba(0,0,0,0.1)] flex items-center justify-between gap-6 z-[60] rounded-t-[3.5rem] border-t-2 border-red-50">
        <div className="flex flex-col pl-4">
          <span className="text-[10px] text-gray-400 font-black uppercase tracking-widest">সর্বমোট পরিশোধযোগ্য</span>
          <span className="text-3xl font-black text-red-600 tracking-tight leading-none">৳ {total}</span>
        </div>
        <button
          onClick={handleCheckout}
          className="flex-1 py-5 rounded-[2rem] font-black text-white shadow-2xl shadow-red-200 clay-button-red active:scale-95 transition-all text-xl flex items-center justify-center gap-3"
        >
          <i className="fa-solid fa-circle-check"></i> কনফার্ম
        </button>
      </div>
    </div>
  );
};
