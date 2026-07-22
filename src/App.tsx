// 黑马记账 - 主应用组件

import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { ConfigProvider, message } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import Sidebar from './components/Sidebar';
import BillList from './components/BillList';
import StatsPanel from './components/StatsPanel';
import AddExpenseModal from './components/AddExpenseModal';
import { getExpenses, addExpense, deleteExpense, updateExpense, getExpensesByMonth, getCurrentMonth } from './services/storage';
import type { AppView, ExpenseRecord, ExpenseFormData } from './types';
import './App.css';

const App: React.FC = () => {
  const [activeView, setActiveView] = useState<AppView>('bills');
  const [filterL1, setFilterL1] = useState<string | null>(null);
  const [currentMonth] = useState<string>(getCurrentMonth());
  const [expenses, setExpenses] = useState<ExpenseRecord[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editRecord, setEditRecord] = useState<ExpenseRecord | null>(null);
  const [messageApi, contextHolder] = message.useMessage();

  // 初始化加载数据
  useEffect(() => {
    setExpenses(getExpenses());
  }, []);

  // 筛选后的记录
  const filteredExpenses = useMemo(() => {
    let result = getExpensesByMonth(currentMonth);
    if (filterL1) {
      result = result.filter((e) => e.categoryL1 === filterL1);
    }
    return result;
  }, [expenses, currentMonth, filterL1]);

  // 全月数据（右侧统计用，不受分类筛选影响）
  const monthExpenses = useMemo(() => getExpensesByMonth(currentMonth), [expenses, currentMonth]);

  // 刷新数据
  const refreshData = useCallback(() => {
    setExpenses(getExpenses());
  }, []);

  // 记一笔
  const handleAddExpense = useCallback(() => {
    setEditRecord(null);
    setModalOpen(true);
  }, []);

  // 编辑
  const handleEdit = useCallback((record: ExpenseRecord) => {
    setEditRecord(record);
    setModalOpen(true);
  }, []);

  // 弹窗关闭
  const handleModalCancel = useCallback(() => {
    setModalOpen(false);
    setEditRecord(null);
  }, []);

  // 提交
  const handleModalSubmit = useCallback(
    (data: ExpenseFormData) => {
      const amountNum = parseFloat(data.amount);
      if (editRecord) {
        updateExpense(editRecord.id, {
          amount: amountNum,
          categoryL1: data.categoryL1,
          categoryL2: data.categoryL2,
          date: data.date,
          note: data.note,
        });
        messageApi.success('账单已更新');
      } else {
        addExpense({
          amount: amountNum,
          categoryL1: data.categoryL1,
          categoryL2: data.categoryL2,
          date: data.date,
          note: data.note,
        });
        messageApi.success('记账成功！');
      }
      setModalOpen(false);
      setEditRecord(null);
      refreshData();
    },
    [editRecord, refreshData, messageApi],
  );

  // 删除
  const handleDelete = useCallback(
    (id: string) => {
      deleteExpense(id);
      messageApi.success('已删除');
      refreshData();
    },
    [refreshData, messageApi],
  );

  // 切换分类筛选
  const handleCategorySelect = useCallback((l1Name: string | null) => {
    setFilterL1(l1Name);
    if (l1Name) {
      setActiveView('bills');
    }
  }, []);

  return (
    <ConfigProvider
      locale={zhCN}
      theme={{
        token: {
          colorPrimary: '#1677ff',
          borderRadius: 8,
        },
      }}
    >
      {contextHolder}
      <div className="app-container">
        {/* 顶部标题栏 */}
        <header className="app-header">
          <div className="app-title">
            <span style={{ fontSize: 20, marginRight: 8 }}>🐴</span>
            黑马记账
          </div>
          <div style={{ fontSize: 13, color: '#999' }}>
            {currentMonth.replace('-', '年')}月
          </div>
        </header>

        {/* 主体三栏布局 */}
        <div className="app-body">
          {/* 左侧导航栏 */}
          <aside className="sidebar">
            <Sidebar
              activeView={activeView}
              selectedL1={filterL1}
              onViewChange={setActiveView}
              onCategorySelect={handleCategorySelect}
              onAddExpense={handleAddExpense}
            />
          </aside>

          {/* 中间内容区域 */}
          <main className="main-content">
            {activeView === 'bills' ? (
              <BillList
                expenses={filteredExpenses}
                onDelete={handleDelete}
                onEdit={handleEdit}
              />
            ) : (
              <div style={{ height: '100%', overflowY: 'auto', padding: 16 }}>
                <StatsPanel expenses={monthExpenses} currentMonth={currentMonth} />
              </div>
            )}
          </main>

          {/* 右侧统计面板 */}
          {activeView === 'bills' && (
            <aside className="stats-panel">
              <StatsPanel expenses={monthExpenses} currentMonth={currentMonth} />
            </aside>
          )}
        </div>

        {/* 底部状态栏 */}
        <footer className="app-footer">
          <span>就绪</span>
          <span>共 {expenses.length} 条记录</span>
        </footer>

        {/* 记一笔弹窗 */}
        <AddExpenseModal
          open={modalOpen}
          editRecord={editRecord}
          onCancel={handleModalCancel}
          onSubmit={handleModalSubmit}
        />
      </div>
    </ConfigProvider>
  );
};

export default App;
