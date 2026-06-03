import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { TrendingUp, TrendingDown, Activity, Newspaper, Calendar, ChevronLeft } from "lucide-react";
import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { supabase } from "@/integrations/supabase/client";

interface MarketSeries {
  symbol: string;
  name: string;
  base: number;
  volatility: number;
  color: string;
}

interface NewsItem {
  id: string;
  title: string;
  summary: string | null;
  category: string;
  published_at: string;
}

const CATEGORY_LABEL: Record<string, string> = {
  general: "عام",
  markets: "أسواق",
  crypto: "عملات رقمية",
  economy: "اقتصاد",
  analysis: "تحليلات",
};

const CATEGORY_COLORS: Record<string, string> = {
  general: "bg-muted text-muted-foreground",
  markets: "bg-gold/10 text-gold border-gold/30",
  crypto: "bg-accent/10 text-accent border-accent/30",
  economy: "bg-success/10 text-success border-success/30",
  analysis: "bg-primary/10 text-primary border-primary/30",
};

const MARKETS: MarketSeries[] = [
  { symbol: "S&P 500",  name: "ستاندرد آند بورز",   base: 5800, volatility: 18,  color: "hsl(43 85% 60%)" },
  { symbol: "NASDAQ",   name: "ناسداك",             base: 18900, volatility: 65, color: "hsl(210 90% 60%)" },
  { symbol: "GOLD",     name: "الذهب (أونصة)",      base: 2680, volatility: 8,   color: "hsl(43 90% 55%)" },
  { symbol: "BTC",      name: "بيتكوين",            base: 96500, volatility: 380, color: "hsl(30 95% 55%)" },
];

type Point = { t: string; v: number };

const seedSeries = (base: number, vol: number, n = 30): Point[] => {
  const arr: Point[] = [];
  let v = base;
  const now = Date.now();
  for (let i = n - 1; i >= 0; i--) {
    v = v + (Math.random() - 0.5) * vol;
    const d = new Date(now - i * 60_000);
    arr.push({ t: d.toLocaleTimeString("ar-EG", { hour: "2-digit", minute: "2-digit" }), v: +v.toFixed(2) });
  }
  return arr;
};

export const LiveCharts = () => {
  const initial = useMemo(
    () => Object.fromEntries(MARKETS.map((m) => [m.symbol, seedSeries(m.base, m.volatility)])) as Record<string, Point[]>,
    []
  );
  const [series, setSeries] = useState<Record<string, Point[]>>(initial);
  const [news, setNews] = useState<NewsItem[]>([]);
  const [newsLoading, setNewsLoading] = useState(true);

  useEffect(() => {
    const id = setInterval(() => {
      setSeries((prev) => {
        const next: Record<string, Point[]> = {};
        for (const m of MARKETS) {
          const arr = prev[m.symbol];
          const last = arr[arr.length - 1].v;
          const newV = +(last + (Math.random() - 0.5) * m.volatility).toFixed(2);
          const d = new Date();
          const point: Point = {
            t: d.toLocaleTimeString("ar-EG", { hour: "2-digit", minute: "2-digit" }),
            v: newV,
          };
          next[m.symbol] = [...arr.slice(1), point];
        }
        return next;
      });
    }, 3000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    supabase
      .from("news")
      .select("id, title, summary, category, published_at")
      .eq("is_published", true)
      .order("published_at", { ascending: false })
      .limit(6)
      .then(({ data }) => {
        setNews((data ?? []) as NewsItem[]);
        setNewsLoading(false);
      });
  }, []);

  return (
    <section id="charts" className="border-y border-foreground/5 bg-navy/30 py-20 md:py-28">
      <div className="container">
        <motion.div
          className="mb-12 text-center"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6 }}
        >
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-accent/30 bg-accent/5 px-3 py-1 text-xs text-accent">
            <Activity className="h-3 w-3 animate-pulse" />
            بيانات حيّة (محاكاة تعليمية)
          </div>
          <h2 className="font-display text-3xl font-bold md:text-5xl">
            <span className="text-foreground">رسوم </span>
            <span className="text-gradient-gold">السوق</span>
            <span className="text-foreground"> المباشرة</span>
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-muted-foreground">
            تابع حركة أهم المؤشرات والأصول في الوقت الحقيقي مع تحديث كل 3 ثوانٍ.
          </p>
        </motion.div>

        <div className="grid gap-8 lg:grid-cols-3">
          {/* Charts - takes 2 columns */}
          <div className="lg:col-span-2 grid gap-5 md:grid-cols-2">
            {MARKETS.map((m, i) => {
              const data = series[m.symbol];
              const first = data[0].v;
              const last = data[data.length - 1].v;
              const change = last - first;
              const changePct = (change / first) * 100;
              const up = change >= 0;

              return (
                <motion.div
                  key={m.symbol}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-50px" }}
                  transition={{ duration: 0.5, delay: i * 0.08 }}
                  className="overflow-hidden rounded-2xl border border-foreground/10 bg-card p-5 transition-colors hover:border-gold/30"
                >
                  <div className="mb-3 flex items-center justify-between">
                    <div>
                      <div className="text-xs text-muted-foreground">{m.name}</div>
                      <div className="font-display text-lg font-bold">{m.symbol}</div>
                    </div>
                    <div className="text-end">
                      <div className="font-display text-xl font-bold text-foreground">
                        {last.toLocaleString("en-US", { maximumFractionDigits: 2 })}
                      </div>
                      <div className={`flex items-center justify-end gap-1 text-xs font-medium ${up ? "text-success" : "text-destructive"}`}>
                        {up ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
                        {up ? "+" : ""}{change.toFixed(2)} ({changePct.toFixed(2)}%)
                      </div>
                    </div>
                  </div>

                  <div className="h-32">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={data} margin={{ top: 5, right: 0, left: 0, bottom: 0 }}>
                        <defs>
                          <linearGradient id={`grad-${m.symbol}`} x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor={m.color} stopOpacity={0.5} />
                            <stop offset="100%" stopColor={m.color} stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <XAxis dataKey="t" hide />
                        <YAxis domain={["dataMin", "dataMax"]} hide />
                        <Tooltip
                          contentStyle={{
                            background: "hsl(220 40% 9%)",
                            border: "1px solid hsl(43 74% 56% / 0.3)",
                            borderRadius: 8,
                            fontSize: 12,
                          }}
                          labelStyle={{ color: "hsl(40 30% 95%)" }}
                          formatter={(v: number) => [v.toLocaleString("en-US"), m.symbol]}
                        />
                        <Area
                          type="monotone"
                          dataKey="v"
                          stroke={m.color}
                          strokeWidth={2}
                          fill={`url(#grad-${m.symbol})`}
                          isAnimationActive={false}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* News sidebar */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="rounded-2xl border border-foreground/10 bg-card p-5"
          >
            <div className="mb-5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="rounded-lg bg-gradient-to-br from-gold to-gold-bright p-2">
                  <Newspaper className="h-4 w-4 text-navy-deep" />
                </div>
                <h3 className="font-display text-lg font-bold">أخبار اللحظة</h3>
              </div>
              <Link
                to="/news"
                className="flex items-center gap-1 text-xs font-medium text-gold hover:text-gold-bright transition-colors"
              >
                الكل
                <ChevronLeft className="h-3 w-3" />
              </Link>
            </div>

            <div className="space-y-4">
              {newsLoading ? (
                [...Array(5)].map((_, i) => (
                  <div key={i} className="space-y-2">
                    <Skeleton className="h-4 w-20" />
                    <Skeleton className="h-4 w-full" />
                  </div>
                ))
              ) : news.length === 0 ? (
                <p className="text-center text-sm text-muted-foreground py-8">
                  لا توجد أخبار حالياً
                </p>
              ) : (
                news.map((item) => (
                  <Link
                    key={item.id}
                    to="/news"
                    className="group block rounded-xl border border-transparent p-3 transition-all hover:bg-foreground/5 hover:border-foreground/10"
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <Badge
                        variant="outline"
                        className={`text-[10px] px-1.5 py-0.5 ${CATEGORY_COLORS[item.category] ?? CATEGORY_COLORS.general}`}
                      >
                        {CATEGORY_LABEL[item.category] ?? item.category}
                      </Badge>
                      <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {new Date(item.published_at).toLocaleDateString("ar-EG")}
                      </span>
                    </div>
                    <h4 className="text-sm font-semibold leading-snug text-foreground group-hover:text-gold transition-colors line-clamp-2">
                      {item.title}
                    </h4>
                    {item.summary && (
                      <p className="mt-1 text-xs text-muted-foreground line-clamp-2">{item.summary}</p>
                    )}
                  </Link>
                ))
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
