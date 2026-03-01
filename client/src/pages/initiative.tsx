import { useState, useEffect, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Shield, Heart, Users, Globe, Flag, Lock, AlertTriangle, BookOpen, Download, Share2, CheckCircle, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

// ---------------------------------------------------------------------------
// Nationality list (Arabic + English)
// ---------------------------------------------------------------------------
const NATIONALITIES = [
  "إماراتي / Emirati",
  "سعودي / Saudi",
  "مصري / Egyptian",
  "أردني / Jordanian",
  "سوري / Syrian",
  "لبناني / Lebanese",
  "يمني / Yemeni",
  "عراقي / Iraqi",
  "فلسطيني / Palestinian",
  "باكستاني / Pakistani",
  "هندي / Indian",
  "بنغلاديشي / Bangladeshi",
  "فلبيني / Filipino",
  "أمريكي / American",
  "بريطاني / British",
  "فرنسي / French",
  "أخرى / Other",
];

// ---------------------------------------------------------------------------
// Digital Safety Guide items
// ---------------------------------------------------------------------------
const GUIDE_ITEMS = [
  {
    icon: AlertTriangle,
    color: "text-red-400",
    bg: "bg-red-500/10",
    titleAr: "كيف تميّز الأخبار الكاذبة وقت الأزمات",
    titleEn: "How to Spot Fake News During Crises",
    steps: [
      "تحقق من المصدر — فقط الجهات الرسمية (وام، سبق، البيان)",
      "ابحث عن التاريخ — الصور القديمة تُعاد نشرها كأخبار جديدة",
      "لا تشارك حتى تتأكد — كلّ مشاركة تُضاعف الفوضى",
      "استخدم TinEye أو Google Lens للتحقق من الصور",
    ],
  },
  {
    icon: Lock,
    color: "text-green-400",
    bg: "bg-green-500/10",
    titleAr: "كيف تحمي بياناتك الرقمية",
    titleEn: "How to Protect Your Digital Data",
    steps: [
      "فعّل المصادقة الثنائية (2FA) على جميع حساباتك",
      "لا تتصل بـ WiFi عامة بدون VPN موثوق",
      "استخدم كلمات مرور مختلفة ومدير كلمات مرور",
      "لا تفتح روابط مجهولة المصدر حتى من أصحاب",
    ],
  },
  {
    icon: Shield,
    color: "text-blue-400",
    bg: "bg-blue-500/10",
    titleAr: "كيف تتجنب الاحتيال وقت التوتر",
    titleEn: "How to Avoid Fraud During Tense Times",
    steps: [
      "لا تحوّل أموالاً بناءً على رسائل عاجلة غير موثقة",
      "تحقق من أي عنوان محفظة قبل الإرسال عبر UAE7Guard",
      "الجمعيات الخيرية الوهمية تنتشر وقت الأزمات — تحقق رسمياً",
      "الموظف الحكومي الحقيقي لن يطلب منك دفع رسوم عبر كريبتو",
    ],
  },
  {
    icon: Globe,
    color: "text-yellow-400",
    bg: "bg-yellow-500/10",
    titleAr: "أرقام الطوارئ الرسمية فقط",
    titleEn: "Official Emergency Numbers Only",
    steps: [
      "الشرطة: 999 | الإسعاف: 998 | الدفاع المدني: 997",
      "مركز دبي للإبلاغ الإلكتروني: eCrime.ae",
      "هيئة الاتصالات الرقمية: TRA.gov.ae",
      "الخط الساخن للاحتيال المالي: +971 4 362 1234",
    ],
  },
];

// ---------------------------------------------------------------------------
// Animated counter hook
// ---------------------------------------------------------------------------
function useCounter(target: number, duration = 2000) {
  const [count, setCount] = useState(0);
  const started = useRef(false);

  useEffect(() => {
    if (target === 0 || started.current) return;
    started.current = true;
    const step = Math.ceil(target / (duration / 16));
    let current = 0;
    const timer = setInterval(() => {
      current += step;
      if (current >= target) {
        setCount(target);
        clearInterval(timer);
      } else {
        setCount(current);
      }
    }, 16);
    return () => clearInterval(timer);
  }, [target, duration]);

  return count;
}

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------
export default function InitiativePage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Form state
  const [form, setForm] = useState({
    name: "",
    nationality: "",
    message: "",
    isAnonymous: false,
  });

  // Fetch supporters
  const { data: supportersData } = useQuery({
    queryKey: ["/api/initiative/supporters"],
    queryFn: async () => {
      const res = await fetch("/api/initiative/supporters");
      return res.json() as Promise<{
        count: number;
        supporters: Array<{
          id: string;
          name: string;
          nationality: string;
          message: string | null;
          createdAt: string;
        }>;
      }>;
    },
    refetchInterval: 30000,
  });

  const count = supportersData?.count ?? 0;
  const supporters = supportersData?.supporters ?? [];
  const animatedCount = useCounter(count);

  // Add supporter mutation
  const addSupporter = useMutation({
    mutationFn: async (data: typeof form) => {
      const res = await apiRequest("POST", "/api/initiative/supporters", data);
      return res.json();
    },
    onSuccess: () => {
      toast({
        title: "شكراً لدعمك! 🇦🇪",
        description: "تم تسجيل اسمك في مبادرة الإمارات خط أحمر.",
      });
      setForm({ name: "", nationality: "", message: "", isAnonymous: false });
      queryClient.invalidateQueries({ queryKey: ["/api/initiative/supporters"] });
    },
    onError: () => {
      toast({
        title: "حدث خطأ",
        description: "يرجى المحاولة مجدداً",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.nationality) {
      toast({ title: "يرجى ملء الاسم والجنسية", variant: "destructive" });
      return;
    }
    addSupporter.mutate(form);
  };

  const handleShare = async () => {
    const text = `أنا أدعم مبادرة "الإمارات خط أحمر" 🇦🇪\nالإمارات ليست مجرد أرض — هي بيتنا.\n#الإمارات_خط_أحمر #UAE7Guard`;
    if (navigator.share) {
      await navigator.share({ title: "الإمارات خط أحمر", text, url: window.location.href });
    } else {
      await navigator.clipboard.writeText(text + "\n" + window.location.href);
      toast({ title: "تم النسخ!", description: "يمكنك لصق النص ومشاركته الآن." });
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0f1e] text-white" dir="rtl">
      {/* ── HERO ── */}
      <section className="relative overflow-hidden">
        {/* Background gradient */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#00732F]/20 via-[#0a0f1e] to-[#0a0f1e] pointer-events-none" />
        {/* UAE flag colour accent top */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#00732F] via-white to-[#FF0000]" />

        <div className="relative max-w-4xl mx-auto px-4 pt-20 pb-16 text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#00732F]/20 border border-[#00732F]/40 text-[#00e84d] text-sm mb-8">
            <Flag className="w-4 h-4" />
            <span>مبادرة رسمية من مجتمع UAE7Guard</span>
          </div>

          {/* Title */}
          <h1 className="text-5xl md:text-7xl font-black mb-6 leading-tight tracking-tight">
            <span className="text-white">الإمارات</span>
            <br />
            <span className="bg-gradient-to-r from-[#FF0000] via-white to-[#00732F] text-transparent bg-clip-text">
              خط أحمر
            </span>
          </h1>

          {/* Cinematic message */}
          <div className="max-w-2xl mx-auto space-y-4 text-lg md:text-xl text-slate-300 leading-relaxed mb-10">
            <p>في وقت يحاول البعض فيه زرع الخوف…</p>
            <p className="text-white font-semibold">نحن نزرع الثقة.</p>
            <p>في وقت تُطلق الصواريخ…</p>
            <p className="text-white font-semibold">نحن نطلق العمل، البناء، والنجاح.</p>
            <p className="text-slate-300">الإمارات ليست مجرد أرض…</p>
            <p className="text-2xl font-black text-white">هي بيتنا.</p>
            <p className="text-slate-400 text-base italic">
              ومن يمس بيتنا… يكتشف أن الإمارات خط أحمر.
            </p>
          </div>

          {/* Counter */}
          <div className="inline-flex flex-col items-center gap-1 px-8 py-4 rounded-2xl bg-white/5 border border-white/10 mb-8">
            <span className="text-5xl font-black text-[#00e84d]">{animatedCount.toLocaleString("ar-AE")}</span>
            <span className="text-slate-400 text-sm">شخص يدعم هذه المبادرة</span>
          </div>

          {/* CTA buttons */}
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <a href="#sign">
              <Button size="lg" className="bg-[#00732F] hover:bg-[#005a24] text-white text-lg px-8 gap-2">
                <Heart className="w-5 h-5" />
                وقّع دعمك
              </Button>
            </a>
            <Button size="lg" variant="outline" className="border-white/20 text-white hover:bg-white/10 text-lg px-8 gap-2" onClick={handleShare}>
              <Share2 className="w-5 h-5" />
              شارك المبادرة
            </Button>
          </div>
        </div>

        {/* Scroll hint */}
        <div className="flex justify-center pb-8 animate-bounce">
          <ChevronDown className="w-6 h-6 text-slate-500" />
        </div>
      </section>

      {/* ── 3 PHASES OVERVIEW ── */}
      <section className="max-w-5xl mx-auto px-4 py-16">
        <h2 className="text-center text-3xl font-bold mb-3">المبادرة — ٣ مراحل</h2>
        <p className="text-center text-slate-400 mb-12">عاطفية + مجتمعية + استراتيجية</p>

        <div className="grid md:grid-cols-3 gap-6">
          {[
            {
              num: "١",
              color: "border-[#FF0000]/40 bg-[#FF0000]/5",
              badgeColor: "bg-[#FF0000]/20 text-[#ff6b6b]",
              title: "رسالة عاطفية قوية",
              desc: "فيديو سينمائي ٤٥ ثانية — هدوء، ثقة، قوة. بدون خطاب سياسي.",
              icon: Heart,
            },
            {
              num: "٢",
              color: "border-white/20 bg-white/5",
              badgeColor: "bg-white/20 text-white",
              title: "شكراً حماة الوطن",
              desc: "رسائل شكر رسمية لرجال الأمن والدفاع المدني مع توثيق فيديو.",
              icon: Users,
            },
            {
              num: "٣",
              color: "border-[#00732F]/40 bg-[#00732F]/5",
              badgeColor: "bg-[#00732F]/20 text-[#00e84d]",
              title: "الإمارات آمنة رقمياً",
              desc: "دليل مجاني لحماية النفس رقمياً وقت الأزمات — خدمة وطن.",
              icon: Shield,
            },
          ].map((phase) => (
            <Card key={phase.num} className={`border ${phase.color} bg-transparent`}>
              <CardContent className="p-6">
                <Badge className={`mb-4 ${phase.badgeColor}`}>المرحلة {phase.num}</Badge>
                <phase.icon className="w-8 h-8 mb-3 text-current opacity-70" />
                <h3 className="text-lg font-bold mb-2 text-white">{phase.title}</h3>
                <p className="text-slate-400 text-sm leading-relaxed">{phase.desc}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* ── SIGN SECTION ── */}
      <section id="sign" className="max-w-2xl mx-auto px-4 py-16">
        <div className="text-center mb-10">
          <h2 className="text-3xl font-bold mb-3">🇦🇪 وقّع دعمك للمبادرة</h2>
          <p className="text-slate-400">اسمك سيُسجَّل في قائمة المؤيدين العلنية للمبادرة</p>
        </div>

        <Card className="border border-white/10 bg-white/5">
          <CardContent className="p-6">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">الاسم الكامل *</label>
                <Input
                  placeholder="أدخل اسمك"
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  className="bg-white/5 border-white/10 text-white placeholder:text-slate-500"
                  disabled={form.isAnonymous}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">الجنسية *</label>
                <select
                  value={form.nationality}
                  onChange={(e) => setForm((f) => ({ ...f, nationality: e.target.value }))}
                  className="w-full h-10 rounded-md border border-white/10 bg-white/5 text-white px-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#00732F]"
                >
                  <option value="" disabled className="bg-[#0a0f1e]">اختر جنسيتك</option>
                  {NATIONALITIES.map((n) => (
                    <option key={n} value={n} className="bg-[#0a0f1e]">{n}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">رسالتك (اختياري)</label>
                <Textarea
                  placeholder="اكتب رسالة قصيرة لدعم الإمارات… (٢٨٠ حرف كحد أقصى)"
                  value={form.message}
                  onChange={(e) => setForm((f) => ({ ...f, message: e.target.value.slice(0, 280) }))}
                  className="bg-white/5 border-white/10 text-white placeholder:text-slate-500 resize-none"
                  rows={3}
                />
                <p className="text-xs text-slate-500 mt-1 text-left">{form.message.length}/280</p>
              </div>

              <div className="flex items-center gap-2">
                <Checkbox
                  id="anon"
                  checked={form.isAnonymous}
                  onCheckedChange={(v) =>
                    setForm((f) => ({ ...f, isAnonymous: !!v, name: v ? "مجهول" : "" }))
                  }
                />
                <label htmlFor="anon" className="text-sm text-slate-400 cursor-pointer">
                  إخفاء اسمي (مجهول)
                </label>
              </div>

              <Button
                type="submit"
                className="w-full bg-[#00732F] hover:bg-[#005a24] text-white text-base py-5 gap-2"
                disabled={addSupporter.isPending}
              >
                {addSupporter.isPending ? (
                  <div className="w-5 h-5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                ) : (
                  <Heart className="w-5 h-5" />
                )}
                {addSupporter.isPending ? "جاري التسجيل…" : "أدعم المبادرة"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </section>

      {/* ── SUPPORTERS LIST ── */}
      {supporters.length > 0 && (
        <section className="max-w-3xl mx-auto px-4 pb-16">
          <h3 className="text-xl font-bold mb-6 text-center">
            آخر المؤيدين ({count.toLocaleString("ar-AE")})
          </h3>
          <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
            {supporters.slice(0, 30).map((s) => (
              <div
                key={s.id}
                className="flex items-start gap-3 p-3 rounded-xl bg-white/5 border border-white/5"
              >
                <div className="w-9 h-9 rounded-full bg-[#00732F]/20 flex items-center justify-center flex-shrink-0">
                  <CheckCircle className="w-5 h-5 text-[#00e84d]" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-semibold text-white text-sm">{s.name}</span>
                    <Badge variant="outline" className="text-xs border-white/10 text-slate-400">
                      {s.nationality}
                    </Badge>
                  </div>
                  {s.message && (
                    <p className="text-slate-400 text-xs mt-1 leading-relaxed">{s.message}</p>
                  )}
                </div>
                <span className="text-slate-600 text-xs flex-shrink-0">
                  {new Date(s.createdAt).toLocaleDateString("ar-AE", { day: "numeric", month: "short" })}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ── DIGITAL SAFETY GUIDE ── */}
      <section className="max-w-5xl mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-sm mb-6">
            <BookOpen className="w-4 h-4" />
            المرحلة ٣ — الإمارات آمنة رقمياً
          </div>
          <h2 className="text-3xl font-bold mb-3">دليل الحماية الرقمية وقت الأزمات</h2>
          <p className="text-slate-400 max-w-xl mx-auto">
            هذا الدليل مجاني — شاركه مع عائلتك وأصدقائك. حماية نفسك رقمياً هي واجب وطني.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {GUIDE_ITEMS.map((item, i) => (
            <Card key={i} className={`border border-white/10 ${item.bg} bg-transparent`}>
              <CardContent className="p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className={`w-10 h-10 rounded-xl ${item.bg} flex items-center justify-center`}>
                    <item.icon className={`w-5 h-5 ${item.color}`} />
                  </div>
                  <div>
                    <h3 className="font-bold text-white text-sm leading-tight">{item.titleAr}</h3>
                    <p className="text-slate-500 text-xs">{item.titleEn}</p>
                  </div>
                </div>
                <ul className="space-y-2">
                  {item.steps.map((step, j) => (
                    <li key={j} className="flex items-start gap-2 text-sm text-slate-300">
                      <CheckCircle className={`w-4 h-4 flex-shrink-0 mt-0.5 ${item.color}`} />
                      <span>{step}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Download guide CTA */}
        <div className="mt-10 text-center">
          <div className="inline-flex flex-col items-center gap-4 p-8 rounded-2xl bg-gradient-to-b from-[#00732F]/10 to-transparent border border-[#00732F]/20">
            <Shield className="w-12 h-12 text-[#00e84d]" />
            <h3 className="text-xl font-bold">تحقق من أي عنوان مشبوه الآن</h3>
            <p className="text-slate-400 text-sm max-w-sm">
              وقت الأزمات، يزيد الاحتيال الرقمي. UAE7Guard يحميك مجاناً.
            </p>
            <a href="/">
              <Button className="bg-[#00732F] hover:bg-[#005a24] gap-2">
                <Shield className="w-4 h-4" />
                فحص عنوان الآن — مجاناً
              </Button>
            </a>
          </div>
        </div>
      </section>

      {/* ── SHARE SECTION ── */}
      <section className="max-w-2xl mx-auto px-4 pb-20 text-center">
        <div className="p-8 rounded-2xl bg-white/5 border border-white/10">
          <h3 className="text-2xl font-bold mb-3">انشر المبادرة 🇦🇪</h3>
          <p className="text-slate-400 mb-6 text-sm">
            استخدم الهاشتاق الرسمي في كل منصاتك
          </p>
          <div className="flex flex-wrap justify-center gap-2 mb-6">
            {["#الإمارات_خط_أحمر", "#UAE_Red_Line", "#UAE7Guard", "#الإمارات_تتحدى"].map((tag) => (
              <Badge key={tag} className="bg-[#00732F]/20 text-[#00e84d] border-[#00732F]/30 text-sm px-3 py-1">
                {tag}
              </Badge>
            ))}
          </div>
          <Button
            onClick={handleShare}
            className="bg-[#00732F] hover:bg-[#005a24] gap-2 text-base px-8"
          >
            <Share2 className="w-4 h-4" />
            شارك الآن
          </Button>
        </div>
      </section>

      {/* Bottom flag stripe */}
      <div className="h-1 bg-gradient-to-r from-[#00732F] via-white to-[#FF0000]" />
    </div>
  );
}
