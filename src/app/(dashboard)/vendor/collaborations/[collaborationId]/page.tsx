"use client";

import { use, useEffect, useState } from "react";
import { Topbar } from "@/components/layout/topbar";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { COLLABORATION_STATUS, COLLABORATION_TYPES, APPLICATION_STATUS } from "@/lib/constants";
import { toast } from "sonner";
import { Check, X } from "lucide-react";

interface Application {
  id: string;
  kolId: string;
  kolName: string | null;
  kolBio: string | null;
  kolCreditScore: number | null;
  message: string | null;
  status: string;
  createdAt: string;
}

interface Collaboration {
  id: string;
  title: string;
  description: string;
  category: string;
  collaborationType: string;
  status: string;
}

export default function VendorCollaborationDetailPage({
  params,
}: {
  params: Promise<{ collaborationId: string }>;
}) {
  const { collaborationId } = use(params);
  const [collab, setCollab] = useState<Collaboration | null>(null);
  const [applications, setApplications] = useState<Application[]>([]);
  const [approveDialogOpen, setApproveDialogOpen] = useState(false);
  const [approveTargetId, setApproveTargetId] = useState<string | null>(null);
  const [purchaseUrl, setPurchaseUrl] = useState("");
  const [discountCode, setDiscountCode] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetch(`/api/collaborations/${collaborationId}`)
      .then((res) => res.json())
      .then((data) => setCollab(data.collaboration));

    fetch(`/api/collaborations/${collaborationId}/applications`)
      .then((res) => res.json())
      .then((data) => setApplications(data.applications || []));
  }, [collaborationId]);

  const openApproveDialog = (applicationId: string) => {
    setApproveTargetId(applicationId);
    setPurchaseUrl("");
    setDiscountCode("");
    setApproveDialogOpen(true);
  };

  const handleApprove = async () => {
    if (!approveTargetId) return;
    setSubmitting(true);
    try {
      const res = await fetch(
        `/api/collaborations/${collaborationId}/applications/${approveTargetId}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            status: "approved",
            purchaseUrl: purchaseUrl || undefined,
            discountCode: discountCode || undefined,
          }),
        }
      );

      if (!res.ok) {
        toast.error("操作失敗");
        return;
      }

      toast.success("已核准，專屬連結與折扣碼已發送給 KOL");
      setApplications((prev) =>
        prev.map((app) => (app.id === approveTargetId ? { ...app, status: "approved" } : app))
      );
      setApproveDialogOpen(false);
    } catch {
      toast.error("操作失敗");
    } finally {
      setSubmitting(false);
    }
  };

  const handleReject = async (applicationId: string) => {
    try {
      const res = await fetch(
        `/api/collaborations/${collaborationId}/applications/${applicationId}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: "rejected" }),
        }
      );

      if (!res.ok) {
        toast.error("操作失敗");
        return;
      }

      toast.success("已拒絕");
      setApplications((prev) =>
        prev.map((app) => (app.id === applicationId ? { ...app, status: "rejected" } : app))
      );
    } catch {
      toast.error("操作失敗");
    }
  };

  if (!collab) {
    return (
      <>
        <Topbar title="合作案詳情" />
        <div className="p-6 text-muted-foreground">載入中...</div>
      </>
    );
  }

  return (
    <>
      <Topbar title="合作案詳情" />
      <div className="flex-1 space-y-6 p-6">
        <PageHeader
          title={collab.title}
          description={`${COLLABORATION_TYPES[collab.collaborationType as keyof typeof COLLABORATION_TYPES]} - ${COLLABORATION_STATUS[collab.status as keyof typeof COLLABORATION_STATUS]}`}
        />

        <Card>
          <CardHeader>
            <CardTitle>KOL 申請列表 ({applications.length})</CardTitle>
          </CardHeader>
          <CardContent>
            {applications.length === 0 ? (
              <p className="text-muted-foreground text-center py-6">目前沒有申請</p>
            ) : (
              <div className="space-y-4">
                {applications.map((app) => (
                  <div
                    key={app.id}
                    className="flex items-start justify-between p-4 border rounded-lg"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{app.kolName || "未知"}</span>
                        <Badge variant="outline" className="text-xs">
                          信用: {app.kolCreditScore}
                        </Badge>
                        <Badge variant={
                          app.status === "approved" ? "default" :
                          app.status === "rejected" ? "destructive" :
                          "secondary"
                        }>
                          {APPLICATION_STATUS[app.status as keyof typeof APPLICATION_STATUS]}
                        </Badge>
                      </div>
                      {app.kolBio && (
                        <p className="text-sm text-muted-foreground">{app.kolBio}</p>
                      )}
                      {app.message && (
                        <p className="text-sm mt-1">
                          <span className="text-muted-foreground">自薦：</span>
                          {app.message}
                        </p>
                      )}
                    </div>
                    {app.status === "pending" && (
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          onClick={() => openApproveDialog(app.id)}
                        >
                          <Check className="h-4 w-4 mr-1" />
                          核准
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleReject(app.id)}
                        >
                          <X className="h-4 w-4 mr-1" />
                          拒絕
                        </Button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Dialog open={approveDialogOpen} onOpenChange={setApproveDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>核准合作申請</DialogTitle>
            <DialogDescription>
              請提供給 KOL 的專屬購買連結或折扣碼（至少填一項）
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="purchaseUrl">專屬購買連結</Label>
              <Input
                id="purchaseUrl"
                placeholder="https://your-store.com/special-link"
                value={purchaseUrl}
                onChange={(e) => setPurchaseUrl(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="discountCode">專屬折扣碼</Label>
              <Input
                id="discountCode"
                placeholder="例如：KOL2024"
                value={discountCode}
                onChange={(e) => setDiscountCode(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setApproveDialogOpen(false)}>
              取消
            </Button>
            <Button
              onClick={handleApprove}
              disabled={submitting || (!purchaseUrl && !discountCode)}
            >
              {submitting ? "處理中..." : "確認核准"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
