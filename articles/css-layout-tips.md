## 前言

CSS 布局一直是前端开发中的核心技能。从最早的 `table` 布局，到 `float` 布局，再到现在的 Flexbox 和 Grid，CSS 布局能力已经变得非常强大。

### Flexbox：一维布局的利器

Flexbox 适合处理**单行或单列**的布局场景：

```css
.nav {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
}
```

常用属性速查：

| 属性 | 作用 |
|------|------|
| `justify-content` | 主轴对齐 |
| `align-items` | 交叉轴对齐 |
| `gap` | 间距 |
| `flex-wrap` | 是否换行 |

### Grid：二维布局的终极方案

Grid 适合**行列同时控制**的复杂布局：

```css
.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 24px;
}
```

### 实战：响应式卡片布局

结合 Flexbox 和 Grid：

```css
.card-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 20px;
}

.card {
  display: flex;
  flex-direction: column;
  padding: 24px;
  border-radius: 8px;
  background: #fff;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
}
```

### 实用技巧

1. **使用 `gap` 替代 margin**：代码更简洁
2. **`minmax()` 实现响应式**：无需媒体查询
3. **`auto-fill` vs `auto-fit`**：前者保留空轨道，后者拉伸填充
4. **避免固定宽高**：使用 `min-content` / `max-content` / `fr` 单位

> 布局不在复杂，在于恰到好处。

---

掌握 Flexbox 和 Grid，你就可以应对 90% 的布局需求。
