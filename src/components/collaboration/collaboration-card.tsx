import Link from "next/link";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { COLLABORATION_TYPES } from "@/lib/constants";
import { Calendar } from "lucide-react";

interface CollaborationCardProps {
  collaboration: {
    id: string;
    title: string;
    category: string;
    collaborationType: string;
    platform: string;
    commissionRate: number;
    fixedPayout: number | null;
    deliverables: string;
    endDate: string | Date;
    vendorName: string | null;
    vendorCompany: string | null;
  };
  href: string;
}

export function CollaborationCard({ collaboration, href }: CollaborationCardProps) {
  const platforms = (() => {
    try {
      return JSON.parse(collaboration.platform);
    } catch {
      return [];
    }
  })();

  const deliverables = (() => {
    try {
      return JSON.parse(collaboration.deliverables);
    } catch {
      return [];
    }
  })();

  const typeLabel =
    COLLABORATION_TYPES[collaboration.collaborationType as keyof typeof COLLABORATION_TYPES] ||
    collaboration.collaborationType;

  const payoutDisplay = () => {
    if (collaboration.collaborationType === "commission") {
      return `${(collaboration.commissionRate * 100).toFixed(0)}% 分潤${
        collaboration.fixedPayout ? ` + NT$${collaboration.fixedPayout}` : ""
      }`;
    }
    if (collaboration.collaborationType === "barter") {
      return `產品互惠${collaboration.fixedPayout ? ` + NT$${collaboration.fixedPayout}` : ""}`;
    }
    return collaboration.fixedPayout ? `NT$${collaboration.fixedPayout.toLocaleString()}` : "面議";
  };

  const endDate = new Date(collaboration.endDate);
  const companyInitial = (collaboration.vendorCompany || collaboration.vendorName || "?").charAt(0);

  return (
    <Card className="flex flex-col hover:shadow-md transition-shadow">
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2 mb-2">
          <Avatar className="h-7 w-7">
            <AvatarFallback className="text-xs bg-primary/10">
              {companyInitial}
            </AvatarFallback>
          </Avatar>
          <span className="text-sm font-medium">
            {collaboration.vendorCompany || collaboration.vendorName}
          </span>
          <Badge variant="secondary" className="ml-auto text-xs">
            {collaboration.category}
          </Badge>
        </div>
        <h3 className="font-semibold leading-tight">{collaboration.title}</h3>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col justify-between gap-3">
        <div className="space-y-2 text-sm text-muted-foreground">
          <div className="flex flex-wrap gap-1">
            {platforms.map((p: string) => (
              <Badge key={p} variant="outline" className="text-xs">
                {p}
              </Badge>
            ))}
          </div>
          {deliverables.length > 0 && (
            <p>{deliverables.join(" + ")}</p>
          )}
          <div className="flex items-center gap-1 text-xs">
            <Calendar className="h-3 w-3" />
            截止 {endDate.toLocaleDateString("zh-TW")}
          </div>
        </div>
        <div className="flex items-end justify-between pt-2 border-t">
          <div>
            <p className="text-xs text-muted-foreground uppercase">{typeLabel}</p>
            <p className="text-lg font-bold">{payoutDisplay()}</p>
          </div>
          <Link href={href}>
            <Button size="sm">查看詳情</Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
