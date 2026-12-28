import Link from 'next/link';
import { Smartphone, RefreshCw, BarChart3, ShieldCheck } from 'lucide-react';

export default function HomePage() {
  return (
    <div dir="rtl" className="min-h-screen bg-gradient-to-b from-[#EBF4FC] via-white to-[#F8FAFC] text-slate-800 font-sans">
      <header className="max-w-6xl mx-auto px-6 py-5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <img src="/logo.png" alt="Logo" className="w-12 h-12 rounded-2xl object-cover shadow-md border border-white" />
          <span className="text-xl font-bold tracking-tight text-slate-900">نيو تاب الذكية</span>
        </div>
        <div className="flex items-center gap-4">
          <Link href="/claim" className="text-sm font-medium text-slate-600 hover:text-[#4A90E2] transition">
            تفعيل لوحة جديدة
          </Link>
          <Link href="/dashboard" className="bg-[#4A90E2] hover:bg-[#357ABD] text-white px-5 py-2.5 rounded-xl text-sm font-semibold shadow-sm transition">
            لوحة التحكم
          </Link>
        </div>
      </header>
      <main className="max-w-6xl mx-auto px-6 pt-12 pb-24 text-center">
        <div className="inline-flex items-center gap-2 bg-white/80 backdrop-blur border border-[#BCE0FD] px-4 py-1.5 rounded-full text-sm text-[#2B6CB0] font-medium mb-8 shadow-sm">
          <Smartphone className="w-4 h-4" />
          <span>تقنية NFC + QR ديناميكي في لوحة واحدة</span>
        </div>
        <h1 className="text-4xl md:text-6xl font-extrabold text-slate-900 leading-tight max-w-3xl mx-auto">
          اطبع لوحتك <span className="text-[#4A90E2]">مرة واحدة</span>، وغيّر رابطك في أي وقت
        </h1>
        <p className="mt-6 text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
          وداعاً لإعادة طباعة القوائم والملصقات. لوحات ذكية أنيقة للمقاهي، المتاجر، والعيادات تتيح لزبائنك الوصول لروابطك بلمسة هاتف أو مسحة كاميرا.
        </p>
        <div className="mt-10 flex flex-wrap justify-center gap-4">
          <Link href="/dashboard" className="bg-[#4A90E2] hover:bg-[#357ABD] text-white px-8 py-4 rounded-2xl font-bold text-base shadow-lg shadow-[#4A90E2]/25 transition">
            إدارة لوحاتي
          </Link>
          <Link href="/claim?code=demo1" className="bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 px-8 py-4 rounded-2xl font-bold text-base shadow-sm transition">
            تجربة تفعيل لوحة
          </Link>
        </div>
        <div className="grid md:grid-cols-3 gap-6 mt-24 text-right">
          <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
            <div className="w-12 h-12 bg-[#EBF4FC] text-[#4A90E2] rounded-2xl flex items-center justify-center mb-5"><RefreshCw className="w-6 h-6" /></div>
            <h3 className="text-xl font-bold text-slate-900 mb-2">تحديث فوري للرابط</h3>
            <p className="text-slate-600 text-sm leading-relaxed">غيّر وجهتك بين إنستغرام، قائمة الطعام، أو خرائط جوجل في ثوانٍ دون تغيير اللوحة المطبوعة.</p>
          </div>
          <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
            <div className="w-12 h-12 bg-[#EBF4FC] text-[#4A90E2] rounded-2xl flex items-center justify-center mb-5"><BarChart3 className="w-6 h-6" /></div>
            <h3 className="text-xl font-bold text-slate-900 mb-2">إحصائيات دقيقة</h3>
            <p className="text-slate-600 text-sm leading-relaxed">تتبع عدد الزبائن الذين مسحوا الكود أو مرروا هواتفهم عبر NFC لحظة بلحظة.</p>
          </div>
          <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
            <div className="w-12 h-12 bg-[#EBF4FC] text-[#4A90E2] rounded-2xl flex items-center justify-center mb-5"><ShieldCheck className="w-6 h-6" /></div>
            <h3 className="text-xl font-bold text-slate-900 mb-2">حماية وتفعيل سهل</h3>
            <p className="text-slate-600 text-sm leading-relaxed">كل لوحة محمية برمز PIN خاص يمنع أي شخص غريب من التعديل على بيانات متجرك.</p>
          </div>
        </div>
      </main>
    </div>
  );
}
