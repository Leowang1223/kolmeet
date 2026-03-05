"use client";

import { Topbar } from "@/components/layout/topbar";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent } from "@/components/ui/card";

export default function AdminSettingsPage() {
  return (
    <>
      <Topbar title="設定" />
      <div className="flex-1 space-y-6 p-6">
        <PageHeader title="平台設定" description="管理平台全域設定" />
        <Card>
          <CardContent className="text-center py-12 text-muted-foreground">
            設定頁面開發中
          </CardContent>
        </Card>
      </div>
    </>
  );
}
