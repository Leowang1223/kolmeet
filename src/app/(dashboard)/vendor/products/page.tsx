"use client";

import Link from "next/link";
import { useEffect, useState, useCallback } from "react";
import { Topbar } from "@/components/layout/topbar";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { CATEGORIES } from "@/lib/constants";
import { toast } from "sonner";
import {
  Plus,
  Pencil,
  Trash2,
  Copy,
  MoreVertical,
  Search,
  ImageIcon,
  Package,
} from "lucide-react";

interface Product {
  id: string;
  name: string;
  description: string | null;
  category: string;
  imageUrl: string | null;
  price: number;
  url: string;
  sku: string | null;
  stock: number | null;
  isActive: boolean;
  createdAt: string;
}

export default function VendorProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [activeFilter, setActiveFilter] = useState("all");
  const [sort, setSort] = useState("newest");
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);

  const fetchProducts = useCallback(() => {
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (categoryFilter !== "all") params.set("category", categoryFilter);
    if (activeFilter !== "all") params.set("active", activeFilter);
    if (sort) params.set("sort", sort);

    fetch(`/api/products?${params.toString()}`)
      .then((res) => res.json())
      .then((data) => {
        setProducts(data.products || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [search, categoryFilter, activeFilter, sort]);

  useEffect(() => {
    setLoading(true);
    const timer = setTimeout(fetchProducts, 300);
    return () => clearTimeout(timer);
  }, [fetchProducts]);

  const toggleActive = async (product: Product) => {
    try {
      const res = await fetch(`/api/products/${product.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "toggleActive" }),
      });

      if (!res.ok) {
        toast.error("操作失敗");
        return;
      }

      const result = await res.json();
      setProducts((prev) =>
        prev.map((p) =>
          p.id === product.id ? { ...p, isActive: result.isActive } : p
        )
      );
      toast.success(result.isActive ? "已上架" : "已下架");
    } catch {
      toast.error("操作失敗");
    }
  };

  const duplicateProduct = async (product: Product) => {
    try {
      const res = await fetch(`/api/products/${product.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "duplicate" }),
      });

      if (!res.ok) {
        toast.error("複製失敗");
        return;
      }

      toast.success("商品已複製");
      fetchProducts();
    } catch {
      toast.error("複製失敗");
    }
  };

  const deleteProduct = async () => {
    if (!deleteTarget) return;
    try {
      const res = await fetch(`/api/products/${deleteTarget.id}`, {
        method: "DELETE",
      });

      if (!res.ok) {
        toast.error("刪除失敗");
        return;
      }

      toast.success("商品已刪除");
      setProducts((prev) => prev.filter((p) => p.id !== deleteTarget.id));
      setDeleteTarget(null);
    } catch {
      toast.error("刪除失敗");
    }
  };

  const activeCount = products.filter((p) => p.isActive).length;
  const inactiveCount = products.filter((p) => !p.isActive).length;

  return (
    <>
      <Topbar title="商品管理" />
      <div className="flex-1 space-y-6 p-6">
        <PageHeader
          title="商品管理"
          description={`共 ${products.length} 件商品（上架 ${activeCount} / 下架 ${inactiveCount}）`}
          action={
            <Link href="/vendor/products/new">
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                新增商品
              </Button>
            </Link>
          }
        />

        {/* 搜尋和篩選 */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex flex-wrap gap-3">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="搜尋商品名稱..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-9"
                />
              </div>
              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger className="w-[140px]">
                  <SelectValue placeholder="分類" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">全部分類</SelectItem>
                  {CATEGORIES.map((cat) => (
                    <SelectItem key={cat} value={cat}>
                      {cat}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={activeFilter} onValueChange={setActiveFilter}>
                <SelectTrigger className="w-[120px]">
                  <SelectValue placeholder="狀態" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">全部狀態</SelectItem>
                  <SelectItem value="true">上架中</SelectItem>
                  <SelectItem value="false">已下架</SelectItem>
                </SelectContent>
              </Select>
              <Select value={sort} onValueChange={setSort}>
                <SelectTrigger className="w-[140px]">
                  <SelectValue placeholder="排序" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="newest">最新建立</SelectItem>
                  <SelectItem value="oldest">最早建立</SelectItem>
                  <SelectItem value="price_asc">價格低到高</SelectItem>
                  <SelectItem value="price_desc">價格高到低</SelectItem>
                  <SelectItem value="name">名稱 A-Z</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* 商品列表 */}
        {loading ? (
          <div className="text-muted-foreground">載入中...</div>
        ) : products.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Package className="h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-muted-foreground mb-4">
                {search || categoryFilter !== "all" || activeFilter !== "all"
                  ? "沒有符合條件的商品"
                  : "尚未建立任何商品"}
              </p>
              {!search && categoryFilter === "all" && activeFilter === "all" && (
                <Link href="/vendor/products/new">
                  <Button>
                    <Plus className="mr-2 h-4 w-4" />
                    建立第一個商品
                  </Button>
                </Link>
              )}
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {products.map((product) => (
              <Card
                key={product.id}
                className={!product.isActive ? "opacity-60" : ""}
              >
                {/* 圖片區域 */}
                <div className="relative aspect-[4/3] bg-muted rounded-t-lg overflow-hidden">
                  {product.imageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={product.imageUrl}
                      alt={product.name}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = "none";
                        (
                          e.target as HTMLImageElement
                        ).nextElementSibling?.classList.remove("hidden");
                      }}
                    />
                  ) : null}
                  <div
                    className={`${product.imageUrl ? "hidden" : ""} absolute inset-0 flex items-center justify-center`}
                  >
                    <ImageIcon className="h-10 w-10 text-muted-foreground/50" />
                  </div>
                  <div className="absolute top-2 right-2">
                    <Badge
                      variant={product.isActive ? "default" : "secondary"}
                      className="text-xs"
                    >
                      {product.isActive ? "上架中" : "已下架"}
                    </Badge>
                  </div>
                </div>

                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <CardTitle className="text-base truncate">
                        {product.name}
                      </CardTitle>
                      <div className="flex items-center gap-2 mt-1">
                        <Badge variant="outline" className="text-xs">
                          {product.category}
                        </Badge>
                        {product.sku && (
                          <span className="text-xs text-muted-foreground">
                            {product.sku}
                          </span>
                        )}
                      </div>
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem asChild>
                          <Link href={`/vendor/products/${product.id}`}>
                            <Pencil className="h-4 w-4 mr-2" />
                            編輯
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => duplicateProduct(product)}
                        >
                          <Copy className="h-4 w-4 mr-2" />
                          複製
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          className="text-destructive"
                          onClick={() => setDeleteTarget(product)}
                        >
                          <Trash2 className="h-4 w-4 mr-2" />
                          刪除
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </CardHeader>

                <CardContent className="pt-0">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xl font-bold">
                        NT${product.price.toLocaleString()}
                      </p>
                      {product.stock !== null && (
                        <p className="text-xs text-muted-foreground mt-0.5">
                          庫存: {product.stock}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-muted-foreground">
                        {product.isActive ? "上架" : "下架"}
                      </span>
                      <Switch
                        checked={product.isActive}
                        onCheckedChange={() => toggleActive(product)}
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* 刪除確認 Dialog */}
      <AlertDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>確定要刪除此商品？</AlertDialogTitle>
            <AlertDialogDescription>
              此操作無法復原。商品「{deleteTarget?.name}」將會被永久刪除。
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>取消</AlertDialogCancel>
            <AlertDialogAction
              onClick={deleteProduct}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              確認刪除
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
