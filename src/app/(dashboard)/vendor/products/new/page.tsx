"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Topbar } from "@/components/layout/topbar";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { CATEGORIES } from "@/lib/constants";
import { toast } from "sonner";
import { ImageIcon } from "lucide-react";

export default function NewProductPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [imageUrl, setImageUrl] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [errors, setErrors] = useState<Record<string, string>>({});

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setErrors({});

    const formData = new FormData(e.currentTarget);
    const stockVal = formData.get("stock") as string;

    const data = {
      name: (formData.get("name") as string).trim(),
      description: (formData.get("description") as string).trim(),
      category: formData.get("category") as string,
      imageUrl: imageUrl.trim(),
      price: Number(formData.get("price")),
      url: (formData.get("url") as string).trim(),
      sku: (formData.get("sku") as string).trim(),
      specs: (formData.get("specs") as string).trim(),
      stock: stockVal ? Number(stockVal) : null,
      isActive,
    };

    // Client-side validation
    const newErrors: Record<string, string> = {};
    if (!data.name) newErrors.name = "商品名稱為必填";
    if (!data.category) newErrors.category = "請選擇分類";
    if (!data.url) newErrors.url = "商品連結為必填";
    if (data.price < 0) newErrors.price = "價格不可為負數";
    if (!Number.isInteger(data.price)) newErrors.price = "價格請輸入整數";
    if (data.imageUrl && !/^https?:\/\/.+/.test(data.imageUrl))
      newErrors.imageUrl = "請輸入有效的圖片網址";
    if (data.url && !/^https?:\/\/.+/.test(data.url))
      newErrors.url = "請輸入有效的網址";

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      setLoading(false);
      return;
    }

    try {
      const res = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!res.ok) {
        const result = await res.json();
        toast.error(result.error || "建立失敗");
        return;
      }

      toast.success("商品建立成功");
      router.push("/vendor/products");
    } catch {
      toast.error("建立失敗");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <Topbar title="新增商品" />
      <div className="flex-1 space-y-6 p-6">
        <PageHeader title="新增商品" description="建立新的商品資訊" />

        <form onSubmit={handleSubmit} className="space-y-6 max-w-2xl">
          {/* 基本資訊 */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">基本資訊</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">商品名稱 *</Label>
                <Input id="name" name="name" placeholder="輸入商品名稱" />
                {errors.name && (
                  <p className="text-sm text-destructive">{errors.name}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">商品描述</Label>
                <Textarea
                  id="description"
                  name="description"
                  placeholder="詳細描述商品特色、規格、使用方式..."
                  rows={4}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="category">分類 *</Label>
                  <Select name="category">
                    <SelectTrigger>
                      <SelectValue placeholder="選擇分類" />
                    </SelectTrigger>
                    <SelectContent>
                      {CATEGORIES.map((cat) => (
                        <SelectItem key={cat} value={cat}>
                          {cat}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errors.category && (
                    <p className="text-sm text-destructive">
                      {errors.category}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="price">售價 (NT$) *</Label>
                  <Input
                    id="price"
                    name="price"
                    type="number"
                    min={0}
                    step={1}
                    placeholder="0"
                  />
                  {errors.price && (
                    <p className="text-sm text-destructive">{errors.price}</p>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="url">商品連結 *</Label>
                <Input
                  id="url"
                  name="url"
                  type="url"
                  placeholder="https://your-store.com/product"
                />
                <p className="text-xs text-muted-foreground">
                  KOL 的追蹤連結會導向此網址
                </p>
                {errors.url && (
                  <p className="text-sm text-destructive">{errors.url}</p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* 商品圖片 */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">商品圖片</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="imageUrl">圖片網址</Label>
                <Input
                  id="imageUrl"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="https://example.com/image.jpg"
                />
                {errors.imageUrl && (
                  <p className="text-sm text-destructive">{errors.imageUrl}</p>
                )}
              </div>
              {imageUrl && /^https?:\/\/.+/.test(imageUrl) ? (
                <div className="border rounded-lg overflow-hidden w-48 h-48 bg-muted">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={imageUrl}
                    alt="商品預覽"
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = "none";
                    }}
                  />
                </div>
              ) : (
                <div className="border rounded-lg w-48 h-48 bg-muted flex items-center justify-center">
                  <div className="text-center text-muted-foreground">
                    <ImageIcon className="h-8 w-8 mx-auto mb-1" />
                    <p className="text-xs">圖片預覽</p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* 規格與庫存 */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">規格與庫存</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="sku">SKU / 貨號</Label>
                  <Input
                    id="sku"
                    name="sku"
                    placeholder="例如：PROD-001"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="stock">庫存數量</Label>
                  <Input
                    id="stock"
                    name="stock"
                    type="number"
                    min={0}
                    step={1}
                    placeholder="不填則不追蹤庫存"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="specs">商品規格</Label>
                <Textarea
                  id="specs"
                  name="specs"
                  placeholder={"例如：\n尺寸：10 x 5 x 3 cm\n重量：200g\n材質：不鏽鋼\n顏色：黑色、白色"}
                  rows={4}
                />
                <p className="text-xs text-muted-foreground">
                  輸入商品的詳細規格資訊
                </p>
              </div>
            </CardContent>
          </Card>

          {/* 上架設定 */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">上架設定</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div>
                  <Label>立即上架</Label>
                  <p className="text-sm text-muted-foreground">
                    關閉後商品將儲存為草稿，不會顯示在合作案中
                  </p>
                </div>
                <Switch checked={isActive} onCheckedChange={setIsActive} />
              </div>
            </CardContent>
          </Card>

          <Separator />

          <div className="flex gap-3">
            <Button type="submit" disabled={loading}>
              {loading ? "建立中..." : "建立商品"}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => router.back()}
            >
              取消
            </Button>
          </div>
        </form>
      </div>
    </>
  );
}
