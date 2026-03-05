import { Topbar } from "@/components/layout/topbar";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/dashboard/stat-card";
import { Store, Briefcase, DollarSign, MousePointerClick } from "lucide-react";

export default function KolDashboard() {
  return (
    <>
      <Topbar title="KOL 總覽" />
      <div className="flex-1 space-y-6 p-6">
        <PageHeader title="總覽" description="查看您的合作狀態與收益" />
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <StatCard title="進行中合作" value={0} icon={Briefcase} description="個合作案" />
          <StatCard title="待審核申請" value={0} icon={Store} description="筆申請" />
          <StatCard title="本月點擊數" value={0} icon={MousePointerClick} description="次點擊" />
          <StatCard title="累計收益" value="NT$0" icon={DollarSign} description="全部" />
        </div>
      </div>
    </>
  );
}
