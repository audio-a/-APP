// 黑马记账 - 本地存储服务
// 使用 localStorage 实现数据持久化，后续可迁移至 SQLite

import type { ExpenseRecord } from '../types';

const STORAGE_KEY = 'heima_jizhang_expenses';

/** 生成唯一 ID */
function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substring(2, 10);
}

/** 读取所有支出记录 */
export function getExpenses(): ExpenseRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as ExpenseRecord[];
  } catch {
    return [];
  }
}

/** 保存所有支出记录 */
function saveExpenses(expenses: ExpenseRecord[]): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
    return true;
  } catch (err) {
    console.error('保存数据失败，可能是存储空间已满：', err);
    return false;
  }
}

/** 添加一条支出记录 */
export function addExpense(record: Omit<ExpenseRecord, 'id' | 'createdAt' | 'updatedAt'>): ExpenseRecord {
  const expenses = getExpenses();
  const now = new Date().toISOString();
  const newRecord: ExpenseRecord = {
    ...record,
    id: generateId(),
    createdAt: now,
    updatedAt: now,
  };
  expenses.push(newRecord);
  if (!saveExpenses(expenses)) {
    throw new Error('保存失败：存储空间可能已满，请清理旧数据');
  }
  return newRecord;
}

/** 删除一条支出记录 */
export function deleteExpense(id: string): void {
  const expenses = getExpenses().filter((e) => e.id !== id);
  if (!saveExpenses(expenses)) {
    throw new Error('删除失败：存储空间可能已满');
  }
}

/** 更新一条支出记录 */
export function updateExpense(id: string, updates: Partial<Pick<ExpenseRecord, 'amount' | 'categoryL1' | 'categoryL2' | 'date' | 'note'>>): ExpenseRecord | null {
  const expenses = getExpenses();
  const index = expenses.findIndex((e) => e.id === id);
  if (index === -1) return null;
  expenses[index] = {
    ...expenses[index],
    ...updates,
    updatedAt: new Date().toISOString(),
  };
  if (!saveExpenses(expenses)) {
    throw new Error('保存失败：存储空间可能已满');
  }
  return expenses[index];
}

/** 获取指定月份的支出记录（月份格式 YYYY-MM） */
export function getExpensesByMonth(yearMonth: string): ExpenseRecord[] {
  return getExpenses().filter((e) => e.date.startsWith(yearMonth));
}

/** 获取当前月份的字符串格式 YYYY-MM */
export function getCurrentMonth(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}
