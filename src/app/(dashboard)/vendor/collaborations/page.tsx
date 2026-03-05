"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Topbar } from "@/components/layout/topbar";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { COLLABORATION_STATUS, COLLABORATION_TYPES } from "@/lib/constants";
import { Plus } from "lucide-react";

interface Collaboration {
  id: string;
  title: string;
  category: string;
  collaborationType: string;
  status: string;
  createdAt: string;
}

export default function VendorCollaborationsPage() {
  const [collabs, setCollabs] = useState<Collaboration[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/collaborations")
      .then((res) => res.json())
      .then((data) => {
        setCollabs(data.collaborations || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  return (
    <>
      <Topbar title="合作案管理" />
      <div className="flex-1 space-y-6 p-6">
        <PageHeader
          title="合作案管理"
          description="管理您發布的合作案"
          action={
            <Link href="/vendor/collaborations/new">
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                發布合作案
              </Button>
            </Link>
          }
        />
        {loading ? (
          <div className="text-muted-foreground">載入中...</div>
        ) : collabs.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <p className="text-muted-foreground mb-4">尚未建立任何合作案</p>
              <Link href="/vendor/collaborations/new">
                <Button>
                  <Plus className="mr-2 h-4 w-4" />
                  發布第一個合作案
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {collabs.map((collab) => (
              <Link key={collab.id} href={`/vendor/collaborations/${collab.id}`}>
                <Card className="hover:shadow-md transition-shadow cursor-pointer">
                  <CardHeader className="flex flex-row items-center justify-between py-4">
                    <div className="space-y-1">
                      <CardTitle className="text-base">{collab.title}</CardTitle>
                      <div className="flex gap-2">
                        <Badge variant="secondary">{collab.category}</Badge>
                        <Badge variant="outline">
                          {COLLABORATION_TYPES[collab.collaborationType as keyof typeof COLLABORATION_TYPES]}
                        </Badge>
                      </div>
                    </div>
                    <Badge>
                      {COLLABORATION_STATUS[collab.status as keyof typeof COLLABORATION_STATUS]}
                    </Badge>
                  </CardHeader>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
