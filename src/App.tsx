// 黑马记账 - 主应用组件

import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { ConfigProvider, message, Input, DatePicker } from 'antd';
import { SearchOutlined } from '@ant-design/icons';
import zhCN from 'antd/locale/zh_CN';
import Sidebar from './components/Sidebar';
import BillList from './components/BillList';
import StatsPanel from './components/StatsPanel';
import AddExpenseModal from './components/AddExpenseModal';
import { getExpenses, addExpense, deleteExpense, updateExpense, getCurrentMonth } from './services/storage';
import { CategoryProvider, useCategories } from './context/CategoryContext';
import type { AppView, ExpenseRecord, ExpenseFormData } from './types';
import './App.css';

const { RangePicker } = DatePicker;

/** App 内部组件（需要在 CategoryProvider 内使用 useCategories） */
const AppInner: React.FC = () => {
  const { getCategoryIcon } = useCategories();
  const getIconForRecord = useCallback(
    (l1Name: string, l2Name: string, type: import('./types').TransactionType) => getCategoryIcon(l1Name, l2Name, type),
    [getCategoryIcon],
  );
  const [activeView, setActiveView] = useState<AppView>('bills');
  const [filterL1, setFilterL1] = useState<string | null>(null);
  const [currentMonth] = useState<string>(getCurrentMonth());
  const [expenses, setExpenses] = useState<ExpenseRecord[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editRecord, setEditRecord] = useState<ExpenseRecord | null>(null);
  const [messageApi, contextHolder] = message.useMessage();

  // 日期范围筛选（null 表示不限）
  const [dateFrom, setDateFrom] = useState<string | null>(null);
  const [dateTo, setDateTo] = useState<string | null>(null);
  // 关键词搜索
  const [searchKeyword, setSearchKeyword] = useState('');

  useEffect(() => {
    setExpenses(getExpenses());
  }, []);

  // 筛选后的记录（日期范围 + 分类 + 关键词）
  const filteredExpenses = useMemo(() => {
    let result = expenses;
    // 日期范围
    if (dateFrom) {
      result = result.filter((e) => e.date >= dateFrom);
    }
    if (dateTo) {
      result = result.filter((e) => e.date <= dateTo);
    }
    // 分类筛选
    if (filterL1) {
      result = result.filter((e) => e.categoryL1 === filterL1);
    }
    // 关键词搜索（匹配备注、一级分类名、二级分类名）
    if (searchKeyword.trim()) {
      const kw = searchKeyword.trim().toLowerCase();
      result = result.filter((e) =>
        e.note.toLowerCase().includes(kw) ||
        e.categoryL1.toLowerCase().includes(kw) ||
        e.categoryL2.toLowerCase().includes(kw),
      );
    }
    return result;
  }, [expenses, dateFrom, dateTo, filterL1, searchKeyword]);

  // 全月数据（右侧统计用，不受分类筛选和关键词影响）
  const monthExpenses = useMemo(
    () => expenses.filter((e) => e.date.startsWith(currentMonth)),
    [expenses, currentMonth],
  );

  const refreshData = useCallback(() => {
    setExpenses(getExpenses());
  }, []);

  const handleAddExpense = useCallback(() => {
    setEditRecord(null);
    setModalOpen(true);
  }, []);

  const handleEdit = useCallback((record: ExpenseRecord) => {
    setEditRecord(record);
    setModalOpen(true);
  }, []);

  const handleModalCancel = useCallback(() => {
    setModalOpen(false);
    setEditRecord(null);
  }, []);

  const handleModalSubmit = useCallback(
    (data: ExpenseFormData) => {
      try {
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
            type: data.type,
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
      } catch (err) {
        messageApi.error('保存失败，请检查存储空间是否充足');
        console.error(err);
      }
    },
    [editRecord, refreshData, messageApi],
  );

  const handleDelete = useCallback(
    (id: string) => {
      try {
        deleteExpense(id);
        messageApi.success('已删除');
        refreshData();
      } catch (err) {
        messageApi.error('删除失败，请检查存储空间是否充足');
        console.error(err);
      }
    },
    [refreshData, messageApi],
  );

  const handleCategorySelect = useCallback((l1Name: string | null) => {
    setFilterL1(l1Name);
    if (l1Name) setActiveView('bills');
  }, []);

  // 日期范围变化处理
  const handleDateRangeChange = useCallback((dates: unknown, dateStrings: [string, string]) => {
    // 清空时 dates 为 null，直接重置
    if (!dates) {
      setDateFrom(null);
      setDateTo(null);
    } else {
      setDateFrom(dateStrings[0] || null);
      setDateTo(dateStrings[1] || null);
    }
  }, []);

  return (
    <>
      {contextHolder}
      <div className="app-container">
        <header className="app-header">
          <div className="app-title">
            <span style={{ fontSize: 20, marginRight: 8 }}>🐴</span>
            黑马记账
          </div>
          <div style={{ fontSize: 13, color: '#999' }}>
            {currentMonth.replace('-', '年')}月
          </div>
        </header>

        <div className="app-body">
          <aside className="sidebar">
            <Sidebar
              activeView={activeView}
              selectedL1={filterL1}
              onViewChange={setActiveView}
              onCategorySelect={handleCategorySelect}
              onAddExpense={handleAddExpense}
            />
          </aside>

          <main className="main-content">
            {activeView === 'bills' ? (
              <>
                {/* 筛选栏：日期范围 + 关键词搜索 */}
                <div style={{
                  padding: '8px 16px',
                  borderBottom: '1px solid #f0f0f0',
                  display: 'flex', gap: 12, alignItems: 'center',
                  backgroundColor: '#fafafa',
                }}>
                  <RangePicker
                    size="small"
                    placeholder={['开始日期', '结束日期']}
                    onChange={handleDateRangeChange}
                    style={{ flex: '0 0 auto' }}
                    allowClear
                  />
                  <Input
                    size="small"
                    placeholder="搜索备注或分类..."
                    prefix={<SearchOutlined style={{ color: '#bbb' }} />}
                    value={searchKeyword}
                    onChange={(e) => setSearchKeyword(e.target.value)}
                    allowClear
                    style={{ flex: 1 }}
                  />
                  <span style={{ fontSize: 12, color: '#999', whiteSpace: 'nowrap' }}>
                    {filteredExpenses.length} 条
                  </span>
                </div>
                <BillList
                  expenses={filteredExpenses}
                  onDelete={handleDelete}
                  onEdit={handleEdit}
                  getCategoryIcon={getIconForRecord}
                />
              </>
            ) : (
              <div style={{ height: '100%', overflowY: 'auto', padding: 16 }}>
                <StatsPanel expenses={monthExpenses} currentMonth={currentMonth} />
              </div>
            )}
          </main>

          {activeView === 'bills' && (
            <aside className="stats-panel">
              <StatsPanel expenses={monthExpenses} currentMonth={currentMonth} />
            </aside>
          )}
        </div>

        <footer className="app-footer">
          <span>就绪</span>
          <span>共 {expenses.length} 条记录</span>
        </footer>

        <AddExpenseModal
          open={modalOpen}
          editRecord={editRecord}
          onCancel={handleModalCancel}
          onSubmit={handleModalSubmit}
        />
      </div>
    </>
  );
};

/** 外层 App：包裹 CategoryProvider */
const App: React.FC = () => {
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
      <CategoryProvider>
        <AppInner />
      </CategoryProvider>
    </ConfigProvider>
  );
};

export default App;
