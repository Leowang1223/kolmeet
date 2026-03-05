"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Topbar } from "@/components/layout/topbar";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";

interface Collaboration {
  id: string;
  title: string;
}

export default function NewSalesReportPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [collabs, setCollabs] = useState<Collaboration[]>([]);

  useEffect(() => {
    fetch("/api/collaborations")
      .then((res) => res.json())
      .then((data) => setCollabs(data.collaborations || []));
  }, []);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const data = {
      collaborationId: formData.get("collaborationId"),
      reportPeriodStart: formData.get("reportPeriodStart"),
      reportPeriodEnd: formData.get("reportPeriodEnd"),
      totalSalesAmount: Number(formData.get("totalSalesAmount")),
      lineItems: [],
    };

    try {
      const res = await fetch("/api/sales-reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!res.ok) { toast.error("提交失敗"); return; }
      toast.success("報告已提交");
      router.push("/vendor/sales-reports");
    } catch {
      toast.error("提交失敗");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <Topbar title="提交銷售報告" />
      <div className="flex-1 space-y-6 p-6">
        <PageHeader title="提交銷售報告" description="回報銷售數據供平台對帳" />
        <Card>
          <CardContent className="pt-6">
            <form onSubmit={handleSubmit} className="space-y-4 max-w-xl">
              <div className="space-y-2">
                <Label>合作案 *</Label>
                <Select name="collaborationId" required>
                  <SelectTrigger><SelectValue placeholder="選擇合作案" /></SelectTrigger>
                  <SelectContent>
                    {collabs.map((c) => (
                      <SelectItem key={c.id} value={c.id}>{c.title}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="reportPeriodStart">期間開始 *</Label>
                  <Input id="reportPeriodStart" name="reportPeriodStart" type="date" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="reportPeriodEnd">期間結束 *</Label>
                  <Input id="reportPeriodEnd" name="reportPeriodEnd" type="date" required />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="totalSalesAmount">總銷售額 (NT$) *</Label>
                <Input id="totalSalesAmount" name="totalSalesAmount" type="number" min={0} required />
              </div>
              <div className="flex gap-3 pt-2">
                <Button type="submit" disabled={loading}>
                  {loading ? "提交中..." : "提交報告"}
                </Button>
                <Button type="button" variant="outline" onClick={() => router.back()}>取消</Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
