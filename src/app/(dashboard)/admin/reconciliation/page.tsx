"use client";

import { useEffect, useState } from "react";
import { Topbar } from "@/components/layout/topbar";
import { PageHeader } from "@/components/shared/page-header";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { toast } from "sonner";
import { Check, X } from "lucide-react";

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
  vendorName: string | null;
  totalSalesAmount: number;
  status: string;
  reportPeriodStart: string;
  reportPeriodEnd: string;
}

export default function AdminReconciliationPage() {
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/sales-reports")
      .then((res) => res.json())
      .then((data) => { setReports(data.reports || []); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const handleReconcile = async (reportId: string, status: "verified" | "rejected") => {
    try {
      const res = await fetch(`/api/sales-reports/${reportId}/reconcile`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });

      if (!res.ok) { toast.error("操作失敗"); return; }
      toast.success(status === "verified" ? "已核實" : "已駁回");
      setReports((prev) =>
        prev.map((r) => (r.id === reportId ? { ...r, status } : r))
      );
    } catch {
      toast.error("操作失敗");
    }
  };

  return (
    <>
      <Topbar title="對帳審核" />
      <div className="flex-1 space-y-6 p-6">
        <PageHeader title="對帳審核" description="審核廠商提交的銷售報告" />
        {loading ? (
          <div className="text-muted-foreground">載入中...</div>
        ) : reports.length === 0 ? (
          <Card className="p-12 text-center text-muted-foreground">
            目前沒有待審核的報告
          </Card>
        ) : (
          <Card>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>合作案</TableHead>
                  <TableHead>廠商</TableHead>
                  <TableHead>期間</TableHead>
                  <TableHead className="text-right">銷售額</TableHead>
                  <TableHead>狀態</TableHead>
                  <TableHead>操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {reports.map((r) => (
                  <TableRow key={r.id}>
                    <TableCell>{r.collaborationTitle}</TableCell>
                    <TableCell>{r.vendorName}</TableCell>
                    <TableCell>
                      {new Date(r.reportPeriodStart).toLocaleDateString("zh-TW")} -{" "}
                      {new Date(r.reportPeriodEnd).toLocaleDateString("zh-TW")}
                    </TableCell>
                    <TableCell className="text-right">NT${r.totalSalesAmount.toLocaleString()}</TableCell>
                    <TableCell>
                      <Badge variant="secondary">{STATUS_MAP[r.status] || r.status}</Badge>
                    </TableCell>
                    <TableCell>
                      {r.status === "submitted" && (
                        <div className="flex gap-1">
                          <Button size="sm" onClick={() => handleReconcile(r.id, "verified")}>
                            <Check className="h-4 w-4" />
                          </Button>
                          <Button size="sm" variant="outline" onClick={() => handleReconcile(r.id, "rejected")}>
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      )}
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
