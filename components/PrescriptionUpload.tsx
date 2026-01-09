
import React, { useState } from 'react';
import { SoftCard } from './ClayCard';
import { COLORS } from '../constants';

interface PrescriptionUploadProps {
  onUpload: (file: File) => void;
}

export const PrescriptionUpload: React.FC<PrescriptionUploadProps> = ({ onUpload }) => {
  const [preview, setPreview] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(selectedFile);
    }
  };

  const handleSubmit = () => {
    if (file) onUpload(file);
  };

  return (
    <div className="space-y-6 animate-modern">
      <h2 className="text-2xl font-bold text-slate-900">প্রেসক্রিপশন আপলোড</h2>
      
      <SoftCard className="flex flex-col items-center gap-6">
        {preview ? (
          <div className="relative w-full aspect-[3/4] rounded-2xl overflow-hidden ring-1 ring-slate-100">
            <img src={preview} alt="Prescription" className="w-full h-full object-cover" />
            <button 
              onClick={() => { setPreview(null); setFile(null); }}
              className="absolute top-3 right-3 w-8 h-8 rounded-full bg-slate-900/50 backdrop-blur-md text-white flex items-center justify-center"
            >
              <i className="fa-solid fa-xmark"></i>
            </button>
          </div>
        ) : (
          <label className="w-full aspect-square soft-inset flex flex-col items-center justify-center gap-3 cursor-pointer hover:bg-slate-100 transition-colors">
            <div className="w-16 h-16 rounded-full bg-white flex items-center justify-center shadow-sm">
              <i className="fa-solid fa-camera text-2xl text-slate-400"></i>
            </div>
            <span className="text-slate-500 font-bold text-sm">ক্যামেরা বা গ্যালারি ব্যবহার করুন</span>
            <input 
              type="file" 
              accept="image/*" 
              capture="environment" 
              className="hidden" 
              onChange={handleFileChange} 
            />
          </label>
        )}

        <button
          onClick={handleSubmit}
          disabled={!file}
          className="w-full py-4 btn-primary disabled:opacity-50"
        >
          অর্ডার করুন
        </button>
      </SoftCard>
    </div>
  );
};
