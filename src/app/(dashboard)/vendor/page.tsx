import { Topbar } from "@/components/layout/topbar";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/dashboard/stat-card";
import { Package, Handshake, FileText, Wallet } from "lucide-react";

export default function VendorDashboard() {
  return (
    <>
      <Topbar title="廠商總覽" />
      <div className="flex-1 space-y-6 p-6">
        <PageHeader title="總覽" description="歡迎回來，查看您的商品與合作狀態" />
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <StatCard title="上架商品" value={0} icon={Package} description="件商品" />
          <StatCard title="進行中合作" value={0} icon={Handshake} description="個合作案" />
          <StatCard title="待審核申請" value={0} icon={FileText} description="筆申請" />
          <StatCard title="待結算金額" value="NT$0" icon={Wallet} description="本月" />
        </div>
      </div>
    </>
  );
}
