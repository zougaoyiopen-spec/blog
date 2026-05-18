## 为什么需要模块化

在早期，JavaScript 只是用来给网页添加一些简单的交互。所有的代码都写在全局作用域中，变量和函数互相污染，维护起来非常困难。

随着 Web 应用的复杂度不断增加，模块化成为了必然趋势。

### 模块化的演进

JavaScript 模块化经历了几个阶段：

1. **IIFE（立即执行函数）** — 通过闭包创建私有作用域
2. **CommonJS** — Node.js 采用的模块规范
3. **AMD** — 浏览器端的异步模块定义
4. **UMD** — 兼容 CommonJS 和 AMD
5. **ES Modules** — 官方标准，原生支持

### ES Modules 基础

ES Modules 是现代 JavaScript 的标准模块系统：

```javascript
// 导出
export const name = 'Blog';
export function hello() {
  return `Hello from ${name}`;
}

// 默认导出
export default class App {
  constructor() { /* ... */ }
}

// 导入
import App, { name, hello } from './module.js';
```

### 动态导入

动态导入可以按需加载模块：

```javascript
// 条件加载
if (needFeature) {
  const module = await import('./feature.js');
  module.init();
}
```

### 最佳实践

- **单一职责**：每个模块只做一件事
- **显式依赖**：清晰声明模块的依赖关系
- **避免循环依赖**：会导致难以调试的问题
- **使用命名导出**：默认导出只用于模块的主入口

> 模块化不仅仅是一种技术，更是一种思维方式。

---

模块化让 JavaScript 真正具备了构建大型应用的能力。掌握它，是每个前端开发者的必修课。
