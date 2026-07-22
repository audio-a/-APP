// 黑马记账 - 右侧统计面板组件

import React, { useMemo } from 'react';
import { Empty } from 'antd';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import type { ExpenseRecord, MonthlyStats, CategoryL1, TransactionType } from '../types';
import { useCategories } from '../context/CategoryContext';

interface StatsPanelProps {
  expenses: ExpenseRecord[];
  currentMonth: string;
}

function fmt(amount: number): string {
  return `¥${amount.toFixed(0)}`;
}

/** 计算某类型的月度统计数据 */
function calculateMonthlyStats(
  expenses: ExpenseRecord[],
  type: TransactionType,
  lookup: (name: string, type: TransactionType) => CategoryL1 | undefined,
): MonthlyStats[] {
  const filtered = expenses.filter((e) => (e.type ?? 'expense') === type);
  if (filtered.length === 0) return [];

  const categoryTotals = new Map<string, { total: number; count: number }>();
  let grandTotal = 0;

  for (const exp of filtered) {
    const existing = categoryTotals.get(exp.categoryL1) ?? { total: 0, count: 0 };
    existing.total += exp.amount;
    existing.count += 1;
    categoryTotals.set(exp.categoryL1, existing);
    grandTotal += exp.amount;
  }

  const stats: MonthlyStats[] = [];
  for (const [l1Name, data] of categoryTotals) {
    const catInfo = lookup(l1Name, type);
    stats.push({
      categoryL1: l1Name,
      icon: catInfo?.icon ?? '📌',
      color: catInfo?.color ?? '#999',
      total: Math.round(data.total * 100) / 100,
      percentage: grandTotal > 0 ? Math.round((data.total / grandTotal) * 1000) / 10 : 0,
      count: data.count,
    });
  }

  stats.sort((a, b) => b.total - a.total);
  return stats;
}

const CustomTooltip = ({ active, payload }: { active?: boolean; payload?: Array<{ payload: MonthlyStats }> }) => {
  if (active && payload && payload.length > 0) {
    const data = payload[0].payload;
    return (
      <div style={{ backgroundColor: '#fff', border: '1px solid #e8e8e8', borderRadius: 6, padding: '8px 12px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
        <div style={{ fontSize: 14, fontWeight: 600 }}>{data.icon} {data.categoryL1}</div>
        <div style={{ fontSize: 13, color: '#333' }}>{fmt(data.total)} · {data.percentage}%</div>
        <div style={{ fontSize: 12, color: '#999' }}>{data.count} 笔</div>
      </div>
    );
  }
  return null;
};

const StatsPanel: React.FC<StatsPanelProps> = ({ expenses, currentMonth }) => {
  const { getCategoryL1ByName } = useCategories();

  const expenseStats = useMemo(
    () => calculateMonthlyStats(expenses, 'expense', getCategoryL1ByName),
    [expenses, getCategoryL1ByName],
  );

  const incomeStats = useMemo(
    () => calculateMonthlyStats(expenses, 'income', getCategoryL1ByName),
    [expenses, getCategoryL1ByName],
  );

  const incomeTotal = useMemo(
    () => expenses.filter((e) => (e.type ?? 'expense') === 'income').reduce((s, e) => s + e.amount, 0),
    [expenses],
  );

  const expenseTotal = useMemo(
    () => expenses.filter((e) => (e.type ?? 'expense') === 'expense').reduce((s, e) => s + e.amount, 0),
    [expenses],
  );

  const balance = incomeTotal - expenseTotal;

  const [year, month] = currentMonth.split('-');

  if (expenses.length === 0) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
        <Empty description="暂无本月数据" />
      </div>
    );
  }

  return (
    <div style={{ height: '100%', overflowY: 'auto', padding: '16px' }}>
      {/* 月度汇总：收入 / 支出 / 结余 */}
      <div style={{ textAlign: 'center', marginBottom: 16 }}>
        <div style={{ fontSize: 13, color: '#999', marginBottom: 4 }}>
          {year}年{month}月 月度汇总
        </div>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 24 }}>
          <div>
            <div style={{ fontSize: 11, color: '#999' }}>收入</div>
            <div style={{ fontSize: 20, fontWeight: 700, color: '#52c41a' }}>{fmt(incomeTotal)}</div>
          </div>
          <div>
            <div style={{ fontSize: 11, color: '#999' }}>支出</div>
            <div style={{ fontSize: 20, fontWeight: 700, color: '#ff4d4f' }}>{fmt(expenseTotal)}</div>
          </div>
          <div>
            <div style={{ fontSize: 11, color: '#999' }}>结余</div>
            <div style={{
              fontSize: 20, fontWeight: 700,
              color: balance >= 0 ? '#1677ff' : '#ff4d4f',
            }}>
              {balance >= 0 ? '+' : ''}{fmt(balance)}
            </div>
          </div>
        </div>
        <div style={{ fontSize: 12, color: '#999', marginTop: 2 }}>
          共 {expenses.length} 笔
        </div>
      </div>

      {/* 支出分类饼图 */}
      {expenseStats.length > 0 && (
        <>
          <div style={{ fontSize: 13, fontWeight: 600, color: '#666', textAlign: 'center', marginBottom: 8 }}>
            📊 支出构成
          </div>
          <div style={{ width: '100%', height: 220 }}>
            <ResponsiveContainer>
              <PieChart>
                <Pie
                  data={expenseStats}
                  cx="50%" cy="50%"
                  innerRadius={45} outerRadius={90}
                  paddingAngle={2}
                  dataKey="total"
                  nameKey="categoryL1"
                >
                  {expenseStats.map((entry) => (
                    <Cell key={entry.categoryL1} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* 支出分类排行 */}
          <div style={{ marginTop: 12 }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: '#666', marginBottom: 8 }}>
              支出排行
            </div>
            {expenseStats.map((item, index) => (
              <div
                key={item.categoryL1}
                style={{
                  display: 'flex', alignItems: 'center',
                  padding: '6px 10px', marginBottom: 2, borderRadius: 6,
                  backgroundColor: index === 0 ? '#fffbe6' : 'transparent',
                }}
              >
                <span style={{
                  width: 20, height: 20, borderRadius: '50%',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 11, fontWeight: 700,
                  backgroundColor: index < 3 ? item.color : '#f0f0f0',
                  color: index < 3 ? '#fff' : '#999',
                  marginRight: 8, flexShrink: 0,
                }}>
                  {index + 1}
                </span>
                <span style={{ flex: 1, fontSize: 13, color: '#333' }}>
                  {item.icon} {item.categoryL1}
                </span>
                <div style={{ textAlign: 'right', flexShrink: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>{fmt(item.total)}</div>
                  <div style={{ fontSize: 10, color: '#999' }}>{item.percentage}% · {item.count}笔</div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* 收入分类饼图 */}
      {incomeStats.length > 0 && (
        <>
          <div style={{ fontSize: 13, fontWeight: 600, color: '#666', textAlign: 'center', marginTop: 16, marginBottom: 8 }}>
            📊 收入构成
          </div>
          <div style={{ width: '100%', height: 220 }}>
            <ResponsiveContainer>
              <PieChart>
                <Pie
                  data={incomeStats}
                  cx="50%" cy="50%"
                  innerRadius={45} outerRadius={90}
                  paddingAngle={2}
                  dataKey="total"
                  nameKey="categoryL1"
                >
                  {incomeStats.map((entry) => (
                    <Cell key={entry.categoryL1} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div style={{ marginTop: 12 }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: '#666', marginBottom: 8 }}>
              收入排行
            </div>
            {incomeStats.map((item, index) => (
              <div
                key={item.categoryL1}
                style={{
                  display: 'flex', alignItems: 'center',
                  padding: '6px 10px', marginBottom: 2, borderRadius: 6,
                  backgroundColor: index === 0 ? '#f6ffed' : 'transparent',
                }}
              >
                <span style={{
                  width: 20, height: 20, borderRadius: '50%',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 11, fontWeight: 700,
                  backgroundColor: index < 3 ? item.color : '#f0f0f0',
                  color: index < 3 ? '#fff' : '#999',
                  marginRight: 8, flexShrink: 0,
                }}>
                  {index + 1}
                </span>
                <span style={{ flex: 1, fontSize: 13, color: '#333' }}>
                  {item.icon} {item.categoryL1}
                </span>
                <div style={{ textAlign: 'right', flexShrink: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>{fmt(item.total)}</div>
                  <div style={{ fontSize: 10, color: '#999' }}>{item.percentage}% · {item.count}笔</div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default StatsPanel;
