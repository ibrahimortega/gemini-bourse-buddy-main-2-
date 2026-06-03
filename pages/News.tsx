import { useEffect, useState } from "react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { supabase } from "@/integrations/supabase/client";
import { Newspaper, Calendar } from "lucide-react";

interface NewsItem {
  id: string;
  title: string;
  summary: string | null;
  content: string | null;
  image_url: string | null;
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

export default function News() {
  const [items, setItems] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    document.title = "الأخبار المالية | المنصة";
    supabase
      .from("news")
      .select("*")
      .eq("is_published", true)
      .order("published_at", { ascending: false })
      .then(({ data }) => {
        setItems((data ?? []) as NewsItem[]);
        setLoading(false);
      });
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-background" dir="rtl">
      <Header />
      <main className="flex-1 container mx-auto px-4 py-10">
        <div className="mb-8 flex items-center gap-3">
          <div className="rounded-lg bg-gradient-to-br from-gold to-gold-bright p-2.5">
            <Newspaper className="h-6 w-6 text-navy-deep" />
          </div>
          <div>
            <h1 className="text-3xl font-bold">القائمة الإخبارية</h1>
            <p className="text-sm text-muted-foreground">آخر أخبار الأسواق المالية والتحليلات</p>
          </div>
        </div>

        {loading ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[...Array(6)].map((_, i) => (
              <Skeleton key={i} className="h-64 w-full" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <Card>
            <CardContent className="py-16 text-center text-muted-foreground">
              لا توجد أخبار منشورة حالياً.
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {items.map((n) => (
              <Card key={n.id} className="overflow-hidden hover:shadow-lg hover:-translate-y-0.5 transition-all">
                {n.image_url && (
                  <div className="aspect-video overflow-hidden bg-muted">
                    <img src={n.image_url} alt={n.title} className="w-full h-full object-cover" loading="lazy" />
                  </div>
                )}
                <CardHeader>
                  <div className="flex items-center justify-between mb-2">
                    <Badge variant="secondary">{CATEGORY_LABEL[n.category] ?? n.category}</Badge>
                    <span className="text-xs text-muted-foreground flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      {new Date(n.published_at).toLocaleDateString("ar-EG")}
                    </span>
                  </div>
                  <CardTitle className="text-lg leading-tight line-clamp-2">{n.title}</CardTitle>
                  {n.summary && <CardDescription className="line-clamp-3">{n.summary}</CardDescription>}
                </CardHeader>
                {n.content && (
                  <CardContent>
                    <p className="text-sm text-muted-foreground line-clamp-4 whitespace-pre-line">{n.content}</p>
                  </CardContent>
                )}
              </Card>
            ))}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
