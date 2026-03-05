"use client";

import { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Topbar } from "@/components/layout/topbar";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { COLLABORATION_TYPES } from "@/lib/constants";
import { toast } from "sonner";
import { ArrowLeft, Calendar, Users } from "lucide-react";
import Link from "next/link";

interface Collaboration {
  id: string;
  title: string;
  description: string;
  category: string;
  collaborationType: string;
  platform: string;
  commissionRate: number;
  fixedPayout: number | null;
  deliverables: string;
  requirements: string | null;
  maxKols: number;
  startDate: string;
  endDate: string;
  vendorName: string | null;
  vendorCompany: string | null;
}

export default function CollaborationDetailPage({
  params,
}: {
  params: Promise<{ collaborationId: string }>;
}) {
  const { collaborationId } = use(params);
  const router = useRouter();
  const [collab, setCollab] = useState<Collaboration | null>(null);
  const [applying, setApplying] = useState(false);
  const [message, setMessage] = useState("");
  const [hasApplied, setHasApplied] = useState(false);

  useEffect(() => {
    fetch(`/api/collaborations/${collaborationId}`)
      .then((res) => res.json())
      .then((data) => setCollab(data.collaboration));

    fetch(`/api/collaborations/${collaborationId}/applications/mine`)
      .then((res) => res.json())
      .then((data) => {
        if (data.application) setHasApplied(true);
      })
      .catch(() => {});
  }, [collaborationId]);

  const handleApply = async () => {
    setApplying(true);
    try {
      const res = await fetch(`/api/collaborations/${collaborationId}/applications`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message }),
      });

      if (!res.ok) {
        const data = await res.json();
        toast.error(data.error || "申請失敗");
        return;
      }

      toast.success("申請已送出");
      setHasApplied(true);
    } catch {
      toast.error("申請失敗");
    } finally {
      setApplying(false);
    }
  };

  if (!collab) {
    return (
      <>
        <Topbar title="合作詳情" />
        <div className="p-6 text-muted-foreground">載入中...</div>
      </>
    );
  }

  const platforms = (() => { try { return JSON.parse(collab.platform); } catch { return []; } })();
  const deliverables = (() => { try { return JSON.parse(collab.deliverables); } catch { return []; } })();
  const typeLabel = COLLABORATION_TYPES[collab.collaborationType as keyof typeof COLLABORATION_TYPES];

  return (
    <>
      <Topbar title="合作詳情" />
      <div className="flex-1 space-y-6 p-6 max-w-3xl">
        <Link
          href="/kol/marketplace"
          className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-1"
        >
          <ArrowLeft className="h-4 w-4" />
          返回市集
        </Link>

        <PageHeader title={collab.title} description={collab.vendorCompany || collab.vendorName || ""} />

        <div className="flex flex-wrap gap-2">
          <Badge>{collab.category}</Badge>
          <Badge variant="outline">{typeLabel}</Badge>
          {platforms.map((p: string) => (
            <Badge key={p} variant="secondary">{p}</Badge>
          ))}
        </div>

        <Card>
          <CardHeader>
            <CardTitle>合作說明</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="whitespace-pre-wrap">{collab.description}</p>

            {collab.requirements && (
              <div>
                <h4 className="font-medium mb-1">KOL 要求</h4>
                <p className="text-muted-foreground">{collab.requirements}</p>
              </div>
            )}

            <div className="grid grid-cols-2 gap-4 pt-4 border-t">
              <div>
                <p className="text-sm text-muted-foreground">需要內容</p>
                <p className="font-medium">{deliverables.join(", ") || "未指定"}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">報酬</p>
                <p className="font-medium text-lg">
                  {collab.collaborationType === "commission"
                    ? `${(collab.commissionRate * 100).toFixed(0)}% 分潤${collab.fixedPayout ? ` + NT$${collab.fixedPayout}` : ""}`
                    : collab.fixedPayout
                    ? `NT$${collab.fixedPayout.toLocaleString()}`
                    : "面議"}
                </p>
              </div>
              <div className="flex items-center gap-1">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">
                  {new Date(collab.startDate).toLocaleDateString("zh-TW")} -{" "}
                  {new Date(collab.endDate).toLocaleDateString("zh-TW")}
                </span>
              </div>
              {collab.maxKols > 0 && (
                <div className="flex items-center gap-1">
                  <Users className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">最多 {collab.maxKols} 位 KOL</span>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>申請合作</CardTitle>
          </CardHeader>
          <CardContent>
            {hasApplied ? (
              <div className="text-center py-4">
                <Badge variant="secondary" className="text-base px-4 py-2">
                  已送出申請
                </Badge>
                <p className="text-sm text-muted-foreground mt-2">
                  請等待廠商審核
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium">自我推薦 (選填)</label>
                  <textarea
                    className="mt-1 w-full rounded-md border px-3 py-2 text-sm"
                    rows={3}
                    placeholder="簡述您的優勢和為什麼適合這個合作..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                  />
                </div>
                <Button onClick={handleApply} disabled={applying}>
                  {applying ? "申請中..." : "送出申請"}
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </>
  );
}
