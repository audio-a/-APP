// 黑马记账 - 左侧导航栏组件

import React from 'react';
import { Button, Menu } from 'antd';
import { PlusOutlined, UnorderedListOutlined, PieChartOutlined } from '@ant-design/icons';
import { categoryTree } from '../data/categories';
import type { AppView } from '../types';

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

      {/* 分类筛选 */}
      <div style={{ padding: '8px 16px', fontSize: 12, color: '#999', marginTop: 8 }}>
        分类筛选
      </div>
      <div style={{ flex: 1, overflowY: 'auto', padding: '0 8px' }}>
        {/* "全部"选项 */}
        <div
          onClick={() => onCategorySelect(null)}
          style={{
            padding: '8px 12px',
            borderRadius: 6,
            cursor: 'pointer',
            marginBottom: 2,
            backgroundColor: selectedL1 === null ? '#e6f4ff' : 'transparent',
            color: selectedL1 === null ? '#1677ff' : '#333',
            fontWeight: selectedL1 === null ? 600 : 400,
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            fontSize: 14,
          }}
        >
          <span>📋</span> 全部
        </div>
        {categoryTree.map((cat) => (
          <div
            key={cat.id}
            onClick={() => onCategorySelect(cat.name)}
            style={{
              padding: '8px 12px',
              borderRadius: 6,
              cursor: 'pointer',
              marginBottom: 2,
              backgroundColor: selectedL1 === cat.name ? '#e6f4ff' : 'transparent',
              color: selectedL1 === cat.name ? '#1677ff' : '#333',
              fontWeight: selectedL1 === cat.name ? 600 : 400,
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              fontSize: 14,
              transition: 'all 0.2s',
            }}
          >
            <span>{cat.icon}</span> {cat.name}
          </div>
        ))}
      </div>
    </div>
  );
};

export default Sidebar;
