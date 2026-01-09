
import React, { useState } from 'react';
import { Order } from '../types';
import { ClayCard } from './ClayCard';
import { COLORS } from '../constants';

interface AdminProps {
  orders: Order[];
  onComplete: (id: string) => void;
  onBulkComplete: (ids: string[]) => void;
}

export const Admin: React.FC<AdminProps> = ({ orders, onComplete, onBulkComplete }) => {
  const [selectedOrderIds, setSelectedOrderIds] = useState<Set<string>>(new Set());

  const toggleOrderSelection = (id: string) => {
    const next = new Set(selectedOrderIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelectedOrderIds(next);
  };

  const handlePrint = (order: Order) => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    printWindow.document.write(`
      <html>
        <head>
          <title>Invoice - ${order.id}</title>
          <style>
            @page { size: 80mm auto; margin: 0; }
            body { 
              width: 80mm; 
              margin: 0; 
              padding: 5mm; 
              font-family: 'Courier New', Courier, monospace; 
              font-size: 12px;
              color: #000;
            }
            .center { text-align: center; }
            .header { border-bottom: 1px dashed #000; padding-bottom: 5mm; margin-bottom: 5mm; }
            .footer { border-top: 1px dashed #000; margin-top: 5mm; padding-top: 5mm; text-align: center; }
            .item-table { width: 100%; margin-bottom: 5mm; }
            .item-table th { border-bottom: 1px solid #000; text-align: left; }
            .item-table td { padding: 2mm 0; }
            .total-section { text-align: right; font-weight: bold; font-size: 14px; }
            .details { margin-bottom: 5mm; font-size: 11px; }
            @media print {
              body { width: 80mm; }
            }
          </style>
        </head>
        <body>
          <div class="header center">
            <h2 style="margin: 0;">শান্তি মেডিকেয়ার</h2>
            <p style="margin: 5px 0;">সাস্থের পাশে, শান্তির সাথে</p>
          </div>
          
          <div class="details">
            <p><strong>আইডি:</strong> ${order.id}</p>
            <p><strong>তারিখ:</strong> ${new Date(order.timestamp).toLocaleString('bn-BD')}</p>
            <p><strong>গ্রাহক:</strong> ${order.customerName}</p>
            <p><strong>ফোন:</strong> ${order.phone}</p>
            <p><strong>ঠিকানা:</strong> ${order.address}</p>
          </div>

          <table class="item-table">
            <thead>
              <tr>
                <th>আইটেম</th>
                <th>পরিমাণ</th>
                <th style="text-align: right;">দাম</th>
              </tr>
            </thead>
            <tbody>
              ${order.items.map(item => `
                <tr>
                  <td>${item.name}</td>
                  <td>${item.quantity}</td>
                  <td style="text-align: right;">৳${item.estimatedPrice}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>

          <div class="total-section">
            <p>সাবটোটাল: ৳${order.total - order.deliveryCharge}</p>
            <p>ডেলিভারি: ৳${order.deliveryCharge}</p>
            <p style="font-size: 18px; border-top: 1px double #000; padding-top: 5px;">মোট: ৳${order.total}</p>
          </div>

          <div class="footer">
            <p>আমাদের থেকে ওষুধ কেনার জন্য ধন্যবাদ!</p>
            <p>সুস্থ থাকুন, শান্তিতে থাকুন।</p>
          </div>
        </body>
      </html>
    `);
    printWindow.document.close();
    setTimeout(() => {
      printWindow.print();
    }, 500);
  };

  const handleBulkCompleteAction = () => {
    if (selectedOrderIds.size === 0) return;
    onBulkComplete(Array.from(selectedOrderIds));
    setSelectedOrderIds(new Set());
  };

  const handleBulkPrint = () => {
    const selectedOrders = orders.filter(o => selectedOrderIds.has(o.id));
    selectedOrders.forEach(o => handlePrint(o));
  };

  const toggleSelectAll = () => {
    if (selectedOrderIds.size === orders.length) {
      setSelectedOrderIds(new Set());
    } else {
      setSelectedOrderIds(new Set(orders.map(o => o.id)));
    }
  };

  return (
    <div className="space-y-6 pb-32">
      <div className="flex justify-between items-center px-4">
        <h2 className="text-2xl font-bold">অ্যাডমিন প্যানেল</h2>
        <span className="bg-red-100 text-red-600 px-3 py-1 rounded-full text-xs font-bold">ম্যানেজমেন্ট</span>
      </div>

      {orders.length > 0 && (
        <div className="px-4 flex gap-2">
          <button 
            onClick={toggleSelectAll}
            className="flex-1 py-3 rounded-2xl bg-white border border-gray-100 text-xs font-bold text-slate-600 shadow-sm active:scale-95 transition-all"
          >
            {selectedOrderIds.size === orders.length ? 'সিলেকশন মুছুন' : 'সব সিলেক্ট করুন'}
          </button>
        </div>
      )}
      
      {orders.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <i className="fa-solid fa-box-open text-5xl mb-4 block opacity-20"></i>
          কোনো অর্ডার পাওয়া যায়নি
        </div>
      ) : (
        <div className="space-y-4 px-4">
          {orders.sort((a, b) => b.timestamp - a.timestamp).map((order) => (
            <div key={order.id} className="relative">
              <div 
                onClick={() => toggleOrderSelection(order.id)}
                className={`absolute left-[-10px] top-1/2 -translate-y-1/2 w-8 h-8 rounded-full z-10 flex items-center justify-center transition-all cursor-pointer ${
                  selectedOrderIds.has(order.id) ? 'bg-red-600 text-white' : 'bg-white border-2 border-gray-200'
                }`}
              >
                {selectedOrderIds.has(order.id) && <i className="fa-solid fa-check text-xs"></i>}
              </div>
              <ClayCard className={`${order.status === 'completed' ? 'opacity-60 saturate-50' : ''} ml-4`}>
                <div className="flex justify-between items-start mb-4">
                  <div onClick={() => toggleOrderSelection(order.id)} className="cursor-pointer">
                    <h3 className="font-bold text-lg leading-tight">{order.customerName}</h3>
                    <p className="text-xs text-gray-500">{new Date(order.timestamp).toLocaleString('bn-BD')}</p>
                  </div>
                  <div className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                    order.status === 'completed' ? 'bg-gray-200 text-gray-600' : 'bg-green-100 text-green-700'
                  }`}>
                    {order.status === 'completed' ? 'ডেলিভারি হয়েছে' : 'পেন্ডিং'}
                  </div>
                </div>
                
                <div className="text-sm space-y-1 mb-6 bg-gray-50/50 p-3 rounded-2xl clay-inset">
                  <p><i className="fa-solid fa-phone-volume mr-2 text-red-400"></i> {order.phone}</p>
                  <p className="line-clamp-2"><i className="fa-solid fa-location-dot mr-2 text-red-400"></i> {order.address}</p>
                  <p><i className="fa-solid fa-money-bill-wave mr-2 text-green-500"></i> {order.paymentMethod.toUpperCase()}</p>
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={(e) => { e.stopPropagation(); handlePrint(order); }}
                    className="flex-1 py-3 rounded-2xl bg-white border border-gray-100 font-bold flex items-center justify-center gap-2 shadow-sm active:scale-95 transition-all"
                  >
                    <i className="fa-solid fa-print text-gray-400"></i> প্রিন্ট
                  </button>
                  {order.status === 'pending' && (
                    <button
                      onClick={(e) => { e.stopPropagation(); onComplete(order.id); }}
                      className="flex-1 py-3 rounded-2xl text-white font-bold shadow-lg shadow-green-100 active:scale-95 transition-all"
                      style={{ backgroundColor: COLORS.success }}
                    >
                      কমপ্লিট
                    </button>
                  )}
                </div>
              </ClayCard>
            </div>
          ))}
        </div>
      )}

      {selectedOrderIds.size > 0 && (
        <div className="fixed bottom-6 left-4 right-4 z-[100] animate-in slide-in-from-bottom-10 duration-300">
          <div className="bg-slate-900/90 backdrop-blur-md text-white p-4 rounded-[2rem] shadow-2xl flex items-center justify-between gap-4">
            <div className="pl-2">
              <p className="text-xs font-bold opacity-70">নির্বাচিত: {selectedOrderIds.size}</p>
            </div>
            <div className="flex gap-2">
              <button 
                onClick={handleBulkPrint}
                className="px-4 py-2 bg-white/10 hover:bg-white/20 rounded-xl text-xs font-bold transition-all"
              >
                <i className="fa-solid fa-print mr-1"></i> সব প্রিন্ট
              </button>
              <button 
                onClick={handleBulkCompleteAction}
                className="px-4 py-2 bg-green-500 hover:bg-green-600 rounded-xl text-xs font-bold transition-all"
              >
                <i className="fa-solid fa-check-double mr-1"></i> সব কমপ্লিট
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
