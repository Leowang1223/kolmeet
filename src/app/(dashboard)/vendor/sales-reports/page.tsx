"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Topbar } from "@/components/layout/topbar";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Plus } from "lucide-react";

const STATUS_MAP: Record<string, string> = {
  submitted: "已提交",
  under_review: "審核中",
  verified: "已核實",
  disputed: "爭議中",
  rejected: "已駁回",
};

interface Report {
  id: string;
  collaborationTitle: string | null;
  totalSalesAmount: number;
  status: string;
  reportPeriodStart: string;
  reportPeriodEnd: string;
}

export default function VendorSalesReportsPage() {
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/sales-reports")
      .then((res) => res.json())
      .then((data) => { setReports(data.reports || []); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  return (
    <>
      <Topbar title="銷售報告" />
      <div className="flex-1 space-y-6 p-6">
        <PageHeader
          title="銷售報告"
          description="提交和追蹤您的銷售數據"
          action={
            <Link href="/vendor/sales-reports/new">
              <Button><Plus className="mr-2 h-4 w-4" />提交報告</Button>
            </Link>
          }
        />
        {loading ? (
          <div className="text-muted-foreground">載入中...</div>
        ) : reports.length === 0 ? (
          <Card><CardContent className="text-center py-12 text-muted-foreground">尚無銷售報告</CardContent></Card>
        ) : (
          <Card>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>合作案</TableHead>
                  <TableHead>期間</TableHead>
                  <TableHead className="text-right">銷售額</TableHead>
                  <TableHead>狀態</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {reports.map((r) => (
                  <TableRow key={r.id}>
                    <TableCell>{r.collaborationTitle}</TableCell>
                    <TableCell>
                      {new Date(r.reportPeriodStart).toLocaleDateString("zh-TW")} -{" "}
                      {new Date(r.reportPeriodEnd).toLocaleDateString("zh-TW")}
                    </TableCell>
                    <TableCell className="text-right">NT${r.totalSalesAmount.toLocaleString()}</TableCell>
                    <TableCell><Badge variant="secondary">{STATUS_MAP[r.status] || r.status}</Badge></TableCell>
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
