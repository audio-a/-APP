// 自定义分类存储测试

import { describe, it, expect, beforeEach } from 'vitest';
import { loadCustomCategories, addCustomL1, addCustomL2, updateCustomCategory, deleteCustomCategory } from './categoryStorage';

beforeEach(() => {
  localStorage.clear();
});

describe('自定义分类存储（categoryStorage）', () => {
  describe('loadCustomCategories — 读取', () => {
    it('初始为空', () => {
      expect(loadCustomCategories('expense')).toEqual([]);
      expect(loadCustomCategories('income')).toEqual([]);
    });

    it('支出和收入分类互不干扰', () => {
      addCustomL1('expense', '我的支出');
      addCustomL1('income', '我的收入');
      expect(loadCustomCategories('expense')).toHaveLength(1);
      expect(loadCustomCategories('income')).toHaveLength(1);
      expect(loadCustomCategories('expense')[0].name).toBe('我的支出');
      expect(loadCustomCategories('income')[0].name).toBe('我的收入');
    });
  });

  describe('addCustomL1 — 添加一级', () => {
    it('添加成功', () => {
      const result = addCustomL1('expense', '宠物');
      expect(result).not.toBeNull();
      expect(result!.name).toBe('宠物');
      expect(result!.isPreset).toBe(false);
      expect(loadCustomCategories('expense')).toHaveLength(1);
    });

    it('重名返回 null', () => {
      addCustomL1('expense', '宠物');
      expect(addCustomL1('expense', '宠物')).toBeNull();
    });
  });

  describe('addCustomL2 — 添加二级', () => {
    it('挂在预置一级下', () => {
      const result = addCustomL2('expense', '01', '餐饮', '轻食');
      expect(result).not.toBeNull();
      expect(result!.name).toBe('轻食');
      expect(result!.parentId).toBe('01');
    });

    it('重名返回 null', () => {
      addCustomL2('expense', '01', '餐饮', '轻食');
      expect(addCustomL2('expense', '01', '餐饮', '轻食')).toBeNull();
    });
  });

  describe('updateCustomCategory — 更新', () => {
    it('更新一级名称', () => {
      const cat = addCustomL1('expense', '旧名称');
      expect(updateCustomCategory('expense', cat!.id, '新名称')).toBe(true);
      expect(loadCustomCategories('expense')[0].name).toBe('新名称');
    });

    it('更新二级名称', () => {
      const cat = addCustomL2('expense', '01', '餐饮', '旧名称');
      expect(updateCustomCategory('expense', cat!.id, '新名称')).toBe(true);
    });
  });

  describe('deleteCustomCategory — 删除', () => {
    it('删除一级分类', () => {
      const cat = addCustomL1('expense', '待删');
      expect(deleteCustomCategory('expense', cat!.id)).toBe(true);
      expect(loadCustomCategories('expense')).toHaveLength(0);
    });

    it('删除二级分类', () => {
      const cat = addCustomL2('expense', '01', '餐饮', '待删');
      expect(deleteCustomCategory('expense', cat!.id)).toBe(true);
    });

    it('不存在的 id 返回 false', () => {
      expect(deleteCustomCategory('expense', 'no-such-id')).toBe(false);
    });
  });
});
