// 黑马记账 - 分类 Context
// 同时管理收入分类和支出分类（预置 + 用户自定义）

import React, { createContext, useContext, useState, useMemo, useCallback } from 'react';
import { presetCategoryTree, presetIncomeCategoryTree, mergeCategories, getCategoryL1ByName as findL1, getCategoryIcon as findIcon, getL2Categories as findL2 } from '../data/categories';
import { loadCustomCategories, addCustomL1, addCustomL2, updateCustomCategory, deleteCustomCategory } from '../services/categoryStorage';
import { getExpenses } from '../services/storage';
import type { CategoryL1, Category, TransactionType } from '../types';

interface CategoryContextValue {
  /** 支出分类树（合并后） */
  expenseCategoryTree: CategoryL1[];
  /** 收入分类树（合并后） */
  incomeCategoryTree: CategoryL1[];
  /** 根据类型获取分类树 */
  getTreeByType: (type: TransactionType) => CategoryL1[];
  /** 刷新 */
  refresh: () => void;
  /** 按名称查一级 */
  getCategoryL1ByName: (name: string, type: TransactionType) => CategoryL1 | undefined;
  /** 查图标 */
  getCategoryIcon: (l1Name: string, l2Name: string, type: TransactionType) => string;
  /** 查二级列表 */
  getL2Categories: (l1Name: string, type: TransactionType) => Category[];
  /** 是否预置 */
  isPreset: (id: string, type: TransactionType) => boolean;
  /** 添加一级 */
  addL1: (type: TransactionType, name: string) => { success: boolean; error?: string };
  /** 添加二级 */
  addL2: (type: TransactionType, parentId: string, parentName: string, name: string) => { success: boolean; error?: string };
  /** 更新名称 */
  update: (type: TransactionType, id: string, newName: string) => boolean;
  /** 删除 */
  remove: (type: TransactionType, id: string) => { success: boolean; error?: string };
}

const CategoryContext = createContext<CategoryContextValue | null>(null);

export function CategoryProvider({ children }: { children: React.ReactNode }) {
  const [customExpense, setCustomExpense] = useState<CategoryL1[]>(() => loadCustomCategories('expense'));
  const [customIncome, setCustomIncome] = useState<CategoryL1[]>(() => loadCustomCategories('income'));

  const refresh = useCallback(() => {
    setCustomExpense(loadCustomCategories('expense'));
    setCustomIncome(loadCustomCategories('income'));
  }, []);

  const expenseCategoryTree = useMemo(
    () => mergeCategories(presetCategoryTree, customExpense),
    [customExpense],
  );

  const incomeCategoryTree = useMemo(
    () => mergeCategories(presetIncomeCategoryTree, customIncome),
    [customIncome],
  );

  const getTreeByType = useCallback(
    (type: TransactionType) => type === 'expense' ? expenseCategoryTree : incomeCategoryTree,
    [expenseCategoryTree, incomeCategoryTree],
  );

  const getCategoryL1ByName = useCallback(
    (name: string, type: TransactionType) => findL1(name, getTreeByType(type)),
    [getTreeByType],
  );

  const getCategoryIcon = useCallback(
    (l1Name: string, l2Name: string, type: TransactionType) => findIcon(l1Name, l2Name, getTreeByType(type)),
    [getTreeByType],
  );

  const getL2Categories = useCallback(
    (l1Name: string, type: TransactionType) => findL2(l1Name, getTreeByType(type)),
    [getTreeByType],
  );

  const isPreset = useCallback(
    (id: string, _type: TransactionType) => {
      // 先在支出树找
      let cat = expenseCategoryTree.find((l1) => l1.id === id) ?? expenseCategoryTree.flatMap((l1) => l1.children).find((c) => c.id === id);
      if (!cat) cat = incomeCategoryTree.find((l1) => l1.id === id) ?? incomeCategoryTree.flatMap((l1) => l1.children).find((c) => c.id === id);
      return cat?.isPreset === true;
    },
    [expenseCategoryTree, incomeCategoryTree],
  );

  const getRecordCount = useCallback(
    (name: string, type: TransactionType): number => {
      const expenses = getExpenses();
      return expenses.filter((e) => {
        if (e.type !== type) return false;
        return e.categoryL1 === name || e.categoryL2 === name;
      }).length;
    },
    [],
  );

  const addL1 = useCallback(
    (type: TransactionType, name: string) => {
      const result = addCustomL1(type, name);
      if (!result) return { success: false, error: '分类名称已存在' };
      refresh();
      return { success: true };
    },
    [refresh],
  );

  const addL2 = useCallback(
    (type: TransactionType, parentId: string, parentName: string, name: string) => {
      const result = addCustomL2(type, parentId, parentName, name);
      if (!result) return { success: false, error: '分类名称已存在' };
      refresh();
      return { success: true };
    },
    [refresh],
  );

  const update = useCallback(
    (type: TransactionType, id: string, newName: string) => {
      const ok = updateCustomCategory(type, id, newName);
      if (ok) refresh();
      return ok;
    },
    [refresh],
  );

  const remove = useCallback(
    (type: TransactionType, id: string) => {
      const tree = getTreeByType(type);
      const cat = tree.find((l1) => l1.id === id) ?? tree.flatMap((l1) => l1.children).find((c) => c.id === id);
      if (!cat) return { success: false, error: '分类不存在' };
      if (cat.isPreset) return { success: false, error: '预置分类不可删除' };
      const count = getRecordCount(cat.name, type);
      if (count > 0) return { success: false, error: `该分类下有 ${count} 条记录，请先修改相关记录后再删除` };
      const ok = deleteCustomCategory(type, id);
      if (ok) refresh();
      return { success: ok, error: ok ? undefined : '删除失败' };
    },
    [getTreeByType, getRecordCount, refresh],
  );

  const value: CategoryContextValue = {
    expenseCategoryTree,
    incomeCategoryTree,
    getTreeByType,
    refresh,
    getCategoryL1ByName,
    getCategoryIcon,
    getL2Categories,
    isPreset,
    addL1,
    addL2,
    update,
    remove,
  };

  return <CategoryContext.Provider value={value}>{children}</CategoryContext.Provider>;
}

export function useCategories(): CategoryContextValue {
  const ctx = useContext(CategoryContext);
  if (!ctx) throw new Error('useCategories 必须在 CategoryProvider 内部使用');
  return ctx;
}
