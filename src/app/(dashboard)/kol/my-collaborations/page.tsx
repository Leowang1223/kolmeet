"use client";

import { useEffect, useState } from "react";
import { Topbar } from "@/components/layout/topbar";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { APPLICATION_STATUS } from "@/lib/constants";
import { Copy, ExternalLink, Tag } from "lucide-react";
import { toast } from "sonner";

interface MyCollaboration {
  id: string;
  collaborationId: string;
  collaborationTitle: string;
  vendorCompany: string;
  status: string;
  trackingCode: string | null;
  trackingUrl: string | null;
  discountCode: string | null;
  clickCount: number;
  createdAt: string;
}

export default function KolMyCollaborationsPage() {
  const [collabs, setCollabs] = useState<MyCollaboration[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/kol/my-collaborations")
      .then((res) => res.json())
      .then((data) => {
        setCollabs(data.collaborations || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const copyLink = (code: string) => {
    const url = `${window.location.origin}/api/tracking/${code}`;
    navigator.clipboard.writeText(url);
    toast.success("連結已複製");
  };

  const copyText = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success("折扣碼已複製");
  };

  const statusGroups = {
    pending: collabs.filter((c) => c.status === "pending"),
    approved: collabs.filter((c) => c.status === "approved"),
    rejected: collabs.filter((c) => c.status === "rejected"),
  };

  return (
    <>
      <Topbar title="我的合作" />
      <div className="flex-1 space-y-6 p-6">
        <PageHeader title="我的合作" description="查看您申請的合作與追蹤連結" />

        {loading ? (
          <div className="text-muted-foreground">載入中...</div>
        ) : collabs.length === 0 ? (
          <Card>
            <CardContent className="text-center py-12 text-muted-foreground">
              您尚未申請任何合作
            </CardContent>
          </Card>
        ) : (
          <Tabs defaultValue="approved">
            <TabsList>
              <TabsTrigger value="approved">
                已通過 ({statusGroups.approved.length})
              </TabsTrigger>
              <TabsTrigger value="pending">
                待審核 ({statusGroups.pending.length})
              </TabsTrigger>
              <TabsTrigger value="rejected">
                已拒絕 ({statusGroups.rejected.length})
              </TabsTrigger>
            </TabsList>

            {Object.entries(statusGroups).map(([status, items]) => (
              <TabsContent key={status} value={status} className="space-y-3">
                {items.length === 0 ? (
                  <p className="text-muted-foreground text-center py-8">
                    沒有{APPLICATION_STATUS[status as keyof typeof APPLICATION_STATUS]}的合作
                  </p>
                ) : (
                  items.map((collab) => (
                    <Card key={collab.id}>
                      <CardHeader className="pb-3">
                        <div className="flex items-center justify-between">
                          <div>
                            <CardTitle className="text-base">
                              {collab.collaborationTitle}
                            </CardTitle>
                            <p className="text-sm text-muted-foreground">
                              {collab.vendorCompany}
                            </p>
                          </div>
                          <Badge
                            variant={
                              collab.status === "approved"
                                ? "default"
                                : collab.status === "rejected"
                                ? "destructive"
                                : "secondary"
                            }
                          >
                            {APPLICATION_STATUS[collab.status as keyof typeof APPLICATION_STATUS]}
                          </Badge>
                        </div>
                      </CardHeader>
                      {collab.status === "approved" && (collab.trackingCode || collab.discountCode) && (
                        <CardContent className="pt-0 space-y-3">
                          {collab.trackingCode && (
                            <div>
                              <p className="text-sm font-medium mb-1 flex items-center gap-1">
                                <ExternalLink className="h-3.5 w-3.5" />
                                專屬購買連結
                              </p>
                              <div className="flex items-center gap-2 p-3 bg-muted rounded-md">
                                <code className="text-sm flex-1 truncate">
                                  {window.location.origin}/api/tracking/{collab.trackingCode}
                                </code>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => copyLink(collab.trackingCode!)}
                                >
                                  <Copy className="h-4 w-4" />
                                </Button>
                              </div>
                              <p className="text-sm text-muted-foreground mt-1">
                                點擊數: {collab.clickCount}
                              </p>
                            </div>
                          )}
                          {collab.discountCode && (
                            <div>
                              <p className="text-sm font-medium mb-1 flex items-center gap-1">
                                <Tag className="h-3.5 w-3.5" />
                                專屬折扣碼
                              </p>
                              <div className="flex items-center gap-2 p-3 bg-muted rounded-md">
                                <code className="text-sm flex-1 font-mono font-bold tracking-wider">
                                  {collab.discountCode}
                                </code>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => copyText(collab.discountCode!)}
                                >
                                  <Copy className="h-4 w-4" />
                                </Button>
                              </div>
                            </div>
                          )}
                        </CardContent>
                      )}
                    </Card>
                  ))
                )}
              </TabsContent>
            ))}
          </Tabs>
        )}
      </div>
    </>
  );
}
