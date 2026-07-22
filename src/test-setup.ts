// 测试环境初始化
// 每个测试文件运行前自动加载

import '@testing-library/jest-dom/vitest';

// 模拟 jsdom 缺失的浏览器 API（Ant Design 组件需要）
// ResizeObserver：Ant Design 的 Modal、Dropdown 等组件用它来检测元素大小变化
class FakeResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}
globalThis.ResizeObserver = FakeResizeObserver as unknown as typeof ResizeObserver;

// getComputedStyle：Ant Design 用它来获取元素的样式信息
const originalGetComputedStyle = globalThis.getComputedStyle;
globalThis.getComputedStyle = ((element: Element, pseudoElt?: string | null) => {
  return originalGetComputedStyle(element, pseudoElt);
}) as typeof globalThis.getComputedStyle;
