// 分类数据测试
// 验证分类树的结构完整性 + isPreset 标记 + 合并函数

import { describe, it, expect } from 'vitest';
import { presetCategoryTree, mergeCategories, getCategoryL1ByName, getCategoryIcon, getAllL1Names, getL2Categories } from '../data/categories';
import type { CategoryL1 } from '../types';

describe('分类数据（categories）', () => {
  // === 分类树结构 ===
  describe('presetCategoryTree — 预置分类树', () => {
    it('应该包含 12 个一级分类', () => {
      expect(presetCategoryTree).toHaveLength(12);
    });

    it('每个一级分类都应该有子分类', () => {
      for (const l1 of presetCategoryTree) {
        expect(l1.children.length).toBeGreaterThan(0);
      }
    });

    it('所有分类 id 不能重复', () => {
      const allIds = new Set<string>();
      for (const l1 of presetCategoryTree) {
        allIds.add(l1.id);
        for (const l2 of l1.children) {
          if (allIds.has(l2.id)) {
            expect.fail(`重复的分类 id: ${l2.id}`);
          }
          allIds.add(l2.id);
        }
      }
      const totalChildren = presetCategoryTree.reduce((sum, c) => sum + c.children.length, 0);
      expect(allIds.size).toBe(12 + totalChildren);
    });

    it('每个二级分类的 parentId 应该指向正确的一级分类', () => {
      for (const l1 of presetCategoryTree) {
        for (const l2 of l1.children) {
          expect(l2.parentId).toBe(l1.id);
        }
      }
    });

    it('所有预置分类都应标记 isPreset: true', () => {
      for (const l1 of presetCategoryTree) {
        expect(l1.isPreset).toBe(true);
        for (const l2 of l1.children) {
          expect(l2.isPreset).toBe(true);
        }
      }
    });
  });

  // === 合并函数 ===
  describe('mergeCategories — 合并预置与自定义', () => {
    it('空自定义时，返回预置分类的副本', () => {
      const result = mergeCategories(presetCategoryTree, []);
      expect(result).toHaveLength(12);
    });

    it('自定义一级分类应该被追加到末尾', () => {
      const custom: CategoryL1[] = [{
        id: 'c_001', name: '我的分类', parentId: null, sortOrder: 1,
        icon: '📌', color: '#FF6B6B', isPreset: false,
        children: [
          { id: 'c_001-01', name: '子分类', parentId: 'c_001', sortOrder: 1, icon: '📌', color: '#FF6B6B', isPreset: false },
        ],
      }];
      const result = mergeCategories(presetCategoryTree, custom);
      expect(result).toHaveLength(13); // 12 预置 + 1 自定义
      expect(result[12].name).toBe('我的分类');
      expect(result[12].isPreset).toBe(false);
    });

    it('合并不修改原始数组', () => {
      const originalLength = presetCategoryTree.length;
      const custom: CategoryL1[] = [{
        id: 'c_001', name: '测试', parentId: null, sortOrder: 1,
        icon: '📌', color: '#000', isPreset: false, children: [],
      }];
      mergeCategories(presetCategoryTree, custom);
      // 原始数组不变
      expect(presetCategoryTree).toHaveLength(originalLength);
    });
  });

  // === 查询函数 ===
  describe('getCategoryL1ByName — 按名称查找', () => {
    it('能找到"餐饮"分类', () => {
      const cat = getCategoryL1ByName('餐饮');
      expect(cat).toBeDefined();
      expect(cat!.id).toBe('01');
      expect(cat!.icon).toBe('🍜');
    });

    it('不存在的分类返回 undefined', () => {
      expect(getCategoryL1ByName('宇宙飞船')).toBeUndefined();
    });
  });

  describe('getCategoryIcon — 获取分类图标', () => {
    it('能找到二级分类的图标', () => {
      const icon = getCategoryIcon('餐饮', '外卖');
      expect(icon).toBe('🛵');
    });

    it('二级分类找不到时，返回一级分类的图标', () => {
      const icon = getCategoryIcon('餐饮', '不存在的二级');
      expect(icon).toBe('🍜');
    });

    it('一级分类找不到时，返回默认图标', () => {
      const icon = getCategoryIcon('不存在', '不存在');
      expect(icon).toBe('📌');
    });
  });

  describe('getAllL1Names — 获取所有一级分类名', () => {
    it('应该返回 12 个名称', () => {
      expect(getAllL1Names()).toHaveLength(12);
    });
  });

  describe('getL2Categories — 获取二级分类', () => {
    it('"餐饮"应该有 5 个二级分类', () => {
      const l2 = getL2Categories('餐饮');
      expect(l2).toHaveLength(5);
    });

    it('不存在的分类返回空数组', () => {
      expect(getL2Categories('不存在')).toEqual([]);
    });
  });
});
