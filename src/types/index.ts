// 黑马记账 - 核心类型定义

/** 交易类型 */
export type TransactionType = 'income' | 'expense';

/** 支出/收入记录 */
export interface ExpenseRecord {
  id: string;            // UUID
  type: TransactionType; // 交易类型：income = 收入，expense = 支出
  amount: number;        // 金额，单位元，保留2位小数
  categoryL1: string;    // 一级分类名称
  categoryL2: string;    // 二级分类名称
  date: string;          // 消费日期 YYYY-MM-DD
  note: string;          // 备注，最长200字，可为空
  createdAt: string;     // ISO 时间戳
  updatedAt: string;     // ISO 时间戳
}

/** 分类节点 */
export interface Category {
  id: string;            // 唯一ID
  name: string;          // 分类名称
  parentId: string | null; // 父分类ID，一级分类为 null
  sortOrder: number;     // 排序序号
  icon: string;          // 图标标识（emoji）
  color: string;         // 显示色值 #RRGGBB
  isPreset?: boolean;    // true = 预置分类（不可编辑/删除），false/undefined = 用户自定义
}

/** 一级分类（包含子分类列表） */
export interface CategoryL1 extends Category {
  children: Category[];  // 二级小类
}

/** 新建记录的表单数据 */
export interface ExpenseFormData {
  type: TransactionType; // 交易类型
  amount: string;        // 金额字符串（方便输入框绑定）
  categoryL1: string;    // 一级分类名称
  categoryL2: string;    // 二级分类名称
  date: string;          // 日期
  note: string;          // 备注
}

/** 月度统计项 */
export interface MonthlyStats {
  categoryL1: string;    // 一级分类名称
  icon: string;          // 分类图标
  color: string;         // 分类颜色
  total: number;         // 该分类合计金额
  percentage: number;    // 占比百分比
  count: number;         // 笔数
}

/** 应用视图状态 */
export type AppView = 'bills' | 'stats';
