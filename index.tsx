
import { GoogleGenAI, Type } from "@google/genai";

// --- Types & Constants ---
const COLORS = { primary: '#dc2626', success: '#059669' };
const DELIVERY_ZONES = [
  { name: 'সরদারপাড়া', distance: '১-২ কিমি', charge: 20 },
  { name: 'পার্শ্ববর্তী এলাকা', distance: '৩ কিমি', charge: 30 },
  { name: 'দূরবর্তী এলাকা', distance: '৪-৫ কিমি', charge: 40 },
];
const MIN_ORDER_VALUE = 200;

// --- State ---
let state = {
  currentView: 'home',
  cart: [] as any[],
  orders: JSON.parse(localStorage.getItem('shanti_orders') || '[]') as any[],
  selectedZone: DELIVERY_ZONES[0],
  paymentMethod: 'cod' as 'cod' | 'bkash' | 'nagad' | 'rocket',
  customerInfo: { name: '', phone: '', address: '' },
  isParsing: false,
  error: null as string | null,
  showSuccess: false,
  tempItems: null as any[] | null,
  groundingSources: [] as any[],
  lastInput: ''
};

// --- Helpers ---
const saveOrders = () => localStorage.setItem('shanti_orders', JSON.stringify(state.orders));

// --- Components (HTML Templates) ---
const LogoSVG = (hideText = false) => `
  <div class="flex flex-col items-center">
    <svg viewBox="0 0 100 100" class="w-full h-auto drop-shadow-lg" fill="none">
      <path d="M20,60 C10,50 15,30 35,25 M45,75 C25,80 10,70 15,55" stroke="#dc2626" stroke-width="6" stroke-linecap="round" />
      <path d="M45,75 C70,70 85,55 85,40 L95,45 L85,25 L65,35 L75,40 C75,50 65,65 45,75" fill="#dc2626" />
      <rect x="38" y="20" width="24" height="60" rx="12" fill="#dc2626" />
      <rect x="44" y="55" width="12" height="10" fill="white" rx="1" />
    </svg>
    ${!hideText ? `
      <div class="text-center mt-2">
        <h1 class="text-2xl font-black text-red-600">শান্তি মেডিকেয়ার</h1>
        <p class="text-[10px] font-bold text-gray-400">সাস্থের পাশে, শান্তির সাথে</p>
      </div>
    ` : ''}
  </div>
`;

const Header = () => `
  <header class="sticky top-0 z-[100] bg-white/80 backdrop-blur-xl px-4 py-4 flex items-center justify-between border-b border-slate-100">
    <div id="logo-trigger" class="w-10 h-10 transition-all cursor-pointer">${LogoSVG(true)}</div>
    <div onclick="navigate('home')" class="flex-1 px-4 cursor-pointer">
      <h1 class="text-lg font-bold text-slate-900">শান্তি <span class="text-red-600">মেডিকেয়ার</span></h1>
    </div>
    <div class="flex flex-col items-end">
      <div class="flex items-center gap-1.5 bg-green-50 px-2.5 py-1 rounded-full border border-green-100">
        <div class="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></div>
        <span class="text-[10px] font-bold text-green-700">খোলা আছে</span>
      </div>
      <span class="text-[9px] font-medium text-slate-400 mt-0.5">সকাল ৮ - রাত ৮</span>
    </div>
  </header>
`;

const HomeView = () => `
  <div class="space-y-10 p-4 pt-6 animate-modern">
    <section class="flex flex-col items-center py-4 text-center">
      <div class="w-32 mb-6">${LogoSVG(true)}</div>
      <h2 class="text-3xl font-extrabold text-slate-900 leading-tight">সাস্থের পাশে,<br><span class="text-red-600">শান্তির সাথে</span></h2>
      <div class="mt-4 px-4 py-1.5 bg-slate-50 rounded-full border border-slate-100 flex items-center gap-2">
        <i class="fa-regular fa-clock text-red-500 text-[10px]"></i>
        <span class="text-[10px] font-bold text-slate-500">প্রতিদিন: সকাল ৮ টা থেকে রাত ৮ টা পর্যন্ত</span>
      </div>
    </section>

    <div class="grid grid-cols-1 gap-4">
      <div onclick="navigate('ai-order')" class="soft-card flex items-center gap-5 p-5 border-l-4 border-l-red-500 cursor-pointer hover:shadow-lg transition-all">
        <div class="w-14 h-14 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center text-2xl"><i class="fa-solid fa-list-check"></i></div>
        <div>
          <h3 class="text-lg font-bold text-slate-800">ওষুধের তালিকা</h3>
          <p class="text-xs text-slate-500">লিখে বা কপি করে পাঠান</p>
        </div>
        <div class="ml-auto text-slate-300"><i class="fa-solid fa-chevron-right text-xs"></i></div>
      </div>

      <div onclick="navigate('upload')" class="soft-card flex items-center gap-5 p-5 border-l-4 border-l-blue-500 cursor-pointer hover:shadow-lg transition-all">
        <div class="w-14 h-14 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center text-2xl"><i class="fa-solid fa-camera"></i></div>
        <div>
          <h3 class="text-lg font-bold text-slate-800">ছবি তুলে পাঠান</h3>
          <p class="text-xs text-slate-500">প্রেসক্রিপশন আপলোড করুন</p>
        </div>
        <div class="ml-auto text-slate-300"><i class="fa-solid fa-chevron-right text-xs"></i></div>
      </div>
    </div>

    <div class="grid grid-cols-3 gap-3 pt-4">
      <div class="flex flex-col items-center gap-2 p-3 bg-slate-50 rounded-2xl">
        <i class="fa-solid fa-truck-fast text-red-500 text-xl"></i>
        <span class="text-[10px] font-bold text-slate-600 text-center">হোম ডেলিভারি</span>
      </div>
      <div class="flex flex-col items-center gap-2 p-3 bg-slate-50 rounded-2xl">
        <i class="fa-solid fa-shield-check text-green-600 text-xl"></i>
        <span class="text-[10px] font-bold text-slate-600 text-center">১০০% আসল</span>
      </div>
      <div class="flex flex-col items-center gap-2 p-3 bg-slate-50 rounded-2xl">
        <i class="fa-solid fa-headset text-blue-500 text-xl"></i>
        <span class="text-[10px] font-bold text-slate-600 text-center">সাপোর্ট</span>
      </div>
    </div>
  </div>
`;

const AIOrderView = () => {
  const subtotal = state.tempItems?.reduce((a, b) => a + b.estimatedPrice, 0) || 0;
  return `
  <div class="space-y-6 p-4 animate-modern pb-20">
    <h2 class="text-2xl font-bold text-slate-900">ওষুধের তালিকা</h2>
    <div class="soft-card p-4">
      <textarea id="ai-input" class="w-full h-40 p-4 soft-inset focus:ring-2 focus:ring-red-100 outline-none resize-none text-slate-700 placeholder:text-slate-300" placeholder="উদাহরণ: নাপা ৫টা, এন্টাসিড ১০ পিস...">${state.lastInput || ''}</textarea>
      <button onclick="parseList()" class="w-full mt-4 py-4 btn-primary flex items-center justify-center gap-2" ${state.isParsing ? 'disabled' : ''}>
        ${state.isParsing ? '<i class="fa-solid fa-circle-notch animate-spin"></i> প্রসেস হচ্ছে...' : '<i class="fa-solid fa-magic"></i> অটোমেটিক লিস্ট করুন'}
      </button>
      <p class="text-[9px] text-center text-slate-400 mt-2 italic"><i class="fa-brands fa-google mr-1"></i> Google Search দ্বারা সঠিক বাজারদর যাচাই করা হবে</p>
    </div>

    ${state.error ? `<div class="p-4 bg-red-50 text-red-600 rounded-xl text-sm font-bold text-center">${state.error}</div>` : ''}

    ${state.tempItems ? `
      <div class="soft-card !p-0 overflow-hidden animate-modern">
        <div class="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
          <span class="font-bold">পাওয়া গেছে (${state.tempItems.length})</span>
        </div>
        <div class="p-4 space-y-2">
          ${state.tempItems.map(item => `
            <div class="flex items-center gap-3 py-2 border-b border-slate-50 last:border-0">
              <div class="flex-1 min-w-0">
                <p class="font-bold text-slate-800 truncate">${item.name}</p>
                <p class="text-xs text-slate-400">${item.quantity}</p>
              </div>
              <div class="text-right font-bold text-red-600">৳${item.estimatedPrice}</div>
            </div>
          `).join('')}
        </div>
        
        ${state.groundingSources.length > 0 ? `
          <div class="p-4 bg-blue-50/30 border-t border-slate-100">
            <p class="text-[10px] font-bold text-slate-400 uppercase mb-2">তথ্যসূত্র (Verified Sources):</p>
            <div class="flex flex-wrap gap-2">
              ${state.groundingSources.map(source => `
                <a href="${source.web?.uri}" target="_blank" class="text-[10px] bg-white px-2 py-1 rounded-lg border border-slate-100 text-blue-600 flex items-center gap-1 hover:bg-blue-50">
                  <i class="fa-solid fa-link text-[8px]"></i> ${source.web?.title || 'Source'}
                </a>
              `).join('')}
            </div>
          </div>
        ` : ''}

        <div class="p-5 bg-slate-50 border-t border-slate-100 flex justify-between items-center">
          <div>
            <p class="text-[10px] font-bold text-slate-400">মোট আনুমানিক</p>
            <h4 class="text-2xl font-black text-slate-900">৳${subtotal}</h4>
          </div>
          <button onclick="addToCartFromAI()" class="px-6 py-3 btn-primary">কার্টে যোগ করুন</button>
        </div>
      </div>
    ` : ''}
  </div>
`;
}

const CartView = () => {
  if (state.cart.length === 0) return `
    <div class="flex flex-col items-center justify-center py-24 text-gray-400 animate-modern">
      <div class="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center mb-6">
        <i class="fa-solid fa-cart-flatbed text-4xl opacity-20"></i>
      </div>
      <p class="text-xl font-bold text-slate-800">কার্ট খালি</p>
      <button onclick="navigate('home')" class="mt-4 text-red-600 font-bold">ওষুধ যোগ করুন</button>
    </div>
  `;

  const subtotal = state.cart.reduce((s, i) => s + i.estimatedPrice, 0);
  const total = subtotal + state.selectedZone.charge;
  const isMinOrderMet = subtotal >= MIN_ORDER_VALUE;

  return `
    <div class="space-y-6 p-4 pb-40 animate-modern">
      <div class="soft-card !p-0 overflow-hidden border-t-4 border-red-500">
        <div class="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
          <h2 class="text-lg font-bold">আপনার অর্ডার</h2>
          <span class="text-xs font-bold text-slate-400">${state.cart.length} আইটেম</span>
        </div>
        <div class="p-4 space-y-4">
          ${state.cart.map(item => `
            <div class="flex items-center gap-4">
              <button onclick="removeFromCart('${item.id}')" class="text-red-300 hover:text-red-500"><i class="fa-solid fa-trash-can text-sm"></i></button>
              <div class="flex-1 min-w-0">
                <p class="font-bold text-slate-800 text-sm truncate">${item.name}</p>
                <p class="text-[10px] text-slate-400">${item.quantity}</p>
              </div>
              <div class="font-bold text-red-600">৳${item.estimatedPrice}</div>
            </div>
          `).join('')}
        </div>
        <div class="p-6 bg-slate-50 border-t border-slate-100">
          <div class="flex justify-between items-center">
            <span class="text-sm font-bold text-slate-500">সাবটোটাল</span>
            <span class="text-xl font-black text-slate-900">৳${subtotal}</span>
          </div>
          ${!isMinOrderMet ? `<p class="mt-2 text-[10px] font-bold text-red-500 text-center animate-pulse">অর্ডারের জন্য আরও ৳${MIN_ORDER_VALUE - subtotal} প্রয়োজন</p>` : ''}
        </div>
      </div>

      <div class="soft-card space-y-4">
        <h3 class="text-lg font-bold flex items-center gap-2"><i class="fa-solid fa-map-location-dot text-red-500"></i> ডেলিভারি তথ্য</h3>
        <input oninput="updateInfo('name', this.value)" value="${state.customerInfo.name}" placeholder="আপনার নাম" class="w-full p-4 soft-inset bg-white font-bold outline-none border-0">
        <input oninput="updateInfo('phone', this.value)" value="${state.customerInfo.phone}" type="tel" placeholder="মোবাইল নম্বর" class="w-full p-4 soft-inset bg-white font-bold outline-none border-0">
        <textarea oninput="updateInfo('address', this.value)" placeholder="বিস্তারিত ঠিকানা" class="w-full p-4 soft-inset bg-white font-bold outline-none border-0 h-24 resize-none">${state.customerInfo.address}</textarea>
        
        <p class="text-[10px] font-bold text-slate-400 uppercase pt-4">ডেলিভারি এলাকা</p>
        <div class="space-y-2">
          ${DELIVERY_ZONES.map(zone => `
            <div onclick="selectZone('${zone.name}')" class="flex justify-between items-center p-4 rounded-2xl border cursor-pointer transition-all ${state.selectedZone.name === zone.name ? 'border-red-500 bg-red-50' : 'border-slate-100'}">
              <span class="font-bold text-sm">${zone.name}</span>
              <span class="font-black text-red-600 text-sm">৳${zone.charge}</span>
            </div>
          `).join('')}
        </div>
      </div>

      <div class="fixed bottom-0 left-0 right-0 p-5 bg-white/90 backdrop-blur-xl border-t border-slate-100 z-[150] rounded-t-[2.5rem] flex items-center justify-between gap-6 shadow-2xl">
        <div>
          <p class="text-[10px] text-slate-400 font-bold uppercase">মোট পরিশোধযোগ্য</p>
          <p class="text-3xl font-black text-red-600">৳${total}</p>
        </div>
        <button onclick="placeOrder()" class="flex-1 py-5 btn-primary text-xl disabled:opacity-50" ${!isMinOrderMet || !state.customerInfo.name ? 'disabled' : ''}>কনফার্ম করুন</button>
      </div>
    </div>
  `;
}

// --- Admin & Logic ---
const navigate = (view: string) => {
  state.currentView = view;
  render();
  window.scrollTo(0,0);
};
(window as any).navigate = navigate;

const updateInfo = (field: string, val: string) => { (state.customerInfo as any)[field] = val; };
(window as any).updateInfo = updateInfo;

const selectZone = (name: string) => {
  state.selectedZone = DELIVERY_ZONES.find(z => z.name === name) || DELIVERY_ZONES[0];
  render();
};
(window as any).selectZone = selectZone;

const removeFromCart = (id: string) => {
  state.cart = state.cart.filter(i => i.id !== id);
  render();
};
(window as any).removeFromCart = removeFromCart;

const addToCartFromAI = () => {
  state.cart = [...state.cart, ...(state.tempItems || [])];
  state.tempItems = null;
  state.groundingSources = [];
  state.lastInput = '';
  navigate('cart');
};
(window as any).addToCartFromAI = addToCartFromAI;

const placeOrder = () => {
  const subtotal = state.cart.reduce((s, i) => s + i.estimatedPrice, 0);
  const newOrder = {
    id: `ORD-${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
    ...state.customerInfo,
    items: [...state.cart],
    deliveryCharge: state.selectedZone.charge,
    total: subtotal + state.selectedZone.charge,
    status: 'pending',
    timestamp: Date.now()
  };
  state.orders.push(newOrder);
  saveOrders();
  state.cart = [];
  state.showSuccess = true;
  navigate('home');
  setTimeout(() => { state.showSuccess = false; render(); }, 5000);
};
(window as any).placeOrder = placeOrder;

const parseList = async () => {
  const inputEl = document.getElementById('ai-input') as HTMLTextAreaElement;
  const text = inputEl ? inputEl.value : '';
  if (!text.trim() || state.isParsing) return;
  
  state.isParsing = true;
  state.error = null;
  state.lastInput = text;
  state.tempItems = null;
  state.groundingSources = [];
  render();

  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `You are a Pharmacist Assistant in Bangladesh. Search Google for the current market prices (MRP) of the following medicines and provide a JSON array.
      If a specific variant (like mg) isn't mentioned, assume the most common one.
      - name: string (generic or brand)
      - quantity: string (as requested by user)
      - estimatedPrice: number (total BDT based on current market price found)
      Input: "${text}"`,
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              quantity: { type: Type.STRING },
              estimatedPrice: { type: Type.NUMBER },
            },
            required: ["name", "quantity", "estimatedPrice"],
          },
        },
      },
    });

    const parsedData = JSON.parse(response.text || '[]');
    state.tempItems = parsedData.map((it: any, idx: number) => ({...it, id: `ai-${Date.now()}-${idx}`}));
    
    // Extract Grounding Chunks (Web Sources)
    state.groundingSources = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];

  } catch (err) {
    console.error(err);
    state.error = "ওষুধের তালিকা প্রসেস করতে সমস্যা হয়েছে। দয়া করে আবার চেষ্টা করুন।";
  } finally {
    state.isParsing = false;
    render();
  }
};
(window as any).parseList = parseList;

// --- Rendering