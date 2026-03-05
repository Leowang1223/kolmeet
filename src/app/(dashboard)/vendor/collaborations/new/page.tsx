"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Topbar } from "@/components/layout/topbar";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { CATEGORIES, PLATFORMS } from "@/lib/constants";
import { toast } from "sonner";

interface Product {
  id: string;
  name: string;
}

export default function NewCollaborationPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>([]);

  useEffect(() => {
    fetch("/api/products")
      .then((res) => res.json())
      .then((data) => setProducts(data.products || []));
  }, []);

  const togglePlatform = (platform: string) => {
    setSelectedPlatforms((prev) =>
      prev.includes(platform)
        ? prev.filter((p) => p !== platform)
        : [...prev, platform]
    );
  };

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const data = {
      productId: formData.get("productId") || null,
      title: formData.get("title"),
      description: formData.get("description"),
      category: formData.get("category"),
      collaborationType: formData.get("collaborationType"),
      platform: selectedPlatforms,
      commissionRate: Number(formData.get("commissionRate") || 0) / 100,
      fixedPayout: Number(formData.get("fixedPayout") || 0) || null,
      deliverables: (formData.get("deliverables") as string)
        ?.split(",")
        .map((d) => d.trim())
        .filter(Boolean) || [],
      requirements: formData.get("requirements") || null,
      maxKols: Number(formData.get("maxKols") || 0),
      startDate: formData.get("startDate"),
      endDate: formData.get("endDate"),
      status: "published",
    };

    try {
      const res = await fetch("/api/collaborations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!res.ok) {
        const result = await res.json();
        toast.error(result.error || "建立失敗");
        return;
      }

      toast.success("合作案已發布");
      router.push("/vendor/collaborations");
    } catch {
      toast.error("建立失敗");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <Topbar title="發布合作案" />
      <div className="flex-1 space-y-6 p-6">
        <PageHeader title="發布合作案" description="建立新的合作機會" />
        <Card>
          <CardContent className="pt-6">
            <form onSubmit={handleSubmit} className="space-y-4 max-w-xl">
              <div className="space-y-2">
                <Label htmlFor="title">合作案標題 *</Label>
                <Input id="title" name="title" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">合作說明 *</Label>
                <textarea
                  id="description"
                  name="description"
                  className="w-full rounded-md border px-3 py-2 text-sm"
                  rows={4}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>關聯商品</Label>
                <Select name="productId">
                  <SelectTrigger>
                    <SelectValue placeholder="選擇商品 (選填)" />
                  </SelectTrigger>
                  <SelectContent>
                    {products.map((p) => (
                      <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>分類 *</Label>
                <Select name="category" required>
                  <SelectTrigger>
                    <SelectValue placeholder="選擇分類" />
                  </SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map((cat) => (
                      <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>合作類型 *</Label>
                <Select name="collaborationType" required>
                  <SelectTrigger>
                    <SelectValue placeholder="選擇類型" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="fixedFee">固定報酬</SelectItem>
                    <SelectItem value="commission">抽成分潤</SelectItem>
                    <SelectItem value="barter">產品互惠</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>平台</Label>
                <div className="flex flex-wrap gap-3">
                  {PLATFORMS.map((p) => (
                    <div key={p} className="flex items-center gap-2">
                      <Checkbox
                        id={`plat-${p}`}
                        checked={selectedPlatforms.includes(p)}
                        onCheckedChange={() => togglePlatform(p)}
                      />
                      <Label htmlFor={`plat-${p}`} className="text-sm font-normal">{p}</Label>
                    </div>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="commissionRate">佣金比例 (%)</Label>
                  <Input id="commissionRate" name="commissionRate" type="number" min={0} max={100} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="fixedPayout">固定報酬 (NT$)</Label>
                  <Input id="fixedPayout" name="fixedPayout" type="number" min={0} />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="deliverables">需要內容 (逗號分隔)</Label>
                <Input id="deliverables" name="deliverables" placeholder="1 Reel, 3 Stories" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="requirements">KOL 要求</Label>
                <Input id="requirements" name="requirements" placeholder="粉絲數要求等" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="maxKols">最大 KOL 數 (0=不限)</Label>
                <Input id="maxKols" name="maxKols" type="number" min={0} defaultValue={0} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="startDate">開始日期 *</Label>
                  <Input id="startDate" name="startDate" type="date" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="endDate">結束日期 *</Label>
                  <Input id="endDate" name="endDate" type="date" required />
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <Button type="submit" disabled={loading}>
                  {loading ? "發布中..." : "發布合作案"}
                </Button>
                <Button type="button" variant="outline" onClick={() => router.back()}>
                  取消
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
