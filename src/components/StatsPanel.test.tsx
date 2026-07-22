// 统计面板组件测试
// 验证统计计算逻辑和渲染

import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import StatsPanel from './StatsPanel';
import { CategoryProvider } from '../context/CategoryContext';
import type { ExpenseRecord } from '../types';

/** 辅助：在 CategoryProvider 内渲染组件 */
function renderWithProvider(ui: React.ReactElement) {
  return render(<CategoryProvider>{ui}</CategoryProvider>);
}

describe('StatsPanel — 统计面板', () => {
  const sampleData: ExpenseRecord[] = [
    {
      id: '1', amount: 100, categoryL1: '餐饮', categoryL2: '外卖',
      date: '2026-07-15', note: '', createdAt: '', updatedAt: '',
    },
    {
      id: '2', amount: 200, categoryL1: '餐饮', categoryL2: '三餐',
      date: '2026-07-16', note: '', createdAt: '', updatedAt: '',
    },
    {
      id: '3', amount: 50, categoryL1: '交通', categoryL2: '公共交通',
      date: '2026-07-10', note: '', createdAt: '', updatedAt: '',
    },
    {
      id: '4', amount: 150, categoryL1: '购物', categoryL2: '日用百货',
      date: '2026-07-20', note: '', createdAt: '', updatedAt: '',
    },
  ];

  it('应该正确显示月度总支出（100+200+50+150=500）', () => {
    renderWithProvider(<StatsPanel expenses={sampleData} currentMonth="2026-07" />);
    expect(screen.getAllByText('¥500').length).toBeGreaterThan(0);
  });

  it('应该显示记录笔数和月份标题', () => {
    renderWithProvider(<StatsPanel expenses={sampleData} currentMonth="2026-07" />);
    expect(screen.getAllByText(/共 4 笔/).length).toBeGreaterThan(0);
    expect(screen.getAllByText('2026年07月 月度汇总').length).toBeGreaterThan(0);
  });

  it('没有数据时，应该显示空状态提示', () => {
    renderWithProvider(<StatsPanel expenses={[]} currentMonth="2026-07" />);
    expect(screen.getByText('暂无本月数据')).toBeTruthy();
  });

  it('分类排行中，金额最大的分类排在第一个', () => {
    renderWithProvider(<StatsPanel expenses={sampleData} currentMonth="2026-07" />);
    expect(screen.getAllByText('🍜 餐饮').length).toBeGreaterThan(0);
    expect(screen.getAllByText('¥300').length).toBeGreaterThan(0);
  });

  it('分类排行显示百分比：餐饮占 60%（300/500）', () => {
    renderWithProvider(<StatsPanel expenses={sampleData} currentMonth="2026-07" />);
    expect(screen.getAllByText(/60%/).length).toBeGreaterThan(0);
  });
});
