import {
  LayoutDashboard,
  Package,
  Handshake,
  FileText,
  Wallet,
  Settings,
  Store,
  Briefcase,
  DollarSign,
  ClipboardCheck,
  Users,
} from "lucide-react";

export const NAV_CONFIG = {
  vendor: [
    { label: "總覽", href: "/vendor", icon: LayoutDashboard },
    { label: "商品管理", href: "/vendor/products", icon: Package },
    { label: "合作案", href: "/vendor/collaborations", icon: Handshake },
    { label: "銷售報告", href: "/vendor/sales-reports", icon: FileText },
    { label: "結算紀錄", href: "/vendor/settlements", icon: Wallet },
    { label: "設定", href: "/vendor/settings", icon: Settings },
  ],
  kol: [
    { label: "總覽", href: "/kol", icon: LayoutDashboard },
    { label: "合作市集", href: "/kol/marketplace", icon: Store },
    { label: "我的合作", href: "/kol/my-collaborations", icon: Briefcase },
    { label: "收益", href: "/kol/earnings", icon: DollarSign },
    { label: "設定", href: "/kol/settings", icon: Settings },
  ],
  admin: [
    { label: "總覽", href: "/admin", icon: LayoutDashboard },
    { label: "合作案管理", href: "/admin/collaborations", icon: Handshake },
    { label: "對帳審核", href: "/admin/reconciliation", icon: ClipboardCheck },
    { label: "結算管理", href: "/admin/settlements", icon: Wallet },
    { label: "用戶管理", href: "/admin/users", icon: Users },
    { label: "設定", href: "/admin/settings", icon: Settings },
  ],
} as const;

export const CATEGORIES = [
  "美妝保養",
  "3C科技",
  "美食餐飲",
  "生活風格",
  "時尚穿搭",
  "運動健身",
  "親子育兒",
  "寵物",
  "旅遊",
  "其他",
] as const;

export const PLATFORMS = [
  "Instagram",
  "YouTube",
  "TikTok",
  "Facebook",
  "部落格",
] as const;

export const COLLABORATION_TYPES = {
  fixedFee: "固定報酬",
  commission: "抽成分潤",
  barter: "產品互惠",
} as const;

export const COLLABORATION_STATUS = {
  draft: "草稿",
  published: "已發布",
  active: "進行中",
  paused: "暫停",
  completed: "已完成",
  cancelled: "已取消",
} as const;

export const APPLICATION_STATUS = {
  pending: "待審核",
  approved: "已通過",
  rejected: "已拒絕",
  withdrawn: "已撤回",
} as const;

export const PLATFORM_FEE_RATE = 0.2; // 20% platform fee
