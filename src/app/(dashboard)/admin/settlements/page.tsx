"use client";

import { useEffect, useState } from "react";
import { Topbar } from "@/components/layout/topbar";
import { PageHeader } from "@/components/shared/page-header";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

const STATUS_MAP: Record<string, string> = {
  pending: "待處理",
  processing: "處理中",
  paid: "已付款",
  failed: "失敗",
};

interface Settlement {
  id: string;
  collaborationTitle: string | null;
  kolName: string | null;
  totalSalesAmount: number;
  grossCommission: number;
  platformFee: number;
  netKolPayout: number;
  status: string;
  createdAt: string;
}

export default function AdminSettlementsPage() {
  const [settlements, setSettlements] = useState<Settlement[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/settlements")
      .then((res) => res.json())
      .then((data) => { setSettlements(data.settlements || []); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  return (
    <>
      <Topbar title="結算管理" />
      <div className="flex-1 space-y-6 p-6">
        <PageHeader title="結算管理" description="管理所有佣金結算" />
        {loading ? (
          <div className="text-muted-foreground">載入中...</div>
        ) : settlements.length === 0 ? (
          <Card className="p-12 text-center text-muted-foreground">
            目前沒有結算紀錄
          </Card>
        ) : (
          <Card>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>合作案</TableHead>
                  <TableHead>KOL</TableHead>
                  <TableHead className="text-right">銷售額</TableHead>
                  <TableHead className="text-right">佣金</TableHead>
                  <TableHead className="text-right">平台費</TableHead>
                  <TableHead className="text-right">KOL 淨額</TableHead>
                  <TableHead>狀態</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {settlements.map((s) => (
                  <TableRow key={s.id}>
                    <TableCell>{s.collaborationTitle}</TableCell>
                    <TableCell>{s.kolName}</TableCell>
                    <TableCell className="text-right">NT${s.totalSalesAmount.toLocaleString()}</TableCell>
                    <TableCell className="text-right">NT${s.grossCommission.toLocaleString()}</TableCell>
                    <TableCell className="text-right">NT${s.platformFee.toLocaleString()}</TableCell>
                    <TableCell className="text-right font-medium">NT${s.netKolPayout.toLocaleString()}</TableCell>
                    <TableCell>
                      <Badge variant={s.status === "paid" ? "default" : "secondary"}>
                        {STATUS_MAP[s.status] || s.status}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        )}
      </div>
    </>
  );
}
