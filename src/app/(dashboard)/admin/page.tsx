import { Topbar } from "@/components/layout/topbar";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/dashboard/stat-card";
import { Users, Handshake, ClipboardCheck, Wallet } from "lucide-react";

export default function AdminDashboard() {
  return (
    <>
      <Topbar title="平台管理" />
      <div className="flex-1 space-y-6 p-6">
        <PageHeader title="平台總覽" description="管理平台上的所有活動" />
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <StatCard title="註冊用戶" value={0} icon={Users} description="總人數" />
          <StatCard title="進行中合作" value={0} icon={Handshake} description="個合作案" />
          <StatCard title="待審核對帳" value={0} icon={ClipboardCheck} description="筆報告" />
          <StatCard title="待結算金額" value="NT$0" icon={Wallet} description="總金額" />
        </div>
      </div>
    </>
  );
}
