// 黑马记账 - 账单列表组件

import React, { useMemo } from 'react';
import { Empty, Tag, Popconfirm, Button, Space } from 'antd';
import { DeleteOutlined, EditOutlined } from '@ant-design/icons';
import type { ExpenseRecord } from '../types';
import { getCategoryIcon } from '../data/categories';

interface BillListProps {
  expenses: ExpenseRecord[];
  onDelete: (id: string) => void;
  onEdit: (record: ExpenseRecord) => void;
}

/** 格式化金额显示 */
function formatAmount(amount: number): string {
  return `¥ ${amount.toFixed(2)}`;
}

/** 获取周几的中文名 */
const weekDayNames = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];

/** 按日期分组并格式化 */
function groupByDate(expenses: ExpenseRecord[]): Map<string, ExpenseRecord[]> {
  const groups = new Map<string, ExpenseRecord[]>();
  // 按日期倒序
  const sorted = [...expenses].sort((a, b) => b.date.localeCompare(a.date));
  for (const exp of sorted) {
    const existing = groups.get(exp.date) ?? [];
    existing.push(exp);
    groups.set(exp.date, existing);
  }
  return groups;
}

/** 格式化日期标题 */
function formatDateHeader(dateStr: string): string {
  const d = new Date(dateStr + 'T00:00:00');
  const month = d.getMonth() + 1;
  const day = d.getDate();
  const weekDay = weekDayNames[d.getDay()];
  return `${month}月${day}日 ${weekDay}`;
}

const BillList: React.FC<BillListProps> = ({ expenses, onDelete, onEdit }) => {
  const grouped = useMemo(() => groupByDate(expenses), [expenses]);

  if (expenses.length === 0) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
        <Empty description="暂无账单记录，点击左侧「记一笔」开始记账吧" />
      </div>
    );
  }

  return (
    <div style={{ height: '100%', overflowY: 'auto', padding: '16px' }}>
      {Array.from(grouped.entries()).map(([date, records]) => {
        const dayTotal = records.reduce((sum, r) => sum + r.amount, 0);
        return (
          <div key={date} style={{ marginBottom: 24 }}>
            {/* 日期标题 */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '8px 0',
                borderBottom: '1px solid #f0f0f0',
                marginBottom: 8,
              }}
            >
              <span style={{ fontSize: 15, fontWeight: 600, color: '#333' }}>
                {formatDateHeader(date)}
              </span>
              <span style={{ fontSize: 13, color: '#999' }}>
                日支出 {formatAmount(dayTotal)}
              </span>
            </div>

            {/* 当日账单列表 */}
            {records.map((record) => (
              <div
                key={record.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  padding: '10px 12px',
                  marginBottom: 4,
                  borderRadius: 8,
                  backgroundColor: '#fff',
                  border: '1px solid #f5f5f5',
                  transition: 'background-color 0.2s',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#fafafa')}
                onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#fff')}
              >
                {/* 分类图标 */}
                <span style={{ fontSize: 28, marginRight: 12, flexShrink: 0 }}>
                  {getCategoryIcon(record.categoryL1, record.categoryL2)}
                </span>

                {/* 分类和备注 */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 14, color: '#333', marginBottom: 2 }}>
                    {record.categoryL2}
                  </div>
                  <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
                    <Tag style={{ fontSize: 11, lineHeight: '18px', padding: '0 6px' }}>
                      {record.categoryL1}
                    </Tag>
                    {record.note && (
                      <span style={{ fontSize: 12, color: '#999', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {record.note}
                      </span>
                    )}
                  </div>
                </div>

                {/* 金额 */}
                <span
                  style={{
                    fontSize: 18,
                    fontWeight: 700,
                    color: '#333',
                    marginRight: 8,
                    flexShrink: 0,
                    fontVariantNumeric: 'tabular-nums',
                  }}
                >
                  {formatAmount(record.amount)}
                </span>

                {/* 操作按钮 */}
                <Space size="small" style={{ flexShrink: 0 }}>
                  <Button
                    type="text"
                    size="small"
                    icon={<EditOutlined />}
                    onClick={() => onEdit(record)}
                    style={{ color: '#999' }}
                  />
                  <Popconfirm
                    title="确认删除"
                    description="删除后无法恢复，确认删除这条记录？"
                    onConfirm={() => onDelete(record.id)}
                    okText="确认删除"
                    cancelText="取消"
                  >
                    <Button
                      type="text"
                      size="small"
                      icon={<DeleteOutlined />}
                      danger
                      style={{ color: '#999' }}
                    />
                  </Popconfirm>
                </Space>
              </div>
            ))}
          </div>
        );
      })}
    </div>
  );
};

export default BillList;
