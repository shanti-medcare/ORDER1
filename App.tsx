
import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { MedicineOrder } from './components/MedicineOrder';
import { PrescriptionUpload } from './components/PrescriptionUpload';
import { Cart } from './components/Cart';
import { Admin } from './components/Admin';
import { SoftCard } from './components/ClayCard';
import { Logo } from './components/Logo';
import { View, MedicineItem, Order } from './types';
import { COLORS } from './constants';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<View>('home');
  const [cartItems, setCartItems] = useState<MedicineItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [showSuccess, setShowSuccess] = useState(false);

  useEffect(() => {
    const savedOrders = localStorage.getItem('shanti_orders');
    if (savedOrders) setOrders(JSON.parse(savedOrders));
  }, []);

  const updateOrders = (newOrders: Order[]) => {
    setOrders(newOrders);
    localStorage.setItem('shanti_orders', JSON.stringify(newOrders));
  };

  const handleAddItems = (items: MedicineItem[]) => {
    setCartItems(prev => [...prev, ...items]);
    setCurrentView('cart');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const updateCartItem = (updatedItem: MedicineItem) => {
    setCartItems(prev => prev.map(item => item.id === updatedItem.id ? updatedItem : item));
  };

  const handlePrescriptionUpload = (file: File) => {
    setCurrentView('cart');
    setCartItems(prev => [...prev, {
      id: `pres-${Date.now()}`,
      name: 'প্রেসক্রিপশন অনুযায়ী ওষুধ',
      quantity: '১ কপি',
      estimatedPrice: 0,
      unitPrice: 0
    }]);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePlaceOrder = (details: Partial<Order>) => {
    const newOrder: Order = {
      id: `ORD-${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
      customerName: details.customerName!,
      phone: details.phone!,
      address: details.address!,
      items: cartItems,
      deliveryCharge: details.deliveryCharge!,
      total: details.total!,
      paymentMethod: details.paymentMethod!,
      status: 'pending',
      timestamp: Date.now(),
    };

    updateOrders([...orders, newOrder]);
    setCartItems([]);
    setShowSuccess(true);
    setCurrentView('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setTimeout(() => setShowSuccess(false), 5000);
  };

  return (
    <div className="min-h-screen max-w-md mx-auto relative bg-white shadow-sm ring-1 ring-slate-100 overflow-x-hidden">
      <Header 
        onAdminTrigger={() => setCurrentView('admin')} 
        onHomeClick={() => setCurrentView('home')} 
      />

      {showSuccess && (
        <div className="fixed top-20 left-4 right-4 z-[200] bg-slate-900 text-white p-4 rounded-2xl shadow-xl flex items-center gap-3 animate-modern">
          <div className="w-10 h-10 rounded-full bg-green-500 flex items-center justify-center">
            <i className="fa-solid fa-check"></i>
          </div>
          <div>
            <p className="font-bold text-sm">অর্ডার সফল হয়েছে!</p>
            <p className="text-[10px] opacity-70">আমরা শীঘ্রই যোগাযোগ করবো।</p>
          </div>
        </div>
      )}

      <main className="p-4 pt-6">
        {currentView === 'home' && (
          <div className="space-y-10 pb-20 animate-modern">
            <section className="flex flex-col items-center py-4 text-center">
              <div className="w-32 mb-6">
                <Logo hideText />
              </div>
              
              <h2 className="text-3xl font-extrabold text-slate-900 leading-tight">
                সাস্থের পাশে,<br />
                <span className="text-red-600">শান্তির সাথে</span>
              </h2>
              
              <p className="text-slate-400 text-xs mt-3 font-medium tracking-wide">
                আধুনিক ডিজিটাল ফার্মেসি সেবা
              </p>
            </section>

            <div className="grid grid-cols-1 gap-4">
              <SoftCard 
                onClick={() => setCurrentView('ai-order')}
                className="flex items-center gap-5 !p-5 border-l-4 border-l-red-500"
              >
                <div className="w-14 h-14 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center text-2xl">
                  <i className="fa-solid fa-list-check"></i>
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-800">ওষুধের তালিকা</h3>
                  <p className="text-xs text-slate-500">লিখে বা কপি করে পাঠান</p>
                </div>
                <div className="ml-auto text-slate-300">
                  <i className="fa-solid fa-chevron-right text-xs"></i>
                </div>
              </SoftCard>

              <SoftCard 
                onClick={() => setCurrentView('upload')}
                className="flex items-center gap-5 !p-5 border-l-4 border-l-blue-500"
              >
                <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center text-2xl">
                  <i className="fa-solid fa-camera"></i>
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-800">ছবি তুলে পাঠান</h3>
                  <p className="text-xs text-slate-500">প্রেসক্রিপশন আপলোড করুন</p>
                </div>
                <div className="ml-auto text-slate-300">
                  <i className="fa-solid fa-chevron-right text-xs"></i>
                </div>
              </SoftCard>
            </div>

            <div className="grid grid-cols-3 gap-3 pt-4">
              {[
                { label: 'হোম ডেলিভারি', icon: 'fa-truck-fast', color: 'text-red-500' },
                { label: '১০০% আসল', icon: 'fa-shield-check', color: 'text-green-600' },
                { label: 'সাপোর্ট', icon: 'fa-headset', color: 'text-blue-500' }
              ].map((f, i) => (
                <div key={i} className="flex flex-col items-center gap-2 p-3 bg-slate-50 rounded-2xl">
                  <i className={`fa-solid ${f.icon} ${f.color} text-xl`}></i>
                  <span className="text-[10px] font-bold text-slate-600 text-center leading-tight">{f.label}</span>
                </div>
              ))}
            </div>
            
            <Footer />
          </div>
        )}

        {currentView === 'ai-order' && <MedicineOrder onAddItems={handleAddItems} />}
        {currentView === 'upload' && <PrescriptionUpload onUpload={handlePrescriptionUpload} />}
        {currentView === 'cart' && (
          <Cart 
            items={cartItems} 
            onRemoveItem={(id) => setCartItems(prev => prev.filter(i => i.id !== id))}
            onUpdateItem={updateCartItem}
            onSubmit={handlePlaceOrder}
          />
        )}
        {currentView === 'admin' && (
          <Admin 
            orders={orders} 
            onComplete={(id) => updateOrders(orders.map(o => o.id === id ? { ...o, status: 'completed' } : o))}
            onBulkComplete={(ids) => {
              const idSet = new Set(ids);
              updateOrders(orders.map(o => idSet.has(o.id) ? { ...o, status: 'completed' } : o));
            }}
          />
        )}
      </main>

      {currentView !== 'cart' && cartItems.length > 0 && (
        <button
          onClick={() => setCurrentView('cart')}
          className="fixed bottom-8 right-6 w-14 h-14 rounded-2xl bg-slate-900 text-white shadow-xl flex items-center justify-center z-[150] transition-transform active:scale-90"
        >
          <i className="fa-solid fa-shopping-cart text-lg"></i>
          <span className="absolute -top-1.5 -right-1.5 w-6 h-6 rounded-full bg-red-600 text-white text-[10px] font-bold flex items-center justify-center border-2 border-white">
            {cartItems.length}
          </span>
        </button>
      )}
    </div>
  );
};

export default App;
