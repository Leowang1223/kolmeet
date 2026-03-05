"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowLeft } from "lucide-react";

export default function RegisterKolPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const data = {
      role: "kol",
      name: formData.get("name") as string,
      email: formData.get("email") as string,
      password: formData.get("password") as string,
      bio: formData.get("bio") as string,
      socialLinks: formData.get("socialLinks") as string,
      phone: formData.get("phone") as string,
    };

    try {
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const result = await res.json();

      if (!res.ok) {
        setError(result.error || "註冊失敗");
        return;
      }

      await signIn("credentials", {
        email: data.email,
        password: data.password,
        redirect: false,
      });

      router.push("/kol/marketplace");
    } catch {
      setError("註冊失敗，請稍後再試");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <Link
          href="/register"
          className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-1 mb-2"
        >
          <ArrowLeft className="h-4 w-4" />
          返回
        </Link>
        <CardTitle className="text-xl">KOL 註冊</CardTitle>
        <CardDescription>建立您的 KOL 帳號</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="text-sm text-red-500 bg-red-50 p-3 rounded-md">
              {error}
            </div>
          )}
          <div className="space-y-2">
            <Label htmlFor="name">顯示名稱 *</Label>
            <Input id="name" name="name" required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">Email *</Label>
            <Input id="email" name="email" type="email" required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">密碼 *</Label>
            <Input
              id="password"
              name="password"
              type="password"
              minLength={6}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="bio">自我介紹</Label>
            <Input id="bio" name="bio" placeholder="簡單介紹自己" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="socialLinks">社群連結</Label>
            <Input
              id="socialLinks"
              name="socialLinks"
              placeholder="Instagram, YouTube, TikTok 連結"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="phone">聯絡電話</Label>
            <Input id="phone" name="phone" type="tel" />
          </div>
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? "註冊中..." : "註冊"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
