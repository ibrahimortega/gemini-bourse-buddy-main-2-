import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter,
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Plus, Trash2, Newspaper, Pencil } from "lucide-react";

interface NewsItem {
  id: string;
  title: string;
  summary: string | null;
  content: string | null;
  image_url: string | null;
  category: string;
  is_published: boolean;
  published_at: string;
}

const CATEGORIES = [
  { value: "general", label: "عام" },
  { value: "markets", label: "أسواق" },
  { value: "crypto", label: "عملات رقمية" },
  { value: "economy", label: "اقتصاد" },
  { value: "analysis", label: "تحليلات" },
];

const empty = {
  title: "",
  summary: "",
  content: "",
  image_url: "",
  category: "general",
  is_published: true,
};

export default function NewsPage() {
  const [items, setItems] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(empty);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    const { data } = await supabase
      .from("news")
      .select("*")
      .order("published_at", { ascending: false });
    setItems((data ?? []) as NewsItem[]);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const startCreate = () => {
    setEditingId(null);
    setForm(empty);
    setOpen(true);
  };

  const startEdit = (n: NewsItem) => {
    setEditingId(n.id);
    setForm({
      title: n.title,
      summary: n.summary ?? "",
      content: n.content ?? "",
      image_url: n.image_url ?? "",
      category: n.category,
      is_published: n.is_published,
    });
    setOpen(true);
  };

  const save = async () => {
    if (!form.title.trim()) {
      toast.error("العنوان مطلوب");
      return;
    }
    setSaving(true);
    const payload = {
      title: form.title.trim(),
      summary: form.summary.trim() || null,
      content: form.content.trim() || null,
      image_url: form.image_url.trim() || null,
      category: form.category,
      is_published: form.is_published,
    };
    const { error } = editingId
      ? await supabase.from("news").update(payload).eq("id", editingId)
      : await supabase.from("news").insert(payload);
    setSaving(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success(editingId ? "تم تحديث الخبر" : "تم نشر الخبر");
    setOpen(false);
    load();
  };

  const remove = async (id: string) => {
    const { error } = await supabase.from("news").delete().eq("id", id);
    if (error) return toast.error(error.message);
    toast.success("تم حذف الخبر");
    load();
  };

  const togglePublish = async (n: NewsItem) => {
    const { error } = await supabase
      .from("news")
      .update({ is_published: !n.is_published })
      .eq("id", n.id);
    if (error) return toast.error(error.message);
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-gradient-to-br from-gold to-gold-bright p-2">
            <Newspaper className="h-5 w-5 text-navy-deep" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">إدارة الأخبار</h1>
            <p className="text-sm text-muted-foreground">إنشاء وتعديل وحذف الأخبار المنشورة</p>
          </div>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button onClick={startCreate}>
              <Plus className="h-4 w-4 ml-1" /> خبر جديد
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>{editingId ? "تعديل خبر" : "إضافة خبر جديد"}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label>العنوان</Label>
                <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
              </div>
              <div>
                <Label>ملخص قصير</Label>
                <Textarea rows={2} value={form.summary} onChange={(e) => setForm({ ...form, summary: e.target.value })} />
              </div>
              <div>
                <Label>المحتوى</Label>
                <Textarea rows={6} value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>الفئة</Label>
                  <Select value={form.category} onValueChange={(v) => setForm({ ...form, category: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {CATEGORIES.map((c) => (
                        <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>رابط الصورة</Label>
                  <Input value={form.image_url} onChange={(e) => setForm({ ...form, image_url: e.target.value })} placeholder="https://..." />
                </div>
              </div>
              <div className="flex items-center justify-between rounded-lg border p-3">
                <Label>منشور</Label>
                <Switch checked={form.is_published} onCheckedChange={(v) => setForm({ ...form, is_published: v })} />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setOpen(false)}>إلغاء</Button>
              <Button onClick={save} disabled={saving}>{saving ? "جارٍ الحفظ..." : "حفظ"}</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {loading ? (
        <p className="text-muted-foreground">جاري التحميل...</p>
      ) : items.length === 0 ? (
        <Card><CardContent className="py-12 text-center text-muted-foreground">لا توجد أخبار بعد.</CardContent></Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {items.map((n) => (
            <Card key={n.id} className="flex flex-col">
              <CardHeader>
                <div className="flex items-center justify-between mb-2">
                  <Badge variant="secondary">{CATEGORIES.find(c => c.value === n.category)?.label ?? n.category}</Badge>
                  <Badge variant={n.is_published ? "default" : "outline"}>
                    {n.is_published ? "منشور" : "مسودة"}
                  </Badge>
                </div>
                <CardTitle className="text-base line-clamp-2">{n.title}</CardTitle>
              </CardHeader>
              <CardContent className="flex-1 flex flex-col">
                {n.summary && <p className="text-sm text-muted-foreground line-clamp-3 mb-3">{n.summary}</p>}
                <div className="mt-auto flex items-center gap-2">
                  <Button size="sm" variant="outline" onClick={() => startEdit(n)}>
                    <Pencil className="h-3 w-3 ml-1" /> تعديل
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => togglePublish(n)}>
                    {n.is_published ? "إخفاء" : "نشر"}
                  </Button>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button size="sm" variant="ghost" className="text-destructive mr-auto">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>حذف هذا الخبر؟</AlertDialogTitle>
                        <AlertDialogDescription>لا يمكن التراجع عن هذا الإجراء.</AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>إلغاء</AlertDialogCancel>
                        <AlertDialogAction onClick={() => remove(n.id)}>حذف</AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
