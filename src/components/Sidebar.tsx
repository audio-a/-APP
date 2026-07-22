// 黑马记账 - 左侧导航栏组件

import React, { useState } from 'react';
import { Button, Menu, Segmented } from 'antd';
import { PlusOutlined, UnorderedListOutlined, PieChartOutlined, SettingOutlined } from '@ant-design/icons';
import { useCategories } from '../context/CategoryContext';
import CategoryManageModal from './CategoryManageModal';
import type { AppView, TransactionType } from '../types';

interface SidebarProps {
  activeView: AppView;
  selectedL1: string | null;
  onViewChange: (view: AppView) => void;
  onCategorySelect: (l1Name: string | null) => void;
  onAddExpense: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({
  activeView,
  selectedL1,
  onViewChange,
  onCategorySelect,
  onAddExpense,
}) => {
  const { expenseCategoryTree, incomeCategoryTree } = useCategories();
  const [managerOpen, setManagerOpen] = useState(false);
  const [filterType, setFilterType] = useState<TransactionType>('expense');

  const categoryTree = filterType === 'expense' ? expenseCategoryTree : incomeCategoryTree;

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', borderRight: '1px solid #f0f0f0' }}>
      {/* 记一笔按钮 */}
      <div style={{ padding: '16px' }}>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          block
          size="large"
          onClick={onAddExpense}
          style={{ height: 44, fontSize: 16 }}
        >
          记一笔
        </Button>
      </div>

      {/* 视图切换菜单 */}
      <Menu
        mode="inline"
        selectedKeys={[activeView]}
        onClick={({ key }) => {
          onViewChange(key as AppView);
          onCategorySelect(null);
        }}
        style={{ borderRight: 0 }}
        items={[
          { key: 'bills', icon: <UnorderedListOutlined />, label: '账单列表' },
          { key: 'stats', icon: <PieChartOutlined />, label: '统计分析' },
        ]}
      />

      {/* 收入/支出切换 */}
      <div style={{ padding: '8px 16px' }}>
        <Segmented
          value={filterType}
          onChange={(val) => {
            setFilterType(val as TransactionType);
            onCategorySelect(null);
          }}
          options={[
            { label: '支出', value: 'expense' },
            { label: '收入', value: 'income' },
          ]}
          block
          size="small"
        />
      </div>

      {/* 分类筛选 */}
      <div style={{ padding: '4px 16px 8px', fontSize: 12, color: '#999' }}>
        分类筛选
      </div>
      <div style={{ flex: 1, overflowY: 'auto', padding: '0 8px' }}>
        <div
          onClick={() => onCategorySelect(null)}
          style={{
            padding: '8px 12px', borderRadius: 6, cursor: 'pointer', marginBottom: 2,
            backgroundColor: selectedL1 === null ? '#e6f4ff' : 'transparent',
            color: selectedL1 === null ? '#1677ff' : '#333',
            fontWeight: selectedL1 === null ? 600 : 400,
            display: 'flex', alignItems: 'center', gap: 8, fontSize: 14,
          }}
        >
          <span>📋</span> 全部
        </div>
        {categoryTree.map((cat) => (
          <div
            key={cat.id}
            onClick={() => onCategorySelect(cat.name)}
            style={{
              padding: '8px 12px', borderRadius: 6, cursor: 'pointer', marginBottom: 2,
              backgroundColor: selectedL1 === cat.name ? '#e6f4ff' : 'transparent',
              color: selectedL1 === cat.name ? '#1677ff' : '#333',
              fontWeight: selectedL1 === cat.name ? 600 : 400,
              display: 'flex', alignItems: 'center', gap: 8, fontSize: 14,
              transition: 'all 0.2s',
            }}
          >
            <span>{cat.icon}</span> {cat.name}
            {!cat.isPreset && (
              <span style={{ fontSize: 10, color: '#bbb', marginLeft: 2 }}>⚙</span>
            )}
          </div>
        ))}
      </div>

      {/* 管理分类按钮 */}
      <div style={{ padding: '8px 16px', borderTop: '1px solid #f0f0f0' }}>
        <Button
          type="text"
          icon={<SettingOutlined />}
          block
          size="small"
          onClick={() => setManagerOpen(true)}
          style={{ color: '#999', fontSize: 13 }}
        >
          管理分类
        </Button>
      </div>

      <CategoryManageModal
        open={managerOpen}
        onClose={() => setManagerOpen(false)}
      />
    </div>
  );
};

export default Sidebar;
