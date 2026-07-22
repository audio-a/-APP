// 黑马记账 - 分类管理弹窗

import React, { useState, useCallback } from 'react';
import { Modal, Input, Button, Space, Popconfirm, message, Tag, Empty, Segmented } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, LockOutlined } from '@ant-design/icons';
import { useCategories } from '../context/CategoryContext';
import type { CategoryL1, Category, TransactionType } from '../types';

interface CategoryManageModalProps {
  open: boolean;
  onClose: () => void;
}

const CategoryManageModal: React.FC<CategoryManageModalProps> = ({ open, onClose }) => {
  const { expenseCategoryTree, incomeCategoryTree, addL1, addL2, update, remove } = useCategories();

  const [treeType, setTreeType] = useState<TransactionType>('expense');
  const [selectedL1Id, setSelectedL1Id] = useState<string | null>(null);
  const [addingL1, setAddingL1] = useState(false);
  const [addingL2, setAddingL2] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [inputValue, setInputValue] = useState('');

  const categoryTree = treeType === 'expense' ? expenseCategoryTree : incomeCategoryTree;

  const resetForms = useCallback(() => {
    setAddingL1(false);
    setAddingL2(false);
    setEditingId(null);
    setInputValue('');
  }, []);

  const handleClose = () => {
    resetForms();
    setSelectedL1Id(null);
    onClose();
  };

  const handleAddL1 = () => {
    const name = inputValue.trim();
    if (!name) { message.warning('请输入分类名称'); return; }
    if (name.length > 10) { message.warning('分类名称最多 10 个字'); return; }
    const result = addL1(treeType, name);
    if (!result.success) { message.warning(result.error ?? '添加失败'); }
    else { message.success('分类已添加'); resetForms(); }
  };

  const handleAddL2 = () => {
    if (!selectedL1) return;
    const name = inputValue.trim();
    if (!name) { message.warning('请输入分类名称'); return; }
    if (name.length > 10) { message.warning('分类名称最多 10 个字'); return; }
    const result = addL2(treeType, selectedL1.id, selectedL1.name, name);
    if (!result.success) { message.warning(result.error ?? '添加失败'); }
    else { message.success('分类已添加'); resetForms(); }
  };

  const handleEditConfirm = (id: string) => {
    const name = inputValue.trim();
    if (!name) { message.warning('名称不能为空'); return; }
    if (name.length > 10) { message.warning('分类名称最多 10 个字'); return; }
    const ok = update(treeType, id, name);
    if (ok) { message.success('名称已更新'); resetForms(); }
    else { message.warning('更新失败'); }
  };

  const handleDelete = (id: string) => {
    const result = remove(treeType, id);
    if (!result.success) { message.warning(result.error ?? '删除失败'); }
    else { message.success('已删除'); if (selectedL1Id === id) setSelectedL1Id(null); }
  };

  const handleSelectL1 = (l1Id: string) => {
    setSelectedL1Id(l1Id);
    resetForms();
  };

  const handleTypeChange = (val: string | number) => {
    setTreeType(val as TransactionType);
    setSelectedL1Id(null);
    resetForms();
  };

  const selectedL1 = categoryTree.find((l1) => l1.id === selectedL1Id) ?? null;

  return (
    <Modal
      title="管理分类"
      open={open}
      onCancel={handleClose}
      footer={null}
      width={620}
      destroyOnHidden
      styles={{ body: { maxHeight: 'calc(100vh - 200px)', overflow: 'auto', padding: '12px 24px' } }}
    >
      <div style={{ fontSize: 12, color: '#999', marginBottom: 12 }}>
        🔒 标记的分类为系统预置，不可修改或删除
      </div>

      {/* 收入/支出切换 */}
      <div style={{ textAlign: 'center', marginBottom: 12 }}>
        <Segmented
          value={treeType}
          onChange={handleTypeChange}
          options={[
            { label: '💰 支出分类', value: 'expense' },
            { label: '💵 收入分类', value: 'income' },
          ]}
        />
      </div>

      <div style={{ display: 'flex', gap: 16 }}>
        {/* 左侧：一级分类列表 */}
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 8, color: '#666' }}>一级分类</div>
          <div style={{ border: '1px solid #e8e8e8', borderRadius: 8, maxHeight: 340, overflowY: 'auto' }}>
            {categoryTree.map((l1) => {
              const preset = l1.isPreset === true;
              const isSelected = selectedL1Id === l1.id;
              const isEditing = editingId === l1.id;
              return (
                <div
                  key={l1.id}
                  onClick={() => !isEditing && handleSelectL1(l1.id)}
                  style={{
                    display: 'flex', alignItems: 'center', padding: '8px 12px',
                    cursor: isEditing ? 'default' : 'pointer',
                    backgroundColor: isSelected ? '#e6f4ff' : 'transparent',
                    borderBottom: '1px solid #f5f5f5', transition: 'background 0.15s',
                  }}
                >
                  <span style={{ marginRight: 8, fontSize: 16 }}>{l1.icon}</span>
                  {isEditing ? (
                    <Input size="small" value={inputValue}
                      onChange={(e) => setInputValue(e.target.value)}
                      onPressEnter={() => handleEditConfirm(l1.id)}
                      onBlur={() => handleEditConfirm(l1.id)}
                      autoFocus maxLength={10} style={{ flex: 1, marginRight: 8 }}
                      onClick={(e) => e.stopPropagation()}
                    />
                  ) : (
                    <span style={{ flex: 1, fontSize: 14, color: preset ? '#999' : '#333' }}>
                      {l1.name}
                      <span style={{ fontSize: 11, color: '#bbb', marginLeft: 4 }}>({l1.children.length})</span>
                    </span>
                  )}
                  {preset ? (
                    <LockOutlined style={{ color: '#ccc', fontSize: 12 }} />
                  ) : isEditing ? null : (
                    <Space size="small" onClick={(e) => e.stopPropagation()}>
                      <Button type="text" size="small" icon={<EditOutlined />}
                        onClick={() => { setEditingId(l1.id); setInputValue(l1.name); }} />
                      <Popconfirm title="确认删除此分类？"
                        description={l1.children.length > 0 ? '该分类下的二级分类也会被删除' : undefined}
                        onConfirm={() => handleDelete(l1.id)} okText="确认删除" cancelText="取消"
                      >
                        <Button type="text" size="small" danger icon={<DeleteOutlined />} />
                      </Popconfirm>
                    </Space>
                  )}
                </div>
              );
            })}
            {categoryTree.length === 0 && (
              <div style={{ padding: 24, textAlign: 'center' }}><Empty description="暂无分类" /></div>
            )}
          </div>

          {addingL1 ? (
            <div style={{ marginTop: 8, display: 'flex', gap: 8 }}>
              <Input size="small" placeholder="输入一级分类名称（最多10字）"
                value={inputValue} onChange={(e) => setInputValue(e.target.value)}
                onPressEnter={handleAddL1} maxLength={10} autoFocus />
              <Button size="small" type="primary" onClick={handleAddL1}>确定</Button>
              <Button size="small" onClick={resetForms}>取消</Button>
            </div>
          ) : (
            <Button type="dashed" size="small" icon={<PlusOutlined />} block
              onClick={() => { resetForms(); setAddingL1(true); }} style={{ marginTop: 8 }}>
              添加一级分类
            </Button>
          )}
        </div>

        {/* 右侧：二级分类列表 */}
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 8, color: '#666' }}>
            二级分类
            {selectedL1 && <Tag style={{ marginLeft: 8 }}>{selectedL1.icon} {selectedL1.name}</Tag>}
          </div>
          <div style={{
            border: '1px solid #e8e8e8', borderRadius: 8, maxHeight: 340, overflowY: 'auto',
            backgroundColor: selectedL1 ? '#fff' : '#fafafa',
          }}>
            {!selectedL1 ? (
              <div style={{ padding: 32, textAlign: 'center', color: '#ccc', fontSize: 13 }}>
                请先选择左侧一级分类
              </div>
            ) : selectedL1.children.length === 0 && !addingL2 ? (
              <div style={{ padding: 24, textAlign: 'center', color: '#999', fontSize: 13 }}>
                暂无二级分类
              </div>
            ) : (
              selectedL1.children.map((l2) => {
                const preset = l2.isPreset === true;
                const isEditing = editingId === l2.id;
                return (
                  <div key={l2.id} style={{ display: 'flex', alignItems: 'center', padding: '8px 12px', borderBottom: '1px solid #f5f5f5' }}>
                    <span style={{ marginRight: 8, fontSize: 14 }}>{l2.icon}</span>
                    {isEditing ? (
                      <Input size="small" value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        onPressEnter={() => handleEditConfirm(l2.id)}
                        onBlur={() => handleEditConfirm(l2.id)}
                        autoFocus maxLength={10} style={{ flex: 1, marginRight: 8 }}
                      />
                    ) : (
                      <span style={{ flex: 1, fontSize: 14, color: preset ? '#999' : '#333' }}>
                        {l2.name}
                      </span>
                    )}
                    {preset ? (
                      <LockOutlined style={{ color: '#ccc', fontSize: 12 }} />
                    ) : isEditing ? null : (
                      <Space size="small">
                        <Button type="text" size="small" icon={<EditOutlined />}
                          onClick={() => { setEditingId(l2.id); setInputValue(l2.name); }} />
                        <Popconfirm title="确认删除此分类？"
                          onConfirm={() => handleDelete(l2.id)} okText="确认删除" cancelText="取消"
                        >
                          <Button type="text" size="small" danger icon={<DeleteOutlined />} />
                        </Popconfirm>
                      </Space>
                    )}
                  </div>
                );
              })
            )}
          </div>

          {selectedL1 && (
            addingL2 ? (
              <div style={{ marginTop: 8, display: 'flex', gap: 8 }}>
                <Input size="small" placeholder="输入二级分类名称（最多10字）"
                  value={inputValue} onChange={(e) => setInputValue(e.target.value)}
                  onPressEnter={handleAddL2} maxLength={10} autoFocus />
                <Button size="small" type="primary" onClick={handleAddL2}>确定</Button>
                <Button size="small" onClick={resetForms}>取消</Button>
              </div>
            ) : (
              <Button type="dashed" size="small" icon={<PlusOutlined />} block
                onClick={() => { resetForms(); setAddingL2(true); }} style={{ marginTop: 8 }}>
                添加二级分类（隶属于 {selectedL1.name}）
              </Button>
            )
          )}
        </div>
      </div>
    </Modal>
  );
};

export default CategoryManageModal;
