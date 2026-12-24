# AGENTS.md

## 项目简介

`hhkb-typist` 是一个面向无刻 HHKB 的浏览器打字练习应用，使用 React 19、TypeScript 7、Jotai、纯 CSS 和 Pika（`@pika-lab/react`），构建工具链为 Vite Plus + tsrs。包管理器使用 `pnpm`。

## 常用命令

- 开发：`pnpm dev`
- 生产构建（含类型检查）：`pnpm build`
- 类型检查：`pnpm typecheck`（`tsrs --noEmit -p tsconfig.json`）
- 测试：`pnpm test`（Vitest）
- Lint：`pnpm lint`（Oxlint，要求 0 warning）
- 格式化：`pnpm fmt` / 检查 `pnpm fmt:check`

## 目录结构

- `src/app/`：应用壳（`App.tsx`）、全局设置与 modal 状态（`store.ts`）、跨域动作（`actions.ts`）、主题（`theme/`）。
- `src/features/practice/`：打字领域。`model/` 放状态机、语料生成、视图模型与 `practiceStore`；`hooks/` 放全局键盘监听；`ui/` 放 `ControlBar` 与统一的 `TypingArea`。
- `src/features/keyboard/`：键盘领域。`model/` 放键位几何、DIP 开关、系统映射、键帽视图模型、`keyboardStore` 与音效；`ui/` 放 `HhkbKeyboard`、`DipBank` 与弹窗。
- `src/components/`：跨领域通用小组件。
- `src/styles/`：纯 CSS 文件（`base`、`typing`、`keyboard`、`modals`）。

## 编码约定

1. 不使用路径别名：不配置 `tsconfig.paths` 或 bundler alias，统一使用标准相对路径导入。
2. TSX 中不写复杂表达式：不要在 JSX 里做多层三元、模板字符串类名拼接或复杂条件计算。类名、标签、显示文本放到 `model/*ViewModel.ts` 或组件外纯函数计算；多分支渲染写成小组件的 `switch` / `if` 返回。
3. 状态与副作用：组件通过 `patchSettings` 原子更新设置，避免 `{ ...settings }` 闭包覆盖并发修改；持续打字监听器从 `appStore` 同步读写状态。
4. Pika 组件规范：所有滚动区域使用 Pika `<ScrollArea>`；快捷键/按键提示使用 Pika `<Kbd>`；主题通过 `src/app/theme/pika.ts` 的 `themeOverrides` 与 `--p-kbd-*` 公开 token 定制，不直接覆盖 Pika 内部类名。
5. 纯 CSS：不引入 Tailwind / UnoCSS / CSS-in-JS。键帽配色集中在 `src/app/theme/keycapPalette.ts` 单一数据源，对比度必须满足 `keycapPalette.test.ts` 中的 WCAG AA 断言。
6. 排版稳定（CLS = 0）：打字、Fn 组合、打错字、完赛时不得增删布局内 DOM 或改变容器高度。用 `visibility`、颜色、阴影、`transform` 切换；键帽是单一刚体 `.keycap`（禁止拆回顶面/侧立面两层 DOM），光标通过 `.caret-slot`（`height: 1em; vertical-align: baseline` 的零宽行内基线锚点）获取浏览器排版基线坐标，外层 `.sheet-floating-caret` 用纯 CSS `transform` 过渡移动，内层用 `em` 尺寸对齐 cap 高度；父容器 `.sheet-passage` 必须保持 `position: relative`。
7. 新增或修改纯逻辑时在同目录补充/更新 `.test.ts`；提交前跑通 `pnpm fmt:check && pnpm lint && pnpm typecheck && pnpm test && pnpm build`。
