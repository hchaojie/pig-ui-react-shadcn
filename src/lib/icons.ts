import {
  Activity,
  BarChart3,
  Bell,
  BellRing,
  BookMarked,
  BookOpen,
  Briefcase,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  Cloud,
  Code2,
  Compass,
  CreditCard,
  Database,
  Download,
  Edit3,
  ExternalLink,
  Eye,
  FileCode2,
  FileSpreadsheet,
  Filter,
  Flag,
  Folder,
  FolderOpen,
  Globe,
  HelpCircle,
  Home,
  KeyRound,
  Layers,
  LayoutDashboard,
  LayoutGrid,
  Link2,
  List,
  ListTree,
  Mail,
  MapPin,
  Menu,
  MessageSquare,
  Monitor,
  NotebookText,
  Package,
  PenTool,
  Phone,
  PieChart,
  Plug,
  Printer,
  RefreshCw,
  ScrollText,
  Search,
  Server,
  Settings,
  Share2,
  Shield,
  ShieldCheck,
  ShoppingBag,
  SlidersHorizontal,
  Sparkles,
  Star,
  Table2,
  Tag,
  Terminal,
  Ticket,
  Timer,
  TrendingUp,
  Upload,
  User,
  UserCheck,
  UserCog,
  Users,
  Video,
  Wallet,
  Wrench,
  type LucideIcon,
} from 'lucide-react';

export type IconCategory = 'system' | 'rbac' | 'dev' | 'ele';

export interface IconOption {
  name: string;
  label: string;
  category: IconCategory;
  icon: LucideIcon;
  keywords?: string[];
}

/** 供 IconSelector 选择器使用的全量图标目录（保留 ele-* 兼容命名与语义化标签） */
export const ICON_CATALOG: readonly IconOption[] = [
  // 系统与通用
  { name: 'ele-HomeFilled', label: '首页', category: 'system', icon: Home, keywords: ['home', 'index', 'shouye'] },
  { name: 'ele-DataBoard', label: '工作台', category: 'system', icon: LayoutDashboard, keywords: ['dashboard', 'workbench'] },
  { name: 'ele-Setting', label: '系统设置', category: 'system', icon: Settings, keywords: ['setting', 'config', 'xitong'] },
  { name: 'ele-Operation', label: '参数配置', category: 'system', icon: SlidersHorizontal, keywords: ['param', 'slider', 'canshu'] },
  { name: 'ele-Collection', label: '数据字典', category: 'system', icon: BookMarked, keywords: ['dict', 'zidian', 'book'] },
  { name: 'ele-Document', label: '操作日志', category: 'system', icon: ScrollText, keywords: ['log', 'audit', 'rizhi'] },
  { name: 'ele-Bell', label: '通知公告', category: 'system', icon: Bell, keywords: ['bell', 'notice', 'gonggao'] },
  { name: 'ele-Message', label: '站内消息', category: 'system', icon: Mail, keywords: ['mail', 'message', 'xiaoxi'] },
  { name: 'ele-Folder', label: '文件管理', category: 'system', icon: FolderOpen, keywords: ['file', 'folder', 'oss', 'wenjian'] },
  { name: 'ele-Calendar', label: '日程排班', category: 'system', icon: Calendar, keywords: ['calendar', 'date'] },
  { name: 'ele-Compass', label: '国际化', category: 'system', icon: Globe, keywords: ['globe', 'i18n', 'lang'] },
  { name: 'ele-Star', label: '收藏夹', category: 'system', icon: Star, keywords: ['star', 'favorite'] },

  // 权限与组织
  { name: 'ele-User', label: '用户管理', category: 'rbac', icon: Users, keywords: ['user', 'yonghu', 'account'] },
  { name: 'ele-UserFilled', label: '角色管理', category: 'rbac', icon: UserCog, keywords: ['role', 'jiaose', 'permission'] },
  { name: 'ele-Menu', label: '菜单管理', category: 'rbac', icon: ListTree, keywords: ['menu', 'caidan', 'tree'] },
  { name: 'ele-OfficeBuilding', label: '部门管理', category: 'rbac', icon: Building2, keywords: ['dept', 'bumen', 'org'] },
  { name: 'ele-Briefcase', label: '岗位管理', category: 'rbac', icon: Briefcase, keywords: ['post', 'gangwei', 'job'] },
  { name: 'ele-Key', label: '令牌/客户端', category: 'rbac', icon: KeyRound, keywords: ['token', 'oauth', 'client', 'lingpai', 'zhongduan'] },
  { name: 'ele-Lock', label: '安全控制', category: 'rbac', icon: ShieldCheck, keywords: ['shield', 'security', 'lock', 'quanxian'] },
  { name: 'ele-Avatar', label: '个人中心', category: 'rbac', icon: UserCheck, keywords: ['profile', 'personal'] },
  { name: 'ele-Postcard', label: '租户管理', category: 'rbac', icon: CreditCard, keywords: ['tenant', 'zuhu'] },

  // 运维与开发
  { name: 'ele-Tools', label: '运维工具', category: 'dev', icon: Wrench, keywords: ['tools', 'ops', 'gongju'] },
  { name: 'ele-Timer', label: '定时任务', category: 'dev', icon: Timer, keywords: ['timer', 'job', 'quartz', 'renwu'] },
  { name: 'ele-Cpu', label: '代码生成', category: 'dev', icon: Code2, keywords: ['gen', 'code', 'daima'] },
  { name: 'ele-Coin', label: '数据源', category: 'dev', icon: Database, keywords: ['datasource', 'db', 'shujuyuan'] },
  { name: 'ele-Grid', label: '数据表', category: 'dev', icon: Table2, keywords: ['table', 'grid', 'biao'] },
  { name: 'ele-Monitor', label: '服务监控', category: 'dev', icon: Activity, keywords: ['monitor', 'health', 'jiankong'] },
  { name: 'ele-Platform', label: '节点集群', category: 'dev', icon: Server, keywords: ['server', 'cluster', 'node'] },
  { name: 'ele-Connection', label: '接口联调', category: 'dev', icon: Plug, keywords: ['api', 'webhook', 'plugin'] },
  { name: 'ele-Edit', label: '表单设计', category: 'dev', icon: PenTool, keywords: ['form', 'design', 'edit'] },
  { name: 'ele-Files', label: '代码模板', category: 'dev', icon: FileCode2, keywords: ['template', 'snippet'] },
  { name: 'ele-Link', label: '外链/内嵌', category: 'dev', icon: ExternalLink, keywords: ['link', 'iframe'] },
  { name: 'ele-Odometer', label: '终端控制台', category: 'dev', icon: Terminal, keywords: ['terminal', 'console'] },

  // 更多 Element Plus 兼容图标
  { name: 'ele-PieChart', label: '饼图统计', category: 'ele', icon: PieChart, keywords: ['chart', 'pie'] },
  { name: 'ele-Histogram', label: '柱状分析', category: 'ele', icon: BarChart3, keywords: ['bar', 'stats'] },
  { name: 'ele-TrendCharts', label: '趋势分析', category: 'ele', icon: TrendingUp, keywords: ['trend', 'line'] },
  { name: 'ele-ChatDotRound', label: '即时会话', category: 'ele', icon: MessageSquare, keywords: ['chat', 'comment'] },
  { name: 'ele-Notification', label: '消息推送', category: 'ele', icon: BellRing, keywords: ['push', 'alert'] },
  { name: 'ele-Notebook', label: '文档手册', category: 'ele', icon: NotebookText, keywords: ['doc', 'manual'] },
  { name: 'ele-Reading', label: '知识库', category: 'ele', icon: BookOpen, keywords: ['wiki', 'read'] },
  { name: 'ele-Clock', label: '历史记录', category: 'ele', icon: Clock, keywords: ['clock', 'history'] },
  { name: 'ele-Cloudy', label: '云端服务', category: 'ele', icon: Cloud, keywords: ['cloud', 'oss'] },
  { name: 'ele-Box', label: '应用包', category: 'ele', icon: Package, keywords: ['package', 'module'] },
  { name: 'ele-Tickets', label: '工单流程', category: 'ele', icon: Ticket, keywords: ['ticket', 'workflow'] },
  { name: 'ele-PriceTag', label: '标签分类', category: 'ele', icon: Tag, keywords: ['tag', 'label'] },
  { name: 'ele-ShoppingBag', label: '商城订单', category: 'ele', icon: ShoppingBag, keywords: ['order', 'shop'] },
  { name: 'ele-Wallet', label: '财务账单', category: 'ele', icon: Wallet, keywords: ['wallet', 'finance'] },
  { name: 'ele-Flag', label: '目标里程碑', category: 'ele', icon: Flag, keywords: ['flag', 'goal'] },
  { name: 'ele-Location', label: '地理定位', category: 'ele', icon: MapPin, keywords: ['map', 'location'] },
  { name: 'ele-Phone', label: '通讯录', category: 'ele', icon: Phone, keywords: ['phone', 'contact'] },
  { name: 'ele-VideoCamera', label: '媒体视频', category: 'ele', icon: Video, keywords: ['video', 'media'] },
  { name: 'ele-Printer', label: '打印中心', category: 'ele', icon: Printer, keywords: ['print'] },
  { name: 'ele-Share', label: '分享协作', category: 'ele', icon: Share2, keywords: ['share'] },
  { name: 'ele-List', label: '列表视图', category: 'ele', icon: List, keywords: ['list'] },
  { name: 'ele-Filter', label: '筛选规则', category: 'ele', icon: Filter, keywords: ['filter'] },
  { name: 'ele-Search', label: '全局检索', category: 'ele', icon: Search, keywords: ['search'] },
  { name: 'ele-Upload', label: '上传导入', category: 'ele', icon: Upload, keywords: ['upload', 'import'] },
  { name: 'ele-Download', label: '导出下载', category: 'ele', icon: Download, keywords: ['download', 'export'] },
  { name: 'ele-View', label: '预览查看', category: 'ele', icon: Eye, keywords: ['view', 'preview'] },
  { name: 'ele-Help', label: '帮助中心', category: 'ele', icon: HelpCircle, keywords: ['help', 'faq'] },
  { name: 'ele-MagicStick', label: '智能助手', category: 'ele', icon: Sparkles, keywords: ['ai', 'sparkle'] },
];

/** 直接映射表：支持 ele-*、lucide-* 与原版 pig-ui 常见 iconfont 名称 */
const DIRECT_ICON_MAP: Record<string, LucideIcon> = {
  // 从 ICON_CATALOG 同步注册
  ...Object.fromEntries(ICON_CATALOG.map((item) => [item.name, item.icon])),

  // 额外别名
  'ele-House': Home,
  'ele-Home': Home,
  'ele-Users': Users,
  'ele-Management': ShieldCheck,
  'ele-SetUp': SlidersHorizontal,
  'ele-Monitor': Monitor,
  'ele-DataAnalysis': BarChart3,
  'ele-DataLine': TrendingUp,
  'ele-DocumentCopy': FileSpreadsheet,
  'ele-CircleCheck': CheckCircle2,
  'ele-Refresh': RefreshCw,
  'ele-Guide': Compass,
  'ele-EditPen': Edit3,
  'ele-Paperclip': Link2,
  'ele-Files': Folder,
  'ele-Menu': ListTree,
  'ele-Shield': Shield,
  'ele-Layers': Layers,
  'ele-Grid': Table2,
  'ele-Cpu': Code2,
  'ele-User': Users,
  'ele-UserFilled': UserCog,
  'ele-SingleUser': User,
  'ele-AppMenu': Menu,
  'ele-LayoutGrid': LayoutGrid,

  // 原版 pig-ui 后端数据库常见的 iconfont / 拼音图标名映射
  'icon-shouye': Home,
  'icon-home': Home,
  'icon-quanxianguanli': ShieldCheck,
  'icon-xitongguanli': Settings,
  'icon-yonghuguanli': Users,
  'icon-caidanguanli': ListTree,
  'icon-jiaoseguanli': UserCog,
  'icon-bumenguanli': Building2,
  'icon-gangweiguanli': Briefcase,
  'icon-zidianguanli': BookMarked,
  'icon-rizhiguanli': ScrollText,
  'icon-canshuguanli': SlidersHorizontal,
  'icon-lingpaiguanli': KeyRound,
  'icon-zhongduanguanli': KeyRound,
  'icon-kehuduan': KeyRound,
  'icon-wenjianguanli': FolderOpen,
  'icon-gonggao': Bell,
  'icon-xiaoxiguanli': Mail,
  'icon-renwuguanli': Timer,
  'icon-dingshirenwu': Timer,
  'icon-daimashengcheng': Code2,
  'icon-shujuyuan': Database,
  'icon-biaoguanli': Table2,
  'icon-fuwujiankong': Activity,
  'icon-yunwei': Wrench,
  'icon-gongju': Wrench,
  'icon-zuhu': CreditCard,
  'icon-guojihua': Globe,
};

/** 依据路由路径或标题智能推导合适的默认菜单图标名（用于后端未配置图标或未识别旧 iconfont 时） */
export function getDefaultMenuIcon(routePath?: string, title?: string): string {
  const hint = `${routePath ?? ''} ${title ?? ''}`.toLowerCase();

  if (hint.includes('/home') || hint.includes('首页')) return 'ele-HomeFilled';
  if (hint.includes('personal') || hint.includes('个人')) return 'ele-Avatar';
  if (hint.includes('user') || hint.includes('用户')) return 'ele-User';
  if (hint.includes('menu') || hint.includes('菜单')) return 'ele-Menu';
  if (hint.includes('role') || hint.includes('角色')) return 'ele-UserFilled';
  if (hint.includes('dept') || hint.includes('部门')) return 'ele-OfficeBuilding';
  if (hint.includes('post') || hint.includes('岗位')) return 'ele-Briefcase';
  if (hint.includes('dict') || hint.includes('字典')) return 'ele-Collection';
  if (hint.includes('param') || hint.includes('参数')) return 'ele-Operation';
  if (hint.includes('log') || hint.includes('日志') || hint.includes('audit')) return 'ele-Document';
  if (hint.includes('token') || hint.includes('client') || hint.includes('oauth') || hint.includes('令牌') || hint.includes('终端')) return 'ele-Key';
  if (hint.includes('file') || hint.includes('oss') || hint.includes('文件')) return 'ele-Folder';
  if (hint.includes('i18n') || hint.includes('语言') || hint.includes('国际')) return 'ele-Compass';
  if (hint.includes('job') || hint.includes('quartz') || hint.includes('任务')) return 'ele-Timer';
  if (hint.includes('message') || hint.includes('notice') || hint.includes('消息') || hint.includes('公告')) return 'ele-Message';
  if (hint.includes('monitor') || hint.includes('监控') || hint.includes('sentinel') || hint.includes('nacos')) return 'ele-Monitor';
  if (hint.includes('datasource') || hint.includes('dsconf') || hint.includes('数据源')) return 'ele-Coin';
  if (hint.includes('table') || hint.includes('表')) return 'ele-Grid';
  if (hint.includes('/gen') || hint.includes('代码') || hint.includes('生成') || hint.includes('开发')) return 'ele-Cpu';
  if (hint.includes('车间') || hint.includes('工厂') || hint.includes('建模') || hint.includes('factory') || hint.includes('workshop')) return 'ele-Layers';
  if (hint.includes('生产') || hint.includes('制造') || hint.includes('执行') || hint.includes('mes')) return 'ele-Monitor';
  if (hint.includes('质量') || hint.includes('质检') || hint.includes('检验') || hint.includes('quality')) return 'ele-CircleCheck';
  if (hint.includes('物料') || hint.includes('库存') || hint.includes('仓储') || hint.includes('material') || hint.includes('wms')) return 'ele-Box';
  if (hint.includes('设备') || hint.includes('维护') || hint.includes('保养') || hint.includes('equipment')) return 'ele-Platform';
  if (hint.includes('/tools') || hint.includes('daemon') || hint.includes('运维') || hint.includes('工具')) return 'ele-Tools';
  if (hint.includes('/admin') || hint.includes('权限') || hint.includes('系统')) return 'ele-Lock';
  if (hint.includes('http') || hint.includes('iframe')) return 'ele-Link';

  return 'ele-DataBoard';
}

export function isImageIconUrl(name?: string): boolean {
  if (!name) return false;
  return (
    name.startsWith('http://') ||
    name.startsWith('https://') ||
    name.startsWith('data:image') ||
    name.startsWith('/assets/')
  );
}

/** 统一解析图标名称为 Lucide 组件（兼容 ele-* / iconfont / 空值按路由兜底） */
export function resolveIconComponent(name?: string, routePath?: string, title?: string): LucideIcon {
  const cleaned = name?.trim();
  if (cleaned && cleaned !== '#') {
    if (DIRECT_ICON_MAP[cleaned]) {
      return DIRECT_ICON_MAP[cleaned];
    }

    // 处理形如 "iconfont icon-yonghuguanli" 的多类名格式
    const tokens = cleaned.split(/\s+/);
    for (const token of tokens) {
      if (DIRECT_ICON_MAP[token]) {
        return DIRECT_ICON_MAP[token];
      }
      // 尝试去前缀按关键词匹配
      const stripped = token.replace(/^(ele-|iconfont|icon-|fa-|local-)/i, '').toLowerCase();
      if (stripped) {
        const matched = ICON_CATALOG.find(
          (item) =>
            item.name.toLowerCase().endsWith(stripped) ||
            item.keywords?.some((kw) => stripped.includes(kw))
        );
        if (matched) return matched.icon;
      }
    }
  }

  // 根据路由路径/标题推导最贴切的默认图标
  const fallbackName = getDefaultMenuIcon(routePath, title);
  return DIRECT_ICON_MAP[fallbackName] ?? LayoutGrid;
}
