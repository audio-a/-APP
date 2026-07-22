// 黑马记账 - 右侧统计面板组件

import React, { useMemo } from 'react';
import { Empty } from 'antd';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import type { ExpenseRecord, MonthlyStats } from '../types';
import { getCategoryL1ByName } from '../data/categories';

interface StatsPanelProps {
  expenses: ExpenseRecord[];
  currentMonth: string;
}

/** 格式化金额 */
function fmt(amount: number): string {
  return `¥${amount.toFixed(0)}`;
}

/** 计算月度统计数据 */
function calculateMonthlyStats(expenses: ExpenseRecord[]): MonthlyStats[] {
  if (expenses.length === 0) return [];

  const categoryTotals = new Map<string, { total: number; count: number }>();
  let grandTotal = 0;

  for (const exp of expenses) {
    const existing = categoryTotals.get(exp.categoryL1) ?? { total: 0, count: 0 };
    existing.total += exp.amount;
    existing.count += 1;
    categoryTotals.set(exp.categoryL1, existing);
    grandTotal += exp.amount;
  }

  const stats: MonthlyStats[] = [];
  for (const [l1Name, data] of categoryTotals) {
    const catInfo = getCategoryL1ByName(l1Name);
    stats.push({
      categoryL1: l1Name,
      icon: catInfo?.icon ?? '📌',
      color: catInfo?.color ?? '#999',
      total: Math.round(data.total * 100) / 100,
      percentage: grandTotal > 0 ? Math.round((data.total / grandTotal) * 1000) / 10 : 0,
      count: data.count,
    });
  }

  // 按金额从大到小排序
  stats.sort((a, b) => b.total - a.total);
  return stats;
}

/** 自定义 Tooltip */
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
  const stats = useMemo(() => calculateMonthlyStats(expenses), [expenses]);

  const monthTotal = useMemo(
    () => expenses.reduce((sum, e) => sum + e.amount, 0),
    [expenses],
  );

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
      {/* 月度总支出 */}
      <div style={{ textAlign: 'center', marginBottom: 20 }}>
        <div style={{ fontSize: 13, color: '#999', marginBottom: 4 }}>
          {year}年{month}月 总支出
        </div>
        <div style={{ fontSize: 32, fontWeight: 700, color: '#333', fontVariantNumeric: 'tabular-nums' }}>
          {fmt(monthTotal)}
        </div>
        <div style={{ fontSize: 12, color: '#999', marginTop: 2 }}>
          共 {expenses.length} 笔
        </div>
      </div>

      {/* 饼图 */}
      <div style={{ width: '100%', height: 260 }}>
        <ResponsiveContainer>
          <PieChart>
            <Pie
              data={stats}
              cx="50%"
              cy="50%"
              innerRadius={50}
              outerRadius={100}
              paddingAngle={2}
              dataKey="total"
              nameKey="categoryL1"
            >
              {stats.map((entry) => (
                <Cell key={entry.categoryL1} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        </ResponsiveContainer>
      </div>

      {/* 分类排行榜 */}
      <div style={{ marginTop: 16 }}>
        <div style={{ fontSize: 13, fontWeight: 600, color: '#666', marginBottom: 8 }}>
          分类排行
        </div>
        {stats.map((item, index) => (
          <div
            key={item.categoryL1}
            style={{
              display: 'flex',
              alignItems: 'center',
              padding: '8px 10px',
              marginBottom: 4,
              borderRadius: 6,
              backgroundColor: index === 0 ? '#fffbe6' : 'transparent',
            }}
          >
            {/* 排名 */}
            <span
              style={{
                width: 22,
                height: 22,
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 12,
                fontWeight: 700,
                backgroundColor: index < 3 ? item.color : '#f0f0f0',
                color: index < 3 ? '#fff' : '#999',
                marginRight: 10,
                flexShrink: 0,
              }}
            >
              {index + 1}
            </span>

            {/* 分类名和图标 */}
            <span style={{ flex: 1, fontSize: 14, color: '#333' }}>
              {item.icon} {item.categoryL1}
            </span>

            {/* 金额和占比 */}
            <div style={{ textAlign: 'right', flexShrink: 0 }}>
              <div style={{ fontSize: 14, fontWeight: 600, color: '#333', fontVariantNumeric: 'tabular-nums' }}>
                {fmt(item.total)}
              </div>
              <div style={{ fontSize: 11, color: '#999' }}>
                {item.percentage}% · {item.count}笔
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default StatsPanel;
