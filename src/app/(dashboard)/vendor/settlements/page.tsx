"use client";

import { Topbar } from "@/components/layout/topbar";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent } from "@/components/ui/card";

export default function VendorSettlementsPage() {
  return (
    <>
      <Topbar title="結算紀錄" />
      <div className="flex-1 space-y-6 p-6">
        <PageHeader title="結算紀錄" description="查看佣金結算狀態" />
        <Card>
          <CardContent className="text-center py-12 text-muted-foreground">
            結算紀錄將在對帳完成後顯示
          </CardContent>
        </Card>
      </div>
    </>
  );
}
