'use client';

import { useState, useRef } from 'react';
import { Scan, Loader2 } from 'lucide-react';
import { fetchApi } from '@/lib/api';

export default function ReceiptScanner({ onScanComplete }: { onScanComplete: (data: any) => void }) {
  const [isScanning, setIsScanning] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsScanning(true);

    try {
      const base64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = error => reject(error);
      });

      const response = await fetchApi('/api/ocr', {
         method: 'POST',
         body: JSON.stringify({ imageData: base64 }),
      });
      
      const data = await response.json();
      
      if (!response.ok) throw new Error(data.error || 'Failed to scan receipt');
      
      onScanComplete(data);
    } catch (err: any) {
      console.error(err);
      alert("AI Scanning failed: " + err.message);
    } finally {
      setIsScanning(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div className="w-full sm:w-auto">
      <input 
        type="file" 
        ref={fileInputRef} 
        className="hidden" 
        accept="image/*" 
        capture="environment"
        onChange={handleImageUpload} 
      />
      <button 
        type="button"
        onClick={() => fileInputRef.current?.click()} 
        disabled={isScanning}
        className="w-full sm:w-auto inline-flex relative z-10 bg-white/20 backdrop-blur-md text-white border border-white/30 hover:bg-white/30 px-5 sm:px-6 py-3 rounded-xl font-bold transition-all shadow-sm justify-center items-center gap-2 group whitespace-nowrap min-h-[44px] text-sm sm:text-base active:scale-95 disabled:opacity-75 disabled:cursor-not-allowed"
      >
        {isScanning ? <Loader2 className="w-5 h-5 animate-spin shrink-0" /> : <Scan className="w-5 h-5 shrink-0" />}
        <span>{isScanning ? 'AI Scanning...' : 'Scan Receipt'}</span>
      </button>
    </div>
  );
}
