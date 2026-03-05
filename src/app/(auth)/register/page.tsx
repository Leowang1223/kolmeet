"use client";

import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Building2, Megaphone } from "lucide-react";

export default function RegisterPage() {
  return (
    <Card>
      <CardHeader className="text-center">
        <CardTitle className="text-2xl font-bold">加入 KOLMeet</CardTitle>
        <CardDescription>選擇您的身份開始註冊</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <Link href="/register/vendor" className="block">
          <Button
            variant="outline"
            className="w-full h-auto py-6 flex flex-col items-center gap-2"
          >
            <Building2 className="h-8 w-8" />
            <span className="text-lg font-semibold">我是廠商</span>
            <span className="text-sm text-muted-foreground">
              上架商品，尋找 KOL 合作推廣
            </span>
          </Button>
        </Link>
        <Link href="/register/kol" className="block">
          <Button
            variant="outline"
            className="w-full h-auto py-6 flex flex-col items-center gap-2"
          >
            <Megaphone className="h-8 w-8" />
            <span className="text-lg font-semibold">我是 KOL</span>
            <span className="text-sm text-muted-foreground">
              瀏覽商品，申請合作賺取佣金
            </span>
          </Button>
        </Link>
        <div className="text-center text-sm text-muted-foreground">
          已有帳號？{" "}
          <Link href="/login" className="text-primary hover:underline">
            登入
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
