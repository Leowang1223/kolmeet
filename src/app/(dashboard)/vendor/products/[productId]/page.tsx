"use client";

import { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Topbar } from "@/components/layout/topbar";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CATEGORIES } from "@/lib/constants";
import { toast } from "sonner";

interface Product {
  id: string;
  name: string;
  description: string | null;
  category: string;
  price: number;
  url: string | null;
  isActive: boolean;
}

export default function EditProductPage({
  params,
}: {
  params: Promise<{ productId: string }>;
}) {
  const { productId } = use(params);
  const router = useRouter();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch(`/api/products/${productId}`)
      .then((res) => res.json())
      .then((data) => setProduct(data.product))
      .catch(() => toast.error("載入商品失敗"));
  }, [productId]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const data = {
      name: formData.get("name"),
      description: formData.get("description"),
      category: formData.get("category"),
      price: Number(formData.get("price")),
      url: formData.get("url"),
    };

    try {
      const res = await fetch(`/api/products/${productId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!res.ok) {
        toast.error("更新失敗");
        return;
      }

      toast.success("商品更新成功");
      router.push("/vendor/products");
    } catch {
      toast.error("更新失敗");
    } finally {
      setLoading(false);
    }
  }

  if (!product) {
    return (
      <>
        <Topbar title="編輯商品" />
        <div className="p-6 text-muted-foreground">載入中...</div>
      </>
    );
  }

  return (
    <>
      <Topbar title="編輯商品" />
      <div className="flex-1 space-y-6 p-6">
        <PageHeader title="編輯商品" description={product.name} />
        <Card>
          <CardContent className="pt-6">
            <form onSubmit={handleSubmit} className="space-y-4 max-w-xl">
              <div className="space-y-2">
                <Label htmlFor="name">商品名稱 *</Label>
                <Input id="name" name="name" defaultValue={product.name} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">商品描述</Label>
                <Input id="description" name="description" defaultValue={product.description || ""} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="category">分類 *</Label>
                <Select name="category" defaultValue={product.category} required>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map((cat) => (
                      <SelectItem key={cat} value={cat}>
                        {cat}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="price">價格 (NT$) *</Label>
                <Input id="price" name="price" type="number" defaultValue={product.price} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="url">商品連結</Label>
                <Input id="url" name="url" type="url" defaultValue={product.url || ""} />
              </div>
              <div className="flex gap-3 pt-2">
                <Button type="submit" disabled={loading}>
                  {loading ? "更新中..." : "更新商品"}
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
