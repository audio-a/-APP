// 黑马记账 - 两级分类数据定义
// 12个一级分类，约55个二级分类

import type { CategoryL1, Category } from '../types';

/** 完整的分类树数据 */
export const categoryTree: CategoryL1[] = [
  {
    id: '01', name: '餐饮', parentId: null, sortOrder: 1, icon: '🍜', color: '#FF6B6B',
    children: [
      { id: '01-01', name: '三餐', parentId: '01', sortOrder: 1, icon: '🍚', color: '#FF6B6B' },
      { id: '01-02', name: '零食小吃', parentId: '01', sortOrder: 2, icon: '🍿', color: '#FF6B6B' },
      { id: '01-03', name: '水果蔬菜', parentId: '01', sortOrder: 3, icon: '🍎', color: '#FF6B6B' },
      { id: '01-04', name: '外卖', parentId: '01', sortOrder: 4, icon: '🛵', color: '#FF6B6B' },
      { id: '01-05', name: '聚餐聚会', parentId: '01', sortOrder: 5, icon: '🥂', color: '#FF6B6B' },
    ],
  },
  {
    id: '02', name: '交通', parentId: null, sortOrder: 2, icon: '🚗', color: '#4ECDC4',
    children: [
      { id: '02-01', name: '公共交通', parentId: '02', sortOrder: 1, icon: '🚇', color: '#4ECDC4' },
      { id: '02-02', name: '出租车/网约车', parentId: '02', sortOrder: 2, icon: '🚕', color: '#4ECDC4' },
      { id: '02-03', name: '加油充电', parentId: '02', sortOrder: 3, icon: '⛽', color: '#4ECDC4' },
      { id: '02-04', name: '停车费', parentId: '02', sortOrder: 4, icon: '🅿️', color: '#4ECDC4' },
      { id: '02-05', name: '汽车养护', parentId: '02', sortOrder: 5, icon: '🔧', color: '#4ECDC4' },
      { id: '02-06', name: '火车/飞机/长途', parentId: '02', sortOrder: 6, icon: '✈️', color: '#4ECDC4' },
    ],
  },
  {
    id: '03', name: '购物', parentId: null, sortOrder: 3, icon: '🛒', color: '#FFA07A',
    children: [
      { id: '03-01', name: '日用百货', parentId: '03', sortOrder: 1, icon: '🧴', color: '#FFA07A' },
      { id: '03-02', name: '数码电子', parentId: '03', sortOrder: 2, icon: '📱', color: '#FFA07A' },
      { id: '03-03', name: '家居家装', parentId: '03', sortOrder: 3, icon: '🛋️', color: '#FFA07A' },
      { id: '03-04', name: '宠物用品', parentId: '03', sortOrder: 4, icon: '🐱', color: '#FFA07A' },
      { id: '03-05', name: '文具办公', parentId: '03', sortOrder: 5, icon: '📎', color: '#FFA07A' },
      { id: '03-06', name: '网购其他', parentId: '03', sortOrder: 6, icon: '📦', color: '#FFA07A' },
    ],
  },
  {
    id: '04', name: '住房', parentId: null, sortOrder: 4, icon: '🏠', color: '#9B59B6',
    children: [
      { id: '04-01', name: '房租/房贷', parentId: '04', sortOrder: 1, icon: '🏡', color: '#9B59B6' },
      { id: '04-02', name: '水电燃气', parentId: '04', sortOrder: 2, icon: '💡', color: '#9B59B6' },
      { id: '04-03', name: '物业费', parentId: '04', sortOrder: 3, icon: '📋', color: '#9B59B6' },
      { id: '04-04', name: '维修装修', parentId: '04', sortOrder: 4, icon: '🛠️', color: '#9B59B6' },
      { id: '04-05', name: '家居用品', parentId: '04', sortOrder: 5, icon: '🪴', color: '#9B59B6' },
    ],
  },
  {
    id: '05', name: '娱乐', parentId: null, sortOrder: 5, icon: '🎮', color: '#3498DB',
    children: [
      { id: '05-01', name: '影视音乐', parentId: '05', sortOrder: 1, icon: '🎬', color: '#3498DB' },
      { id: '05-02', name: '游戏', parentId: '05', sortOrder: 2, icon: '🎮', color: '#3498DB' },
      { id: '05-03', name: '运动健身', parentId: '05', sortOrder: 3, icon: '🏃', color: '#3498DB' },
      { id: '05-04', name: '旅游度假', parentId: '05', sortOrder: 4, icon: '🏖️', color: '#3498DB' },
      { id: '05-05', name: '休闲玩乐', parentId: '05', sortOrder: 5, icon: '🎤', color: '#3498DB' },
      { id: '05-06', name: '阅读学习', parentId: '05', sortOrder: 6, icon: '📖', color: '#3498DB' },
    ],
  },
  {
    id: '06', name: '医疗健康', parentId: null, sortOrder: 6, icon: '💊', color: '#E74C3C',
    children: [
      { id: '06-01', name: '门诊/挂号', parentId: '06', sortOrder: 1, icon: '🏥', color: '#E74C3C' },
      { id: '06-02', name: '药品', parentId: '06', sortOrder: 2, icon: '💊', color: '#E74C3C' },
      { id: '06-03', name: '体检', parentId: '06', sortOrder: 3, icon: '🩺', color: '#E74C3C' },
      { id: '06-04', name: '牙科/眼科', parentId: '06', sortOrder: 4, icon: '🦷', color: '#E74C3C' },
      { id: '06-05', name: '保健品', parentId: '06', sortOrder: 5, icon: '💪', color: '#E74C3C' },
    ],
  },
  {
    id: '07', name: '教育学习', parentId: null, sortOrder: 7, icon: '📚', color: '#2ECC71',
    children: [
      { id: '07-01', name: '学费/培训', parentId: '07', sortOrder: 1, icon: '🎓', color: '#2ECC71' },
      { id: '07-02', name: '书本资料', parentId: '07', sortOrder: 2, icon: '📖', color: '#2ECC71' },
      { id: '07-03', name: '在线课程', parentId: '07', sortOrder: 3, icon: '💻', color: '#2ECC71' },
      { id: '07-04', name: '文具耗材', parentId: '07', sortOrder: 4, icon: '✏️', color: '#2ECC71' },
    ],
  },
  {
    id: '08', name: '通讯网络', parentId: null, sortOrder: 8, icon: '📱', color: '#1ABC9C',
    children: [
      { id: '08-01', name: '手机话费', parentId: '08', sortOrder: 1, icon: '📞', color: '#1ABC9C' },
      { id: '08-02', name: '宽带网络', parentId: '08', sortOrder: 2, icon: '🌐', color: '#1ABC9C' },
      { id: '08-03', name: '云服务/会员', parentId: '08', sortOrder: 3, icon: '☁️', color: '#1ABC9C' },
    ],
  },
  {
    id: '09', name: '服饰美容', parentId: null, sortOrder: 9, icon: '👗', color: '#F39C12',
    children: [
      { id: '09-01', name: '衣服鞋帽', parentId: '09', sortOrder: 1, icon: '👔', color: '#F39C12' },
      { id: '09-02', name: '箱包配饰', parentId: '09', sortOrder: 2, icon: '👜', color: '#F39C12' },
      { id: '09-03', name: '护肤化妆', parentId: '09', sortOrder: 3, icon: '💄', color: '#F39C12' },
      { id: '09-04', name: '美发美甲', parentId: '09', sortOrder: 4, icon: '💅', color: '#F39C12' },
    ],
  },
  {
    id: '10', name: '人情往来', parentId: null, sortOrder: 10, icon: '🎁', color: '#E91E63',
    children: [
      { id: '10-01', name: '红包礼金', parentId: '10', sortOrder: 1, icon: '🧧', color: '#E91E63' },
      { id: '10-02', name: '礼物', parentId: '10', sortOrder: 2, icon: '🎁', color: '#E91E63' },
      { id: '10-03', name: '捐赠慈善', parentId: '10', sortOrder: 3, icon: '🤝', color: '#E91E63' },
      { id: '10-04', name: '孝敬父母', parentId: '10', sortOrder: 4, icon: '👨‍👩‍👧', color: '#E91E63' },
    ],
  },
  {
    id: '11', name: '金融理财', parentId: null, sortOrder: 11, icon: '💰', color: '#795548',
    children: [
      { id: '11-01', name: '保险', parentId: '11', sortOrder: 1, icon: '🛡️', color: '#795548' },
      { id: '11-02', name: '手续费/利息', parentId: '11', sortOrder: 2, icon: '💳', color: '#795548' },
      { id: '11-03', name: '税费', parentId: '11', sortOrder: 3, icon: '📊', color: '#795548' },
    ],
  },
  {
    id: '12', name: '其他', parentId: null, sortOrder: 12, icon: '📦', color: '#95A5A6',
    children: [
      { id: '12-01', name: '快递物流', parentId: '12', sortOrder: 1, icon: '🚚', color: '#95A5A6' },
      { id: '12-02', name: '打印复印', parentId: '12', sortOrder: 2, icon: '🖨️', color: '#95A5A6' },
      { id: '12-03', name: '其他杂项', parentId: '12', sortOrder: 3, icon: '❓', color: '#95A5A6' },
    ],
  },
];

/** 快捷查找：根据一级分类名称获取分类数据 */
export function getCategoryL1ByName(name: string): CategoryL1 | undefined {
  return categoryTree.find((cat) => cat.name === name);
}

/** 快捷查找：根据一级+二级分类名称获取分类图标 */
export function getCategoryIcon(l1Name: string, l2Name: string): string {
  const l1 = getCategoryL1ByName(l1Name);
  if (!l1) return '📌';
  const l2 = l1.children.find((c) => c.name === l2Name);
  return l2?.icon ?? l1.icon;
}

/** 获取所有一级分类名称列表 */
export function getAllL1Names(): string[] {
  return categoryTree.map((cat) => cat.name);
}

/** 根据一级分类名称获取二级分类列表 */
export function getL2Categories(l1Name: string): Category[] {
  const l1 = getCategoryL1ByName(l1Name);
  return l1?.children ?? [];
}
