/** 门户演示数据：无后端时让门户页保持真实密度与交互。 */

export interface PortalTask {
  id: string;
  name: string;
  businessKey: string;
  createTime: string;
  priority: "normal" | "urgent";
  applicant: string;
  summary: string;
}

export interface PortalInstance {
  id: string;
  processName: string;
  businessKey: string;
  startTime: string;
  ended: boolean;
  suspended: boolean;
  /** 发起流程时填写的申请说明。 */
  note?: string;
}

/** 已办审批的结果记录：通过或驳回，含审批意见。 */
export interface PortalTaskResult extends PortalTask {
  approved: boolean;
  comment: string;
  handledAt: number;
}

export interface PortalApp {
  id: string;
  code: string;
  name: string;
  description: string;
  icon: string;
  assetCounts: { process: number; form: number; report: number };
}

export interface PortalNotice {
  id: string;
  title: string;
  content: string;
  publishAt: string;
  pinned: boolean;
}

export interface PortalProcess {
  key: string;
  name: string;
  favorite: boolean;
  myRunning: number;
}

export const DEMO_TASKS: PortalTask[] = [
  {
    id: "t-1",
    name: "采购申请 · 服务器扩容",
    businessKey: "PR-20261210-018",
    createTime: "10 分钟前",
    priority: "urgent",
    applicant: "王强",
    summary: "申请采购 4 台计算节点，用于报表服务扩容。",
  },
  {
    id: "t-2",
    name: "请假申请 · 年假 3 天",
    businessKey: "LV-20261210-006",
    createTime: "35 分钟前",
    priority: "normal",
    applicant: "李雷",
    summary: "12 月 15 日至 17 日年假，工作已交接给周杰。",
  },
  {
    id: "t-3",
    name: "合同审批 · 年度框架协议",
    businessKey: "CT-20261209-042",
    createTime: "2 小时前",
    priority: "urgent",
    applicant: "韩梅梅",
    summary: "与云服务商的年度框架协议，金额 48 万元。",
  },
  {
    id: "t-4",
    name: "费用报销 · 差旅",
    businessKey: "EX-20261209-117",
    createTime: "昨天 18:20",
    priority: "normal",
    applicant: "赵敏",
    summary: "上海客户现场支持差旅报销，合计 3,280 元。",
  },
  {
    id: "t-5",
    name: "权限申请 · 生产库只读",
    businessKey: "AC-20261209-031",
    createTime: "昨天 15:04",
    priority: "normal",
    applicant: "周杰",
    summary: "申请生产数据库只读权限，用于排查报表延迟。",
  },
];

export const DEMO_INSTANCES: PortalInstance[] = [
  {
    id: "i-1",
    processName: "采购申请",
    businessKey: "PR-20261209-014",
    startTime: "昨天 09:12",
    ended: false,
    suspended: false,
  },
  {
    id: "i-2",
    processName: "费用报销",
    businessKey: "EX-20261208-088",
    startTime: "12 月 8 日",
    ended: false,
    suspended: false,
  },
  {
    id: "i-3",
    processName: "用印申请",
    businessKey: "SE-20261206-021",
    startTime: "12 月 6 日",
    ended: true,
    suspended: false,
  },
  {
    id: "i-4",
    processName: "招聘需求",
    businessKey: "HR-20261205-009",
    startTime: "12 月 5 日",
    ended: false,
    suspended: true,
  },
  {
    id: "i-5",
    processName: "合同审批",
    businessKey: "CT-20261203-037",
    startTime: "12 月 3 日",
    ended: true,
    suspended: false,
  },
];

export const DEMO_APPS: PortalApp[] = [
  {
    id: "a-1",
    code: "procurement",
    name: "采购管理",
    description: "采购申请、比价与合同履约",
    icon: "shopping-cart",
    assetCounts: { process: 8, form: 12, report: 4 },
  },
  {
    id: "a-2",
    code: "hr",
    name: "人力资源",
    description: "入转调离、假勤与招聘",
    icon: "users-round",
    assetCounts: { process: 14, form: 22, report: 6 },
  },
  {
    id: "a-3",
    code: "finance",
    name: "财务共享",
    description: "报销、付款与预算控制",
    icon: "wallet",
    assetCounts: { process: 11, form: 18, report: 9 },
  },
  {
    id: "a-4",
    code: "legal",
    name: "法务合同",
    description: "合同评审、用印与归档",
    icon: "scale",
    assetCounts: { process: 6, form: 9, report: 3 },
  },
  {
    id: "a-5",
    code: "it",
    name: "IT 服务",
    description: "工单、资产与权限申请",
    icon: "server",
    assetCounts: { process: 9, form: 15, report: 5 },
  },
  {
    id: "a-6",
    code: "admin",
    name: "行政办公",
    description: "用车、会议室与办公用品",
    icon: "building-2",
    assetCounts: { process: 5, form: 8, report: 2 },
  },
];

export const DEMO_NOTICES: PortalNotice[] = [
  {
    id: "n-1",
    title: "关于 12 月系统维护窗口的通知",
    content: "12 月 14 日 22:00–24:00 进行数据库升级，期间审批与报表服务可能短暂不可用。",
    publishAt: "今天 09:30",
    pinned: true,
  },
  {
    id: "n-2",
    title: "新版移动端审批体验上线",
    content: "移动端支持批量审批与语音意见，欢迎体验并反馈。",
    publishAt: "昨天 16:00",
    pinned: false,
  },
  {
    id: "n-3",
    title: "年度费用报销截止提醒",
    content: "2026 年度费用请在 12 月 25 日前完成提交，逾期将转入下一年度预算。",
    publishAt: "12 月 8 日",
    pinned: false,
  },
];

export const DEMO_PROCESSES: PortalProcess[] = [
  { key: "purchase", name: "采购申请", favorite: true, myRunning: 2 },
  { key: "expense", name: "费用报销", favorite: true, myRunning: 1 },
  { key: "leave", name: "请假申请", favorite: false, myRunning: 0 },
  { key: "contract", name: "合同审批", favorite: false, myRunning: 1 },
  { key: "seal", name: "用印申请", favorite: false, myRunning: 0 },
  { key: "permission", name: "权限申请", favorite: false, myRunning: 0 },
];
