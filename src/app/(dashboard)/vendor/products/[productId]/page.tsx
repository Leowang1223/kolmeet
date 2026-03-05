"use client";

import { use, useEffect, useState } from "react";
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
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Separator } from "@/components/ui/separator";
import { CATEGORIES } from "@/lib/constants";
import { toast } from "sonner";
import { Trash2, ImageIcon } from "lucide-react";

interface Product {
  id: string;
  name: string;
  description: string | null;
  category: string;
  imageUrl: string | null;
  price: number;
  url: string;
  sku: string | null;
  specs: string | null;
  stock: number | null;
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
  const [deleting, setDeleting] = useState(false);
  const [imageUrl, setImageUrl] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    fetch(`/api/products/${productId}`)
      .then((res) => res.json())
      .then((data) => {
        setProduct(data.product);
        setImageUrl(data.product?.imageUrl || "");
        setIsActive(data.product?.isActive ?? true);
      })
      .catch(() => toast.error("載入商品失敗"));
  }, [productId]);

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
      const res = await fetch(`/api/products/${productId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!res.ok) {
        const result = await res.json();
        toast.error(result.error || "更新失敗");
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

  async function handleDelete() {
    setDeleting(true);
    try {
      const res = await fetch(`/api/products/${productId}`, {
        method: "DELETE",
      });

      if (!res.ok) {
        toast.error("刪除失敗");
        return;
      }

      toast.success("商品已刪除");
      router.push("/vendor/products");
    } catch {
      toast.error("刪除失敗");
    } finally {
      setDeleting(false);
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
        <div className="flex items-start justify-between">
          <PageHeader title="編輯商品" description={product.name} />
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive" size="sm">
                <Trash2 className="h-4 w-4 mr-1" />
                刪除商品
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>確定要刪除此商品？</AlertDialogTitle>
                <AlertDialogDescription>
                  此操作無法復原。商品「{product.name}」將會被永久刪除。
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>取消</AlertDialogCancel>
                <AlertDialogAction
                  onClick={handleDelete}
                  disabled={deleting}
                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                >
                  {deleting ? "刪除中..." : "確認刪除"}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6 max-w-2xl">
          {/* 基本資訊 */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">基本資訊</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">商品名稱 *</Label>
                <Input
                  id="name"
                  name="name"
                  defaultValue={product.name}
                  placeholder="輸入商品名稱"
                />
                {errors.name && (
                  <p className="text-sm text-destructive">{errors.name}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">商品描述</Label>
                <Textarea
                  id="description"
                  name="description"
                  defaultValue={product.description || ""}
                  placeholder="詳細描述商品特色、規格、使用方式..."
                  rows={4}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="category">分類 *</Label>
                  <Select name="category" defaultValue={product.category}>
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
                    defaultValue={product.price}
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
                  defaultValue={product.url}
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
                    defaultValue={product.sku || ""}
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
                    defaultValue={product.stock ?? ""}
                    placeholder="不填則不追蹤庫存"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="specs">商品規格</Label>
                <Textarea
                  id="specs"
                  name="specs"
                  defaultValue={product.specs || ""}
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
                  <Label>上架狀態</Label>
                  <p className="text-sm text-muted-foreground">
                    {isActive
                      ? "商品目前為上架中"
                      : "商品目前為已下架，不會顯示在合作案中"}
                  </p>
                </div>
                <Switch checked={isActive} onCheckedChange={setIsActive} />
              </div>
            </CardContent>
          </Card>

          <Separator />

          <div className="flex gap-3">
            <Button type="submit" disabled={loading}>
              {loading ? "更新中..." : "更新商品"}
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
