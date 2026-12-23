import { create } from 'zustand';

export interface NoticeItem {
  id: string;
  title: string;
  category: 'notice' | 'news';
  content: string;
  createTime: string;
  read: boolean;
}

const INITIAL_NOTICES: NoticeItem[] = [
  {
    id: 'n-1',
    title: 'Pig UI React (shadcn + Base UI) 架构迁移里程碑',
    category: 'notice',
    content: '基于 React 19 + @base-ui/react + Tailwind CSS v4 OKLCH 重构，完整保留 4 套布局、多页签缓存、动态路由与 Pig 后端协议。',
    createTime: '2026-12-23 09:00',
    read: false,
  },
  {
    id: 'n-2',
    title: '安全规范提醒：生产环境请开启 SM4 / AES 报文加密',
    category: 'notice',
    content: '在 .env 中配置 VITE_SM4_ENC_KEY 或 VITE_API_ENC_ENABLED=true 即可透明开启全站接口报文加解密。',
    createTime: '2026-12-22 16:30',
    read: false,
  },
  {
    id: 'n-3',
    title: '多套 OKLCH 预设主题与 View Transitions 动效已上线',
    category: 'news',
    content: '打开右上角设置抽屉或按 Ctrl+K，可一键在 Pig Slate / Vercel / Supabase / Claude 主题间丝滑切换。',
    createTime: '2026-12-21 11:20',
    read: true,
  },
];

interface MsgStore {
  notices: NoticeItem[];
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
}

export const useMsgStore = create<MsgStore>((set) => ({
  notices: INITIAL_NOTICES,
  markAsRead: (id) =>
    set((state) => ({
      notices: state.notices.map((n) => (n.id === id ? { ...n, read: true } : n)),
    })),
  markAllAsRead: () =>
    set((state) => ({
      notices: state.notices.map((n) => ({ ...n, read: true })),
    })),
}));
