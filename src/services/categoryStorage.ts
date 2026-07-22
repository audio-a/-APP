// 黑马记账 - 自定义分类存储服务
// 用户自定义分类（收入+支出）持久化到 localStorage

import type { CategoryL1, Category, TransactionType } from '../types';

const STORAGE_KEY_EXPENSE = 'heima_jizhang_custom_expense_categories';
const STORAGE_KEY_INCOME = 'heima_jizhang_custom_income_categories';

function getStorageKey(treeType: TransactionType): string {
  return treeType === 'expense' ? STORAGE_KEY_EXPENSE : STORAGE_KEY_INCOME;
}

/** 预设图标池 */
const ICON_POOL = ['🏷️', '🎯', '💼', '🎪', '🌿', '🍺', '🎸', '🚲', '📌', '🧩'];

/** 预设颜色池 */
const COLOR_POOL = ['#FF6B6B', '#4ECDC4', '#FFA07A', '#9B59B6', '#3498DB',
  '#E74C3C', '#2ECC71', '#1ABC9C', '#F39C12', '#E91E63', '#795548', '#95A5A6'];

/** 生成唯一自定义分类 ID */
export function generateCustomId(): string {
  const ts = Date.now().toString(36);
  const rnd = Math.random().toString(36).substring(2, 6);
  return `c_${ts}_${rnd}`;
}

/** 随机取图标 */
export function randomIcon(): string {
  return ICON_POOL[Math.floor(Math.random() * ICON_POOL.length)];
}

/** 随机取颜色 */
export function randomColor(): string {
  return COLOR_POOL[Math.floor(Math.random() * COLOR_POOL.length)];
}

/** 读取自定义分类 */
export function loadCustomCategories(treeType: TransactionType): CategoryL1[] {
  try {
    const raw = localStorage.getItem(getStorageKey(treeType));
    if (!raw) return [];
    const data = JSON.parse(raw);
    return data.map((l1: CategoryL1) => ({
      ...l1,
      isPreset: false,
      children: l1.children.map((c: Category) => ({ ...c, isPreset: false })),
    }));
  } catch {
    return [];
  }
}

/** 保存自定义分类 */
function saveCustomCategories(treeType: TransactionType, data: CategoryL1[]): boolean {
  try {
    localStorage.setItem(getStorageKey(treeType), JSON.stringify(data));
    return true;
  } catch (err) {
    console.error('保存自定义分类失败：', err);
    return false;
  }
}

/** 添加自定义一级分类 */
export function addCustomL1(treeType: TransactionType, name: string): CategoryL1 | null {
  const data = loadCustomCategories(treeType);
  if (data.some((l1) => l1.name === name)) return null;
  const newL1: CategoryL1 = {
    id: generateCustomId(),
    name,
    parentId: null,
    sortOrder: data.length + 1,
    icon: randomIcon(),
    color: randomColor(),
    isPreset: false,
    children: [],
  };
  data.push(newL1);
  saveCustomCategories(treeType, data);
  return newL1;
}

/** 添加自定义二级分类 */
export function addCustomL2(treeType: TransactionType, parentId: string, parentName: string, name: string): Category | null {
  const data = loadCustomCategories(treeType);
  let parentEntry = data.find((l1) => l1.id === parentId);
  if (!parentEntry) {
    // 父分类是预置一级，创建容器
    parentEntry = { id: parentId, name: parentName, parentId: null, sortOrder: 0, icon: '', color: '', isPreset: false, children: [] };
    data.push(parentEntry);
  }
  if (parentEntry.children.some((c) => c.name === name)) return null;
  const newL2: Category = {
    id: generateCustomId(),
    name,
    parentId,
    sortOrder: parentEntry.children.length + 1,
    icon: randomIcon(),
    color: randomColor(),
    isPreset: false,
  };
  parentEntry.children.push(newL2);
  saveCustomCategories(treeType, data);
  return newL2;
}

/** 更新自定义分类名称 */
export function updateCustomCategory(treeType: TransactionType, id: string, newName: string): boolean {
  const data = loadCustomCategories(treeType);
  for (const l1 of data) {
    if (l1.id === id) { l1.name = newName; saveCustomCategories(treeType, data); return true; }
    for (const l2 of l1.children) {
      if (l2.id === id) { l2.name = newName; saveCustomCategories(treeType, data); return true; }
    }
  }
  return false;
}

/** 删除自定义分类 */
export function deleteCustomCategory(treeType: TransactionType, id: string): boolean {
  const data = loadCustomCategories(treeType);
  const l1Index = data.findIndex((l1) => l1.id === id);
  if (l1Index !== -1) { data.splice(l1Index, 1); saveCustomCategories(treeType, data); return true; }
  for (const l1 of data) {
    const l2Index = l1.children.findIndex((c) => c.id === id);
    if (l2Index !== -1) { l1.children.splice(l2Index, 1); saveCustomCategories(treeType, data); return true; }
  }
  return false;
}
