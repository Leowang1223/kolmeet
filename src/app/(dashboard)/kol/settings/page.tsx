"use client";

import { Topbar } from "@/components/layout/topbar";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent } from "@/components/ui/card";

export default function KolSettingsPage() {
  return (
    <>
      <Topbar title="設定" />
      <div className="flex-1 space-y-6 p-6">
        <PageHeader title="帳號設定" description="管理您的 KOL 資料" />
        <Card>
          <CardContent className="text-center py-12 text-muted-foreground">
            設定頁面開發中
          </CardContent>
        </Card>
      </div>
    </>
  );
}
