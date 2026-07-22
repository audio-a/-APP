// 记一笔弹窗组件测试
// 模拟用户在弹窗中的操作

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, cleanup, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import AddExpenseModal from './AddExpenseModal';
import { CategoryProvider } from '../context/CategoryContext';
import type { ExpenseRecord, ExpenseFormData } from '../types';

/** 在 Modal Portal 中找到弹窗容器（Ant Design Modal 渲染到 body） */
function getModal(): HTMLElement {
  const modal = document.querySelector('.ant-modal');
  if (!modal) throw new Error('找不到 Modal');
  return modal as HTMLElement;
}

/** 查找弹窗内 textContent 完全匹配的可点击 div（用于点分类） */
function clickByText(container: HTMLElement, text: string): HTMLElement {
  let el: HTMLElement | null = null;
  container.querySelectorAll('div').forEach((div) => {
    if (div.textContent?.trim() === text) el = div as HTMLElement;
  });
  if (!el) throw new Error(`找不到元素: ${text}`);
  return el;
}

describe('AddExpenseModal — 记一笔弹窗', () => {
  let onSubmit = vi.fn<(data: ExpenseFormData) => void>();
  let onCancel = vi.fn<() => void>();

  beforeEach(() => {
    onSubmit = vi.fn();
    onCancel = vi.fn();
  });

  afterEach(() => {
    cleanup();
  });

  function renderModal(editRecord: ExpenseRecord | null = null) {
    return render(
      <CategoryProvider>
        <AddExpenseModal
          open={true}
          editRecord={editRecord}
          onCancel={onCancel}
          onSubmit={onSubmit}
        />
      </CategoryProvider>,
    );
  }

  // === 新建模式 ===
  describe('新建模式', () => {
    it('打开弹窗时，金额输入框应该自动获取焦点', () => {
      renderModal();
      const modal = getModal();
      const input = within(modal).getByPlaceholderText('0.00');
      expect(input).toHaveFocus();
    });

    it('金额输入框可以正常输入', async () => {
      renderModal();
      const modal = getModal();
      const input = within(modal).getByPlaceholderText('0.00');
      await userEvent.type(input, '123.45');
      expect(input).toHaveValue('123.45');
    });

    it('没选分类时，确定按钮应该禁用', () => {
      renderModal();
      const modal = getModal();
      // 用 getByRole('button') 精确锁定按钮，避免和标题文字冲突
      const okBtn = within(modal).getByRole('button', { name: '记一笔' });
      expect(okBtn).toBeDisabled();
    });

    it('完整填写表单后提交，应该传递正确的数据', async () => {
      renderModal();
      const modal = getModal();

      // 输入金额
      const amountInput = within(modal).getByPlaceholderText('0.00');
      await userEvent.type(amountInput, '88.88');

      // 点一级分类"餐饮"
      await userEvent.click(clickByText(modal, '🍜 餐饮'));
      await new Promise((r) => setTimeout(r, 100));
      // 点二级分类"外卖"
      await userEvent.click(clickByText(modal, '🛵 外卖'));

      // 点确定按钮
      await userEvent.click(within(modal).getByRole('button', { name: '记一笔' }));

      expect(onSubmit).toHaveBeenCalledTimes(1);
      const data: ExpenseFormData = onSubmit.mock.calls[0][0];
      expect(data.amount).toBe('88.88');
      expect(data.categoryL1).toBe('餐饮');
      expect(data.categoryL2).toBe('外卖');
    });

    it('选择了分类和金额后，确定按钮应该启用', async () => {
      renderModal();
      const modal = getModal();

      await userEvent.type(within(modal).getByPlaceholderText('0.00'), '100');
      await userEvent.click(clickByText(modal, '🍜 餐饮'));
      await new Promise((r) => setTimeout(r, 100));
      await userEvent.click(clickByText(modal, '🛵 外卖'));

      const okBtn = within(modal).getByRole('button', { name: '记一笔' });
      expect(okBtn).not.toBeDisabled();
    });

    it('备注可以填写', async () => {
      renderModal();
      const modal = getModal();

      await userEvent.type(within(modal).getByPlaceholderText('0.00'), '50');
      await userEvent.click(clickByText(modal, '🚗 交通'));
      await new Promise((r) => setTimeout(r, 100));
      await userEvent.click(clickByText(modal, '🚕 出租车/网约车'));

      const noteInput = within(modal).getByPlaceholderText('写点什么...');
      await userEvent.type(noteInput, '打车去公司');

      await userEvent.click(within(modal).getByRole('button', { name: '记一笔' }));

      const data: ExpenseFormData = onSubmit.mock.calls[0][0];
      expect(data.note).toBe('打车去公司');
    });
  });

  // === 编辑模式 ===
  describe('编辑模式', () => {
    const editRecord: ExpenseRecord = {
      id: 'test-id',
      amount: 99.5,
      categoryL1: '交通',
      categoryL2: '出租车/网约车',
      date: '2026-07-20',
      note: '原来的备注',
      createdAt: '2026-07-20T10:00:00.000Z',
      updatedAt: '2026-07-20T10:00:00.000Z',
    };

    it('编辑模式打开时，表单应该预填原有数据', () => {
      renderModal(editRecord);
      const modal = getModal();

      const input = within(modal).getByPlaceholderText('0.00');
      expect(input).toHaveValue('99.50');
      expect(within(modal).getByDisplayValue('2026-07-20')).toBeTruthy();
      expect(within(modal).getByDisplayValue('原来的备注')).toBeTruthy();
    });

    it('编辑模式下，标题和按钮文字变化', () => {
      renderModal(editRecord);
      const modal = getModal();
      expect(within(modal).getByText('编辑账单')).toBeTruthy();
      expect(within(modal).getByRole('button', { name: '保存修改' })).toBeTruthy();
    });

    it('切换一级分类时，二级分类清空且按钮禁用', async () => {
      renderModal(editRecord);
      const modal = getModal();

      await userEvent.click(clickByText(modal, '🛒 购物'));
      await new Promise((r) => setTimeout(r, 100));

      const okBtn = within(modal).getByRole('button', { name: '保存修改' });
      expect(okBtn).toBeDisabled();
    });

    it('点击取消按钮，应该调用 onCancel', async () => {
      renderModal();
      const modal = getModal();
      // Ant Design 6 渲染按钮时 "取消" 二字之间有空格
      await userEvent.click(within(modal).getByRole('button', { name: /取.*消/ }));
      expect(onCancel).toHaveBeenCalledTimes(1);
    });
  });
});
