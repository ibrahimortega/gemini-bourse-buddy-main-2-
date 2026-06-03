import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Users,
  BookOpen,
  Bell,
  Eye,
  TrendingUp,
  ArrowUpRight,
  ArrowDownRight,
  Sparkles,
  Activity,
  ShieldCheck,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

interface Stats {
  users: number;
  courses: number;
  alerts: number;
  watchlist: number;
}

const COLORS = [
  "hsl(var(--gold))",
  "hsl(var(--accent))",
  "hsl(142 70% 45%)",
  "hsl(280 70% 60%)",
  "hsl(330 75% 60%)",
  "hsl(20 85% 55%)",
];

const tooltipStyle = {
  background: "hsl(var(--popover))",
  border: "1px solid hsl(var(--border))",
  borderRadius: 12,
  fontSize: 12,
};

export default function AdminOverview() {
  const [stats, setStats] = useState<Stats>({ users: 0, courses: 0, alerts: 0, watchlist: 0 });
  const [signupSeries, setSignupSeries] = useState<{ day: string; count: number }[]>([]);
  const [levelDist, setLevelDist] = useState<{ name: string; value: number }[]>([]);
  const [roleDist, setRoleDist] = useState<{ name: string; value: number }[]>([]);
  const [deltas, setDeltas] = useState({ users7: 0, users30: 0 });

  useEffect(() => {
    void load();
  }, []);

  const load = async () => {
    const [profRes, coursesRes, alertsRes, watchRes, rolesRes] = await Promise.all([
      supabase.from("profiles").select("created_at, level"),
      supabase.from("courses").select("id", { count: "exact", head: true }),
      supabase.from("price_alerts").select("id", { count: "exact", head: true }),
      supabase.from("watchlist").select("id", { count: "exact", head: true }),
      supabase.from("user_roles").select("role"),
    ]);

    const profiles = profRes.data ?? [];
    setStats({
      users: profiles.length,
      courses: coursesRes.count ?? 0,
      alerts: alertsRes.count ?? 0,
      watchlist: watchRes.count ?? 0,
    });

    const now = Date.now();
    const d7 = now - 7 * 86400000;
    const d14 = now - 14 * 86400000;
    const d30 = now - 30 * 86400000;
    const d60 = now - 60 * 86400000;
    let last7 = 0,
      prev7 = 0,
      last30 = 0,
      prev30 = 0;
    profiles.forEach((p: { created_at: string }) => {
      const t = new Date(p.created_at).getTime();
      if (t >= d7) last7++;
      else if (t >= d14) prev7++;
      if (t >= d30) last30++;
      else if (t >= d60) prev30++;
    });
    const pct = (a: number, b: number) =>
      b === 0 ? (a > 0 ? 100 : 0) : Math.round(((a - b) / b) * 100);
    setDeltas({ users7: pct(last7, prev7), users30: pct(last30, prev30) });

    const days: { day: string; count: number }[] = [];
    const map = new Map<string, number>();
    for (let i = 29; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(5, 10);
      map.set(key, 0);
      days.push({ day: key, count: 0 });
    }
    profiles.forEach((p: { created_at: string }) => {
      const key = new Date(p.created_at).toISOString().slice(5, 10);
      if (map.has(key)) map.set(key, (map.get(key) ?? 0) + 1);
    });
    setSignupSeries(days.map((d) => ({ day: d.day, count: map.get(d.day) ?? 0 })));

    const levels: Record<string, number> = {};
    profiles.forEach((p: { level: string | null }) => {
      const l = p.level ?? "beginner";
      levels[l] = (levels[l] ?? 0) + 1;
    });
    setLevelDist(Object.entries(levels).map(([name, value]) => ({ name, value })));

    const roles: Record<string, number> = {};
    (rolesRes.data ?? []).forEach((r: { role: string }) => {
      roles[r.role] = (roles[r.role] ?? 0) + 1;
    });
    setRoleDist(Object.entries(roles).map(([name, value]) => ({ name, value })));
  };

  const cards = [
    {
      label: "المستخدمون",
      value: stats.users,
      icon: Users,
      delta: deltas.users7,
      hint: "آخر 7 أيام",
      tint: "from-gold/20 to-gold/5",
      iconClass: "text-gold bg-gold/10",
    },
    {
      label: "الكورسات",
      value: stats.courses,
      icon: BookOpen,
      tint: "from-accent/20 to-accent/5",
      iconClass: "text-accent bg-accent/10",
    },
    {
      label: "تنبيهات الأسعار",
      value: stats.alerts,
      icon: Bell,
      tint: "from-emerald-500/20 to-emerald-500/5",
      iconClass: "text-emerald-500 bg-emerald-500/10",
    },
    {
      label: "قوائم المراقبة",
      value: stats.watchlist,
      icon: Eye,
      tint: "from-fuchsia-500/20 to-fuchsia-500/5",
      iconClass: "text-fuchsia-500 bg-fuchsia-500/10",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Hero banner */}
      <div className="relative overflow-hidden rounded-2xl border border-border bg-gradient-to-br from-navy via-navy-deep to-background p-6 md:p-8">
        <div className="absolute -top-24 -left-24 h-64 w-64 rounded-full bg-gold/20 blur-3xl" />
        <div className="absolute -bottom-24 -right-24 h-64 w-64 rounded-full bg-accent/20 blur-3xl" />
        <div className="relative flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="space-y-2">
            <Badge className="bg-gold/15 text-gold border-gold/30 hover:bg-gold/15">
              <Sparkles className="h-3 w-3 ml-1" /> مركز القيادة
            </Badge>
            <h1 className="text-3xl md:text-4xl font-bold text-white">
              نظرة عامة على المنصة
            </h1>
            <p className="text-sm text-white/70 max-w-xl">
              راقب نمو المستخدمين، توزيع الأدوار، وأداء الكورسات في الوقت الحقيقي.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="border-white/20 text-white bg-white/5 gap-1">
              <Activity className="h-3 w-3" /> نشط الآن
            </Badge>
            <Badge variant="outline" className="border-white/20 text-white bg-white/5 gap-1">
              <ShieldCheck className="h-3 w-3" /> آمن
            </Badge>
          </div>
        </div>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {cards.map((c) => (
          <Card
            key={c.label}
            className={`relative overflow-hidden bg-gradient-to-br ${c.tint} border-border/60 hover:shadow-[var(--shadow-elegant)] transition-all hover:-translate-y-0.5`}
          >
            <CardContent className="p-5">
              <div className="flex items-start justify-between">
                <div className={`rounded-xl p-2.5 ${c.iconClass}`}>
                  <c.icon className="h-5 w-5" />
                </div>
                {typeof c.delta === "number" && (
                  <Badge
                    variant="outline"
                    className={`gap-1 text-[10px] ${
                      c.delta >= 0
                        ? "border-emerald-500/40 text-emerald-500 bg-emerald-500/10"
                        : "border-destructive/40 text-destructive bg-destructive/10"
                    }`}
                  >
                    {c.delta >= 0 ? (
                      <ArrowUpRight className="h-3 w-3" />
                    ) : (
                      <ArrowDownRight className="h-3 w-3" />
                    )}
                    {Math.abs(c.delta)}%
                  </Badge>
                )}
              </div>
              <p className="mt-4 text-sm text-muted-foreground">{c.label}</p>
              <p className="text-3xl font-bold tracking-tight">{c.value.toLocaleString("ar")}</p>
              {c.hint && <p className="text-[11px] text-muted-foreground mt-1">{c.hint}</p>}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Main chart */}
      <Card className="overflow-hidden border-border/60">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <div>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-gold" />
              التسجيلات الجديدة
            </CardTitle>
            <p className="text-xs text-muted-foreground mt-1">آخر 30 يوم</p>
          </div>
          <Badge
            variant="outline"
            className={`gap-1 ${
              deltas.users30 >= 0
                ? "border-emerald-500/40 text-emerald-500"
                : "border-destructive/40 text-destructive"
            }`}
          >
            {deltas.users30 >= 0 ? (
              <ArrowUpRight className="h-3 w-3" />
            ) : (
              <ArrowDownRight className="h-3 w-3" />
            )}
            {Math.abs(deltas.users30)}% مقابل الفترة السابقة
          </Badge>
        </CardHeader>
        <CardContent className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={signupSeries}>
              <defs>
                <linearGradient id="goldFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="hsl(var(--gold))" stopOpacity={0.5} />
                  <stop offset="100%" stopColor="hsl(var(--gold))" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
              <XAxis dataKey="day" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} />
              <YAxis
                allowDecimals={false}
                tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
              />
              <Tooltip contentStyle={tooltipStyle} />
              <Area
                type="monotone"
                dataKey="count"
                stroke="hsl(var(--gold))"
                strokeWidth={2.5}
                fill="url(#goldFill)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Bottom row */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card className="border-border/60">
          <CardHeader>
            <CardTitle className="text-base">توزيع المستويات</CardTitle>
          </CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={levelDist}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} />
                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
                />
                <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "hsl(var(--muted) / 0.3)" }} />
                <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                  {levelDist.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="border-border/60">
          <CardHeader>
            <CardTitle className="text-base">توزيع الأدوار</CardTitle>
          </CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={roleDist}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={90}
                  paddingAngle={3}
                >
                  {roleDist.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} stroke="hsl(var(--background))" strokeWidth={2} />
                  ))}
                </Pie>
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Tooltip contentStyle={tooltipStyle} />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
