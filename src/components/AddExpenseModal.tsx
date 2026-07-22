// 黑马记账 - 记一笔弹窗组件

import React, { useState, useEffect } from 'react';
import { Modal, Input, message, Segmented } from 'antd';
import type { ExpenseRecord, ExpenseFormData, TransactionType } from '../types';
import { useCategories } from '../context/CategoryContext';

function getTodayStr(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

interface AddExpenseModalProps {
  open: boolean;
  editRecord: ExpenseRecord | null;
  onCancel: () => void;
  onSubmit: (data: ExpenseFormData) => void;
}

const AddExpenseModal: React.FC<AddExpenseModalProps> = ({ open, editRecord, onCancel, onSubmit }) => {
  const { expenseCategoryTree, incomeCategoryTree, getL2Categories } = useCategories();
  const [txType, setTxType] = useState<TransactionType>('expense');
  const [amount, setAmount] = useState<string>('');
  const [selectedL1, setSelectedL1] = useState<string>('');
  const [selectedL2, setSelectedL2] = useState<string>('');
  const [date, setDate] = useState<string>(getTodayStr());
  const [note, setNote] = useState<string>('');

  const isEdit = editRecord !== null;
  const categoryTree = txType === 'expense' ? expenseCategoryTree : incomeCategoryTree;

  useEffect(() => {
    if (open) {
      if (editRecord) {
        setTxType(editRecord.type ?? 'expense');
        setAmount(editRecord.amount.toFixed(2));
        setSelectedL1(editRecord.categoryL1);
        setSelectedL2(editRecord.categoryL2);
        setDate(editRecord.date);
        setNote(editRecord.note);
      } else {
        setTxType('expense');
        setAmount('');
        setSelectedL1('');
        setSelectedL2('');
        setDate(getTodayStr());
        setNote('');
      }
    }
  }, [open, editRecord]);

  const handleL1Change = (l1Name: string) => {
    setSelectedL1(l1Name);
    setSelectedL2('');
  };

  // 切换收入/支出时清空分类选择
  const handleTypeChange = (val: string | number) => {
    setTxType(val as TransactionType);
    setSelectedL1('');
    setSelectedL2('');
  };

  const handleSubmit = () => {
    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || !isFinite(numAmount) || numAmount < 0.01) {
      message.warning('请输入有效的金额（至少 0.01 元）');
      return;
    }
    if (numAmount > 9999999.99) {
      message.warning('金额不能超过 9,999,999.99 元');
      return;
    }
    if (!selectedL1 || !selectedL2) {
      message.warning('请选择完整的分类（一级大类 + 二级小类）');
      return;
    }
    if (!date) {
      message.warning('请选择日期');
      return;
    }

    onSubmit({
      type: txType,
      amount: numAmount.toFixed(2),
      categoryL1: selectedL1,
      categoryL2: selectedL2,
      date,
      note: note.trim(),
    });
  };

  const l2Options = getL2Categories(selectedL1, txType);

  return (
    <Modal
      title={isEdit ? '编辑账单' : '记一笔'}
      open={open}
      onCancel={onCancel}
      onOk={handleSubmit}
      okText={isEdit ? '保存修改' : '记一笔'}
      cancelText="取消"
      okButtonProps={{
        disabled: !amount || !selectedL1 || !selectedL2 || !date,
      }}
      centered
      width={480}
      destroyOnHidden
      styles={{
        body: {
          maxHeight: 'calc(100vh - 200px)',
          overflow: 'auto',
        },
      }}
    >
      <div style={{ padding: '8px 0' }}>
        {/* 收入/支出切换 */}
        <div style={{ marginBottom: 20, textAlign: 'center' }}>
          <Segmented
            value={txType}
            onChange={handleTypeChange}
            options={[
              { label: '💰 支出', value: 'expense' },
              { label: '💵 收入', value: 'income' },
            ]}
            size="large"
            style={{ fontSize: 15 }}
          />
        </div>

        {/* 金额输入 */}
        <div style={{ marginBottom: 20 }}>
          <div style={{ fontSize: 13, color: '#666', marginBottom: 8 }}>金额（元）</div>
          <Input
            size="large"
            placeholder="0.00"
            value={amount}
            onChange={(e) => {
              const val = e.target.value;
              if (/^\d{0,7}(\.\d{0,2})?$/.test(val) || val === '') {
                setAmount(val);
              }
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleSubmit();
            }}
            prefix={<span style={{ fontSize: 20, fontWeight: 600, color: '#333' }}>¥</span>}
            style={{ fontSize: 24, fontWeight: 600, height: 56 }}
            autoFocus
          />
        </div>

        {/* 分类选择：两列布局 */}
        <div style={{ marginBottom: 20 }}>
          <div style={{ fontSize: 13, color: '#666', marginBottom: 8 }}>分类</div>
          <div style={{ display: 'flex', gap: 12 }}>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 12, color: '#999', marginBottom: 4 }}>一级大类</div>
              <div style={{
                maxHeight: 240, overflowY: 'auto', border: '1px solid #d9d9d9',
                borderRadius: 6, padding: '4px 0',
              }}>
                {categoryTree.map((cat) => (
                  <div
                    key={cat.id}
                    onClick={() => handleL1Change(cat.name)}
                    style={{
                      padding: '8px 12px', cursor: 'pointer',
                      backgroundColor: selectedL1 === cat.name ? '#e6f4ff' : 'transparent',
                      color: selectedL1 === cat.name ? '#1677ff' : '#333',
                      fontWeight: selectedL1 === cat.name ? 600 : 400,
                      display: 'flex', alignItems: 'center', gap: 8,
                      fontSize: 14, borderRadius: 4, margin: '0 4px',
                      transition: 'all 0.15s',
                    }}
                  >
                    <span>{cat.icon}</span> {cat.name}
                  </div>
                ))}
              </div>
            </div>

            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 12, color: '#999', marginBottom: 4 }}>二级小类</div>
              <div style={{
                maxHeight: 240, overflowY: 'auto', border: '1px solid #d9d9d9',
                borderRadius: 6, padding: '4px 0',
                backgroundColor: selectedL1 ? '#fff' : '#fafafa',
              }}>
                {!selectedL1 ? (
                  <div style={{ padding: 16, textAlign: 'center', color: '#ccc', fontSize: 13 }}>
                    请先选择一级分类
                  </div>
                ) : (
                  l2Options.map((cat) => (
                    <div
                      key={cat.id}
                      onClick={() => setSelectedL2(cat.name)}
                      style={{
                        padding: '8px 12px', cursor: 'pointer',
                        backgroundColor: selectedL2 === cat.name ? '#e6f4ff' : 'transparent',
                        color: selectedL2 === cat.name ? '#1677ff' : '#333',
                        fontWeight: selectedL2 === cat.name ? 600 : 400,
                        display: 'flex', alignItems: 'center', gap: 8,
                        fontSize: 14, borderRadius: 4, margin: '0 4px',
                        transition: 'all 0.15s',
                      }}
                    >
                      <span>{cat.icon}</span> {cat.name}
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
          {selectedL1 && selectedL2 && (
            <div style={{ marginTop: 8, fontSize: 13, color: '#1677ff' }}>
              已选：{selectedL1} · {selectedL2}
            </div>
          )}
        </div>

        {/* 日期 */}
        <div style={{ marginBottom: 20 }}>
          <div style={{ fontSize: 13, color: '#666', marginBottom: 8 }}>日期</div>
          <Input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            style={{ width: '100%' }}
          />
        </div>

        {/* 备注 */}
        <div style={{ marginBottom: 8 }}>
          <div style={{ fontSize: 13, color: '#666', marginBottom: 8 }}>备注（可选）</div>
          <Input.TextArea
            placeholder="写点什么..."
            value={note}
            onChange={(e) => setNote(e.target.value)}
            maxLength={200}
            showCount
            rows={2}
          />
        </div>
      </div>
    </Modal>
  );
};

export default AddExpenseModal;
