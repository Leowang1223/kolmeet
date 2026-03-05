"use client";

import { useEffect, useState } from "react";
import { Topbar } from "@/components/layout/topbar";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/dashboard/stat-card";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DollarSign, Wallet, Clock } from "lucide-react";

const STATUS_MAP: Record<string, string> = {
  pending: "待處理",
  processing: "處理中",
  paid: "已付款",
  failed: "失敗",
};

interface Settlement {
  id: string;
  collaborationTitle: string | null;
  totalSalesAmount: number;
  netKolPayout: number;
  status: string;
  createdAt: string;
}

export default function KolEarningsPage() {
  const [settlements, setSettlements] = useState<Settlement[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/settlements")
      .then((res) => res.json())
      .then((data) => { setSettlements(data.settlements || []); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const totalEarnings = settlements
    .filter((s) => s.status === "paid")
    .reduce((sum, s) => sum + s.netKolPayout, 0);
  const pendingAmount = settlements
    .filter((s) => s.status === "pending" || s.status === "processing")
    .reduce((sum, s) => sum + s.netKolPayout, 0);

  return (
    <>
      <Topbar title="收益" />
      <div className="flex-1 space-y-6 p-6">
        <PageHeader title="收益總覽" description="查看您的佣金收入" />
        <div className="grid gap-4 md:grid-cols-3">
          <StatCard title="累計收益" value={`NT$${totalEarnings.toLocaleString()}`} icon={DollarSign} description="已入帳" />
          <StatCard title="待結算" value={`NT$${pendingAmount.toLocaleString()}`} icon={Clock} description="處理中" />
          <StatCard title="結算筆數" value={settlements.length} icon={Wallet} description="總計" />
        </div>
        {loading ? (
          <div className="text-muted-foreground">載入中...</div>
        ) : settlements.length === 0 ? (
          <Card className="p-12 text-center text-muted-foreground">
            尚無結算紀錄
          </Card>
        ) : (
          <Card>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>合作案</TableHead>
                  <TableHead className="text-right">銷售額</TableHead>
                  <TableHead className="text-right">佣金</TableHead>
                  <TableHead>狀態</TableHead>
                  <TableHead>日期</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {settlements.map((s) => (
                  <TableRow key={s.id}>
                    <TableCell>{s.collaborationTitle}</TableCell>
                    <TableCell className="text-right">NT${s.totalSalesAmount.toLocaleString()}</TableCell>
                    <TableCell className="text-right font-medium">NT${s.netKolPayout.toLocaleString()}</TableCell>
                    <TableCell>
                      <Badge variant={s.status === "paid" ? "default" : "secondary"}>
                        {STATUS_MAP[s.status] || s.status}
                      </Badge>
                    </TableCell>
                    <TableCell>{new Date(s.createdAt).toLocaleDateString("zh-TW")}</TableCell>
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
