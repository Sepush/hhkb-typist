# HHKB Typist — Intent

## 项目目标

一款专为**无刻 HHKB（Happy Hacking Keyboard）**设计的浏览器打字练习软件。帮助用户摆脱键帽字符依赖，熟悉 HHKB 标志性的 60 键布局（Home Row Control、Delete 上移至 Enter 上方、右下角 Fn 层、Diamond ◇ 修饰键与宽空格），并通过实时可视反馈建立肌肉记忆。

## 核心界面

界面扁平清晰，按**练习控制 → 统一练习区（ProTypist 式）→ HHKB 仿真键盘**垂直排列：

- **统一打字练习区（ProTypist 风格）**：不再拆分「输入内容」与「待输入内容」两块面板。整段目标文本直接呈现状态：未输入为柔和灰、已正确为深墨、错误为红色下划线、当前字符带朱砂橙游标竖条。卡片底部居中为 Pika 胶囊指标条（图标 + WPM / 准确率 / 字符数 / 秒数），右下角为重练图标按钮；完赛时原文保留可见、右侧原位显示「再来一篇」按钮。打字、Fn 按键、打错字与完赛全过程**零布局跳动（CLS = 0）**，所有数值与字块均由纯函数视图模型 `passageView.ts` 计算，TSX 只负责声明式渲染。
- **HHKB 仿真键盘**：
  - 基于官方正俯视图像素测量的原版 ANSI 60 键几何（`6u` 空格、左 `1.5u` 肩块、右 `2.5u` 铭牌块，三者与普通行/列缝隙严格同宽）；`cqw` 正方形节距保证无畸变。
  - 单一刚体 3D 键帽（无分离顶/侧 DOM），`::before` 凹面顶 + 受光圆角倒角过渡到侧刻裙边，按下整颗刚体刚性下沉。
  - 方向箭头与 Fn 副功能为前侧立面上的侧刻字；「无刻 / 微刻 / 全刻」只控制顶面主字，「Fn 层」开关原位点亮侧立面副字色块（深灰金底深字、浅底深蓝底白字）与蓝圈 Fn 主键，不改变键帽底色。
  - 三种外壳配色：墨灰（全深灰帽 + 深色底板）、经典白（白字母/白空格 + 冷灰修饰键 + 浅暖灰底板，无黑框）、雪白 Snow White（全纯白键帽 + 纯白发亮外壳 + 近白浅灰底板）。
  - **背面 DIP 拨码开关（SW1–SW6）**：常驻可视化拨杆、模式徽章、3 步引导按键校准自动推断 SW1–SW5（SW6 浏览器不可探测需手动）。真实键帽印刷字不随 DIP 改变，DIP 改变实际生效行为与 Fn 副字高亮项。软件层改键与 Dvorak/Colemak 字符布局在 `映射` 弹窗单独管理。

### 工程结构与编码约束

- 按领域分层：`src/app`（壳、全局 store、主题）、`src/features/practice`（打字状态机、随机语料、视图模型、hook 与 UI）、`src/features/keyboard`（键位、DIP、映射、键盘视图模型、键盘 UI）、`src/components`（共享 Header）、`src/styles`（纯 CSS）。
- **不使用路径别名**：不配置 `tsconfig.paths` 或打包器 alias，统一标准相对路径导入。
- **TSX 不写复杂表达式**：类名、显示文案、状态标签与复杂分支由 `model/*ViewModel.ts` 或组件外纯函数计算，组件内使用子组件 `switch`/`if` 返回保持声明式。
- 所有滚动区域使用 Pika `ScrollArea`，所有快捷键/键帽提示使用 Pika `Kbd`（通过 `ConfigProvider` 的 `themeOverrides` 定制 `--p-kbd-*` token）。

## 练习内容与模式

- 大容量随机内容库：高频词随机流、扩充英文名句、多语言代码片段、程序化符号/数值生成、HHKB 指法随机组合；带最近内容去重，保证「换一篇」高频率不重复。
- 篇幅选择：短句 / 段落 / 长文；一键换一篇、重练当前篇。
- 自定义文本：支持粘贴自己的文本并保存最近记录（自动规范化多余空白）。
- 实时指标：WPM、准确率、用时、进度、连击/错误数、历史最佳成绩（localStorage 持久化）。
- 快捷键：`Tab` 重练当前篇，`Esc` 重置当前进度，`Enter`（完成后）开始下一篇。
- 外观：浅色暖纸 / 深色墨灰主题，键盘外壳提供「墨灰 Charcoal」与「象牙白 Ivory」两种配色。

## 技术栈

- 语言与框架：**TypeScript 7**（`typescript` ^7）+ **React 19** + **Pure CSS**（原生 CSS 变量、Grid/Flex、键帽立体阴影与过渡，不引入 Tailwind/UnoCSS）
- UI 组件库：**pika**（`@pika-lab/react`），图标使用 `lucide-react`
- 状态管理：**Jotai**（含 `atomWithStorage` 持久化设置、映射、成绩）
- 动画：**motion**（`motion/react`）
- 开发与构建工具链：**Vite Plus**（`vite-plus`，`vp dev` / `vp build` / `vp lint` / `vp fmt` / `vp check`）
  - Lint：Oxlint（通过 `vp lint`）
  - Format：Oxfmt（通过 `vp fmt`）
  - 测试：Vitest（`vitest run` / `vp test run`）
  - 类型检查：TS7 + **tsrs**（`tsrs --noEmit -p tsconfig.json`）
- 不包含 CI 配置。

## 交付要求

- 项目位于 `~/Documents/OSS/hhkb-typist`。
- 单元测试覆盖打字状态机、WPM/准确率计算、映射检测与字符到物理键位解析。
- 本地通过测试、类型检查、lint、格式检查与生产构建，并在浏览器实际交互验证。
- 使用 `gh` CLI 在 GitHub 创建 **private** 仓库 `hhkb-typist` 并推送 `main` 分支。
