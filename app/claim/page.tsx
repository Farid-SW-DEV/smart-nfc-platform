'use client';
import { useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';

function ClaimForm() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [code, setCode] = useState(searchParams.get('code') || '');
  const [pin, setPin] = useState('');
  const [title, setTitle] = useState('');
  const [targetUrl, setTargetUrl] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleClaim = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    const { data: tag, error: tagError } = await supabase
      .from('qr_tags').select('*').eq('short_code', code.trim()).eq('activation_pin', pin.trim()).eq('status', 'unclaimed').single();
    if (tagError || !tag) {
      setMessage('رمز اللوحة أو رقم الـ PIN غير صحيح، أو اللوحة مفعلة مسبقاً.');
      setLoading(false);
      return;
    }
    let userId = null;
    const { data: signUpData, error: signUpError } = await supabase.auth.signUp({ email, password });
    if (signUpError) {
      const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({ email, password });
      if (signInError) { setMessage('خطأ في بيانات الحساب: ' + signInError.message); setLoading(false); return; }
      userId = signInData.user?.id;
    } else { userId = signUpData.user?.id; }
    const formattedUrl = targetUrl.startsWith('http') ? targetUrl : `https://${targetUrl}`;
    const { error: updateError } = await supabase
      .from('qr_tags').update({ user_id: userId, title: title || 'لوحتي الذكية', target_url: formattedUrl, status: 'active', updated_at: new Date().toISOString() }).eq('id', tag.id);
    if (updateError) setMessage('حدث خطأ أثناء التفعيل.');
    else router.push('/dashboard');
    setLoading(false);
  };

  return (
    <form onSubmit={handleClaim} className="space-y-4">
      <div><label className="block text-sm font-medium mb-1">كود اللوحة</label><input required value={code} onChange={(e) => setCode(e.target.value)} className="w-full p-3 border rounded-xl" /></div>
      <div><label className="block text-sm font-medium mb-1">رمز التفعيل السري PIN</label><input required value={pin} onChange={(e) => setPin(e.target.value)} className="w-full p-3 border rounded-xl" /></div>
      <div><label className="block text-sm font-medium mb-1">اسم اللوحة</label><input required value={title} onChange={(e) => setTitle(e.target.value)} className="w-full p-3 border rounded-xl" /></div>
      <div><label className="block text-sm font-medium mb-1">الرابط المطلوب التوجيه إليه</label><input required placeholder="https://instagram.com" value={targetUrl} onChange={(e) => setTargetUrl(e.target.value)} className="w-full p-3 border rounded-xl" /></div>
      <hr className="my-4" />
      <div><label className="block text-sm font-medium mb-1">البريد الإلكتروني لإدارة اللوحة</label><input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full p-3 border rounded-xl" /></div>
      <div><label className="block text-sm font-medium mb-1">كلمة المرور</label><input type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} className="w-full p-3 border rounded-xl" /></div>
      {message && <p className="text-red-600 text-sm bg-red-50 p-3 rounded-xl">{message}</p>}
      <button disabled={loading} className="w-full bg-[#4A90E2] hover:bg-[#357ABD] text-white py-3.5 rounded-xl font-bold transition">{loading ? 'جاري التفعيل...' : 'تفعيل اللوحة الآن'}</button>
    </form>
  );
}

export default function ClaimPage() {
  return (
    <div dir="rtl" className="min-h-screen bg-[#EBF4FC] flex items-center justify-center p-6">
      <div className="bg-white max-w-md w-full p-8 rounded-3xl shadow-lg">
        <div className="text-center mb-6">
          <img src="/logo.png" alt="Logo" className="w-16 h-16 mx-auto rounded-2xl shadow mb-3 object-cover" />
          <h1 className="text-2xl font-bold text-slate-900">تفعيل لوحتك الذكية</h1>
        </div>
        <Suspense fallback={<p>جاري التحميل...</p>}><ClaimForm /></Suspense>
      </div>
    </div>
  );
}
