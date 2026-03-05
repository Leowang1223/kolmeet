"use client";

import { useEffect, useState } from "react";
import { Topbar } from "@/components/layout/topbar";
import { PageHeader } from "@/components/shared/page-header";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { COLLABORATION_STATUS, COLLABORATION_TYPES } from "@/lib/constants";

interface Collaboration {
  id: string;
  title: string;
  category: string;
  collaborationType: string;
  status: string;
  vendorCompany: string | null;
  createdAt: string;
}

export default function AdminCollaborationsPage() {
  const [collabs, setCollabs] = useState<Collaboration[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/collaborations?limit=50")
      .then((res) => res.json())
      .then((data) => { setCollabs(data.collaborations || []); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  return (
    <>
      <Topbar title="合作案管理" />
      <div className="flex-1 space-y-6 p-6">
        <PageHeader title="合作案管理" description="管理平台上所有合作案" />
        {loading ? (
          <div className="text-muted-foreground">載入中...</div>
        ) : (
          <Card>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>標題</TableHead>
                  <TableHead>廠商</TableHead>
                  <TableHead>分類</TableHead>
                  <TableHead>類型</TableHead>
                  <TableHead>狀態</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {collabs.map((c) => (
                  <TableRow key={c.id}>
                    <TableCell className="font-medium">{c.title}</TableCell>
                    <TableCell>{c.vendorCompany}</TableCell>
                    <TableCell>{c.category}</TableCell>
                    <TableCell>
                      {COLLABORATION_TYPES[c.collaborationType as keyof typeof COLLABORATION_TYPES]}
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary">
                        {COLLABORATION_STATUS[c.status as keyof typeof COLLABORATION_STATUS]}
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
