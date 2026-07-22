// 存储服务测试
// 测试 localStorage 的增删改查功能（含收入/支出类型）

import { describe, it, expect, beforeEach } from 'vitest';
import { getExpenses, addExpense, deleteExpense, updateExpense, getExpensesByMonth, getCurrentMonth } from './storage';

beforeEach(() => {
  localStorage.clear();
});

describe('存储服务（storage）', () => {
  // === 添加记录 ===
  describe('addExpense — 添加记录', () => {
    it('添加支出记录后，type 应为 expense', () => {
      addExpense({
        type: 'expense', amount: 35.50,
        categoryL1: '餐饮', categoryL2: '外卖', date: '2026-07-22', note: '麻辣烫',
      });
      const all = getExpenses();
      expect(all).toHaveLength(1);
      expect(all[0].type).toBe('expense');
      expect(all[0].amount).toBe(35.50);
    });

    it('添加收入记录后，type 应为 income', () => {
      addExpense({
        type: 'income', amount: 5000,
        categoryL1: '薪资', categoryL2: '工资', date: '2026-07-22', note: '7月工资',
      });
      const all = getExpenses();
      expect(all).toHaveLength(1);
      expect(all[0].type).toBe('income');
      expect(all[0].amount).toBe(5000);
    });

    it('每条记录应该有唯一的 id', () => {
      const r1 = addExpense({ type: 'expense', amount: 10, categoryL1: '餐饮', categoryL2: '三餐', date: '2026-07-22', note: '' });
      const r2 = addExpense({ type: 'income', amount: 20, categoryL1: '薪资', categoryL2: '工资', date: '2026-07-22', note: '' });
      expect(r1.id).toBeTruthy();
      expect(r1.id).not.toBe(r2.id);
    });

    it('备注可以为空', () => {
      addExpense({ type: 'expense', amount: 10, categoryL1: '餐饮', categoryL2: '三餐', date: '2026-07-22', note: '' });
      expect(getExpenses()[0].note).toBe('');
    });
  });

  // === 删除记录 ===
  describe('deleteExpense — 删除记录', () => {
    it('删除后，该记录应该消失', () => {
      const record = addExpense({ type: 'expense', amount: 50, categoryL1: '购物', categoryL2: '日用百货', date: '2026-07-21', note: '' });
      expect(getExpenses()).toHaveLength(1);
      deleteExpense(record.id);
      expect(getExpenses()).toHaveLength(0);
    });

    it('删除不存在的 id 不会报错', () => {
      expect(() => deleteExpense('not-exist-id')).not.toThrow();
    });
  });

  // === 更新记录 ===
  describe('updateExpense — 更新记录', () => {
    it('更新金额应该生效', () => {
      const record = addExpense({ type: 'expense', amount: 100, categoryL1: '购物', categoryL2: '数码电子', date: '2026-07-20', note: '' });
      const updated = updateExpense(record.id, { amount: 200, note: '买了个键盘' });
      expect(updated).not.toBeNull();
      expect(updated!.amount).toBe(200);
      expect(new Date(updated!.updatedAt).getTime()).toBeGreaterThanOrEqual(new Date(record.updatedAt).getTime());
    });

    it('更新不存在的 id 返回 null', () => {
      expect(updateExpense('not-exist', { amount: 100 })).toBeNull();
    });
  });

  // === 按月查询 ===
  describe('getExpensesByMonth — 按月筛选', () => {
    it('只返回指定月份的记录', () => {
      addExpense({ type: 'expense', amount: 10, categoryL1: '餐饮', categoryL2: '三餐', date: '2026-07-01', note: '' });
      addExpense({ type: 'income', amount: 20, categoryL1: '薪资', categoryL2: '工资', date: '2026-07-15', note: '' });
      addExpense({ type: 'expense', amount: 30, categoryL1: '购物', categoryL2: '日用百货', date: '2026-06-01', note: '' });
      expect(getExpensesByMonth('2026-07')).toHaveLength(2);
      expect(getExpensesByMonth('2026-06')).toHaveLength(1);
    });
  });

  // === 当前月份 ===
  describe('getCurrentMonth — 当前月份', () => {
    it('应该返回 YYYY-MM 格式', () => {
      expect(getCurrentMonth()).toMatch(/^\d{4}-\d{2}$/);
    });

    it('应该等于当前实际月份', () => {
      const now = new Date();
      const expected = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
      expect(getCurrentMonth()).toBe(expected);
    });
  });
});
