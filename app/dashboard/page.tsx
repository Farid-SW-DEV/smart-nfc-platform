'use client';
import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Save, LogOut } from 'lucide-react';

export default function DashboardPage() {
  const [user, setUser] = useState<any>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [tags, setTags] = useState<any[]>([]);
  const [urls, setUrls] = useState<{ [key: string]: string }>({});
  const [savingId, setSavingId] = useState<string | null>(null);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setUser(data.user);
      if (data.user) fetchTags(data.user.id);
    });
  }, []);

  const fetchTags = async (userId: string) => {
    const { data } = await supabase.from('qr_tags').select('*, scan_logs(count)').eq('user_id', userId);
    if (data) {
      setTags(data);
      const initialUrls: any = {};
      data.forEach((t) => (initialUrls[t.id] = t.target_url || ''));
      setUrls(initialUrls);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) alert('خطأ في الدخول: ' + error.message);
    else if (data.user) { setUser(data.user); fetchTags(data.user.id); }
  };

  const handleUpdateUrl = async (id: string) => {
    setSavingId(id);
    const formattedUrl = urls[id].startsWith('http') ? urls[id] : `https://${urls[id]}`;
    await supabase.from('qr_tags').update({ target_url: formattedUrl, updated_at: new Date().toISOString() }).eq('id', id);
    setSavingId(null);
    alert('تم تحديث الرابط بنجاح!');
  };

  if (!user) {
    return (
      <div dir="rtl" className="min-h-screen bg-[#EBF4FC] flex items-center justify-center p-6">
        <form onSubmit={handleLogin} className="bg-white max-w-sm w-full p-8 rounded-3xl shadow-lg space-y-4">
          <img src="/logo.png" alt="Logo" className="w-16 h-16 mx-auto rounded-2xl shadow object-cover" />
          <h2 className="text-xl font-bold text-center">تسجيل الدخول للوحة التحكم</h2>
          <input type="email" required placeholder="البريد الإلكتروني" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full p-3 border rounded-xl" />
          <input type="password" required placeholder="كلمة المرور" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full p-3 border rounded-xl" />
          <button className="w-full bg-[#4A90E2] text-white py-3 rounded-xl font-bold">دخول</button>
        </form>
      </div>
    );
  }

  return (
    <div dir="rtl" className="min-h-screen bg-slate-50 p-6">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center bg-white p-5 rounded-2xl shadow-sm mb-8">
          <div className="flex items-center gap-3">
            <img src="/logo.png" alt="Logo" className="w-10 h-10 rounded-xl object-cover" />
            <h1 className="font-bold text-lg">لوحاتي الذكية</h1>
          </div>
          <button onClick={() => { supabase.auth.signOut(); setUser(null); }} className="flex items-center gap-2 text-sm text-red-600 hover:bg-red-50 px-3 py-2 rounded-xl">
            <LogOut className="w-4 h-4" /> خروج
          </button>
        </div>
        <div className="space-y-4">
          {tags.map((tag) => (
            <div key={tag.id} className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
              <div className="flex justify-between items-center mb-4">
                <div><h3 className="font-bold text-lg text-slate-900">{tag.title}</h3><span className="text-xs text-slate-400">الكود: {tag.short_code}</span></div>
                <div className="bg-[#EBF4FC] text-[#2B6CB0] px-4 py-1.5 rounded-full text-sm font-bold">عدد الزيارات: {tag.scan_logs?.[0]?.count || 0}</div>
              </div>
              <div className="flex flex-col sm:flex-row gap-3">
                <input value={urls[tag.id] || ''} onChange={(e) => setUrls({ ...urls, [tag.id]: e.target.value })} className="flex-1 p-3 border rounded-xl text-left" dir="ltr" />
                <button onClick={() => handleUpdateUrl(tag.id)} disabled={savingId === tag.id} className="bg-[#4A90E2] hover:bg-[#357ABD] text-white px-6 py-3 rounded-xl font-bold flex items-center justify-center gap-2">
                  <Save className="w-4 h-4" />{savingId === tag.id ? 'جاري الحفظ...' : 'حفظ التغيير'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
