'use client';
import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import QRCode from 'qrcode';
import { Download, PlusCircle, Lock, CheckCircle2 } from 'lucide-react';

interface GeneratedTag { short_code: string; activation_pin: string; svg: string; full_url: string; }

export default function AdminPage() {
  const [secret, setSecret] = useState('');
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [count, setCount] = useState(10);
  const [loading, setLoading] = useState(false);
  const [generatedTags, setGeneratedTags] = useState<GeneratedTag[]>([]);

  const handleAuth = (e: React.FormEvent) => {
    e.preventDefault();
    if (secret === process.env.NEXT_PUBLIC_ADMIN_SECRET) setIsAuthorized(true);
    else alert('كلمة مرور الإدارة غير صحيحة!');
  };

  const generateShortCode = () => {
    const chars = 'abcdefghijkmnpqrstuvwxyz23456789';
    let result = '';
    for (let i = 0; i < 5; i++) result += chars.charAt(Math.floor(Math.random() * chars.length));
    return result;
  };

  const generatePin = () => Math.floor(100000 + Math.random() * 900000).toString();

  const handleBatchGenerate = async () => {
    setLoading(true);
    const origin = window.location.origin;
    const newRecords = [];
    const displayTags: GeneratedTag[] = [];
    for (let i = 0; i < count; i++) {
      const short_code = generateShortCode();
      const activation_pin = generatePin();
      const full_url = `${origin}/t/${short_code}`;
      const svg = await QRCode.toString(`${full_url}?s=qr`, { type: 'svg', margin: 1, color: { dark: '#0F172A', light: '#00000000' } });
      newRecords.push({ short_code, activation_pin, status: 'unclaimed' });
      displayTags.push({ short_code, activation_pin, svg, full_url });
    }
    const { error } = await supabase.from('qr_tags').insert(newRecords);
    if (error) alert('خطأ في قاعدة البيانات: ' + error.message);
    else setGeneratedTags(displayTags);
    setLoading(false);
  };

  const downloadSvg = (code: string, svgContent: string) => {
    const blob = new Blob([svgContent], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `QR-${code}.svg`; a.click();
    URL.revokeObjectURL(url);
  };

  const downloadCsv = () => {
    const headers = 'Short Code,Activation PIN,NFC URL,QR URL\n';
    const rows = generatedTags.map((t) => `${t.short_code},${t.activation_pin},${t.full_url}?s=nfc,${t.full_url}?s=qr`).join('\n');
    const blob = new Blob([headers + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `batch-tags-${Date.now()}.csv`; a.click();
    URL.revokeObjectURL(url);
  };

  if (!isAuthorized) {
    return (
      <div dir="rtl" className="min-h-screen bg-[#EBF4FC] flex items-center justify-center p-6">
        <form onSubmit={handleAuth} className="bg-white max-w-sm w-full p-8 rounded-3xl shadow-lg space-y-4 text-center">
          <div className="w-14 h-14 bg-[#EBF4FC] text-[#4A90E2] rounded-2xl flex items-center justify-center mx-auto"><Lock className="w-7 h-7" /></div>
          <h1 className="text-xl font-bold text-slate-900">منطقة الإدارة السرية</h1>
          <input type="password" required placeholder="كلمة المرور السرية" value={secret} onChange={(e) => setSecret(e.target.value)} className="w-full p-3 border rounded-xl text-center" />
          <button className="w-full bg-[#4A90E2] hover:bg-[#357ABD] text-white py-3 rounded-xl font-bold transition">دخول الإدارة</button>
        </form>
      </div>
    );
  }

  return (
    <div dir="rtl" className="min-h-screen bg-slate-50 p-6">
      <div className="max-w-5xl mx-auto">
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 mb-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <img src="/logo.png" alt="Logo" className="w-12 h-12 rounded-2xl object-cover shadow" />
            <div><h1 className="text-xl font-bold text-slate-900">مصنع الأكواد الذكية</h1><p className="text-xs text-slate-500">توليد أكواد NFC و QR للطباعة</p></div>
          </div>
          <div className="flex items-center gap-3">
            <input type="number" min={1} max={100} value={count} onChange={(e) => setCount(Number(e.target.value))} className="w-24 p-3 border rounded-xl text-center font-bold" />
            <button onClick={handleBatchGenerate} disabled={loading} className="bg-[#4A90E2] hover:bg-[#357ABD] text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 transition">
              <PlusCircle className="w-5 h-5" />{loading ? 'جاري التوليد...' : `توليد ${count} لوحة`}
            </button>
          </div>
        </div>
        {generatedTags.length > 0 && (
          <div className="space-y-6">
            <div className="flex items-center justify-between bg-emerald-50 border border-emerald-200 p-4 rounded-2xl">
              <div className="flex items-center gap-2 text-emerald-800 font-bold text-sm"><CheckCircle2 className="w-5 h-5 text-emerald-600" /><span>تم إنشاء {generatedTags.length} لوحة بنجاح!</span></div>
              <button onClick={downloadCsv} className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2"><Download className="w-4 h-4" />تحميل CSV</button>
            </div>
            <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4">
              {generatedTags.map((tag) => (
                <div key={tag.short_code} className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm flex flex-col items-center text-center">
                  <div className="w-32 h-32 mb-3 p-2 bg-slate-50 rounded-2xl flex items-center justify-center" dangerouslySetInnerHTML={{ __html: tag.svg }} />
                  <div className="w-full bg-slate-50 p-3 rounded-xl text-xs space-y-1 mb-3">
                    <p className="font-bold text-slate-800">الكود: <span className="text-[#4A90E2]">{tag.short_code}</span></p>
                    <p className="font-bold text-slate-800">PIN: <span className="text-rose-600">{tag.activation_pin}</span></p>
                  </div>
                  <button onClick={() => downloadSvg(tag.short_code, tag.svg)} className="w-full bg-slate-900 hover:bg-slate-800 text-white py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2"><Download className="w-4 h-4" />تحميل SVG</button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
