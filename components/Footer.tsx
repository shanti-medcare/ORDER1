
import React from 'react';

export const Footer: React.FC = () => {
  return (
    <footer className="mt-16 pb-12 px-4 text-center space-y-8">
      <div className="h-[1px] w-12 bg-slate-200 mx-auto"></div>
      
      <div className="space-y-2">
        <h3 className="text-lg font-bold text-slate-800">শান্তি মেডিকেয়ার</h3>
        <p className="text-slate-400 text-xs px-8">স্বাস্থ্যের সেবায় সর্বাধুনিক প্রযুক্তি আর বিশ্বাসের মেলবন্ধন</p>
      </div>
      
      <div className="flex justify-center gap-4">
        {[
          { href: "https://www.facebook.com/ShantiMedicareBD", icon: "fa-facebook-f", bg: "bg-blue-50 text-blue-600" },
          { href: "https://wa.me/8801717477765", icon: "fa-whatsapp", bg: "bg-green-50 text-green-600" },
          { href: "tel:+8801717477765", icon: "fa-phone", bg: "bg-red-50 text-red-600" }
        ].map((s, i) => (
          <a 
            key={i}
            href={s.href}
            target="_blank" 
            rel="noopener noreferrer"
            className={`w-12 h-12 rounded-2xl ${s.bg} flex items-center justify-center text-xl transition-transform active:scale-90 shadow-sm`}
          >
            <i className={`fa-brands ${s.icon}`}></i>
          </a>
        ))}
      </div>
      
      <div className="space-y-1">
        <p className="text-[10px] font-bold text-slate-500 tracking-wider uppercase">01717-477765</p>
        <div className="text-[9px] text-slate-300 font-medium">
          © {new Date().getFullYear()} Shanti Medicare. Bangladesh.
        </div>
      </div>
    </footer>
  );
};
