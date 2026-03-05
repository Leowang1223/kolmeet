"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function HomePage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === "authenticated" && session?.user) {
      const role = (session.user as { role?: string }).role;
      switch (role) {
        case "vendor":
          router.push("/vendor");
          break;
        case "kol":
          router.push("/kol/marketplace");
          break;
        case "admin":
          router.push("/admin");
          break;
      }
    }
  }, [session, status, router]);

  if (status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse text-muted-foreground">載入中...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
              <span className="text-primary-foreground font-bold text-sm">K</span>
            </div>
            <span className="font-bold text-xl">KOLMeet</span>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/login">
              <Button variant="ghost">登入</Button>
            </Link>
            <Link href="/register">
              <Button>免費註冊</Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center">
        <div className="container mx-auto px-4 text-center max-w-3xl">
          <h1 className="text-4xl font-bold tracking-tight sm:text-6xl">
            連結品牌與 KOL
            <br />
            <span className="text-primary">一站式合作平台</span>
          </h1>
          <p className="mt-6 text-lg text-muted-foreground max-w-2xl mx-auto">
            KOLMeet 讓廠商輕鬆找到合適的 KOL 合作推廣，
            KOL 也能瀏覽各種合作機會，透過分潤連結賺取佣金。
          </p>
          <div className="mt-10 flex items-center justify-center gap-4">
            <Link href="/register/vendor">
              <Button size="lg">我是廠商</Button>
            </Link>
            <Link href="/register/kol">
              <Button size="lg" variant="outline">
                我是 KOL
              </Button>
            </Link>
          </div>
        </div>
      </main>

      <footer className="border-t py-6">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          &copy; 2026 KOLMeet. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
