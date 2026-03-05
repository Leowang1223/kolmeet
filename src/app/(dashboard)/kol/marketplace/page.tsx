"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Topbar } from "@/components/layout/topbar";
import { PageHeader } from "@/components/shared/page-header";
import { CollaborationCard } from "@/components/collaboration/collaboration-card";
import { CollaborationFilters } from "@/components/collaboration/collaboration-filters";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface Collaboration {
  id: string;
  title: string;
  category: string;
  collaborationType: string;
  platform: string;
  commissionRate: number;
  fixedPayout: number | null;
  deliverables: string;
  endDate: string;
  vendorName: string | null;
  vendorCompany: string | null;
}

interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

function MarketplaceContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [collaborations, setCollaborations] = useState<Collaboration[]>([]);
  const [pagination, setPagination] = useState<Pagination>({
    page: 1,
    limit: 9,
    total: 0,
    totalPages: 0,
  });
  const [loading, setLoading] = useState(true);

  const currentSort = searchParams.get("sort") || "newest";
  const currentPage = Number(searchParams.get("page") || "1");

  useEffect(() => {
    const params = new URLSearchParams(searchParams.toString());
    if (!params.has("page")) params.set("page", "1");
    if (!params.has("limit")) params.set("limit", "9");

    setLoading(true);
    fetch(`/api/collaborations?${params.toString()}`)
      .then((res) => res.json())
      .then((data) => {
        setCollaborations(data.collaborations || []);
        setPagination(data.pagination || { page: 1, limit: 9, total: 0, totalPages: 0 });
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [searchParams]);

  const handleSortChange = (value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("sort", value);
    params.delete("page");
    router.push(`?${params.toString()}`);
  };

  const handlePageChange = (page: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", String(page));
    router.push(`?${params.toString()}`);
  };

  return (
    <>
      <Topbar title="合作市集" />
      <div className="flex-1 space-y-6 p-6">
        <PageHeader
          title="合作市集"
          description={`探索 ${pagination.total} 個合作機會`}
        />

        <div className="flex items-center justify-end">
          <Select value={currentSort} onValueChange={handleSortChange}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="newest">最新上架</SelectItem>
              <SelectItem value="payout_high">報酬最高</SelectItem>
              <SelectItem value="ending_soon">即將截止</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex gap-6">
          <aside className="hidden lg:block w-56 shrink-0">
            <CollaborationFilters />
          </aside>

          <div className="flex-1">
            {loading ? (
              <div className="text-center py-12 text-muted-foreground">載入中...</div>
            ) : collaborations.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                目前沒有符合條件的合作案
              </div>
            ) : (
              <>
                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                  {collaborations.map((collab) => (
                    <CollaborationCard
                      key={collab.id}
                      collaboration={collab}
                      href={`/kol/marketplace/${collab.id}`}
                    />
                  ))}
                </div>

                {pagination.totalPages > 1 && (
                  <div className="flex items-center justify-center gap-2 mt-8">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={currentPage <= 1}
                      onClick={() => handlePageChange(currentPage - 1)}
                    >
                      上一頁
                    </Button>
                    {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map(
                      (page) => (
                        <Button
                          key={page}
                          variant={page === currentPage ? "default" : "outline"}
                          size="sm"
                          onClick={() => handlePageChange(page)}
                        >
                          {page}
                        </Button>
                      )
                    )}
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={currentPage >= pagination.totalPages}
                      onClick={() => handlePageChange(currentPage + 1)}
                    >
                      下一頁
                    </Button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

export default function MarketplacePage() {
  return (
    <Suspense fallback={<div className="p-6">載入中...</div>}>
      <MarketplaceContent />
    </Suspense>
  );
}
