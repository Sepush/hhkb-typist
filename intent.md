# HHKB Typist — Intent

## 项目目标

一款专为**无刻 HHKB（Happy Hacking Keyboard）**设计的浏览器打字练习软件。帮助用户摆脱键帽字符依赖，熟悉 HHKB 标志性的 60 键布局（Home Row Control、Delete 上移至 Enter 上方、右下角 Fn 层、Diamond ◇ 修饰键与宽空格），并通过实时可视反馈建立肌肉记忆。

## 核心界面：三个独立部分

界面明确划分为三个互相独立、可组合的部分（参考 ProTypist 输入区与原文分离的呈现方式，而非强行合为一体）：

1. **输入内容（Typed Output）**
   - 展示用户当前真实输入的字符流与光标位置。
   - 正确字符与错误字符有清晰区分，错误处可提示目标字符。
   - 展示最近按下的按键轨迹（`key` / `code`），方便验证映射与手感。
   - 完成后展示本次练习结果摘要与弱项键位。
2. **待输入内容（Target Prompt）**
   - 展示待练习的目标文本、当前进度游标、逐字符正确/错误状态。
   - 长文本自动滚动保持当前输入行可见。
   - 与输入内容面板支持「上下分栏」与「左右对照」切换。
3. **HHKB 虚拟键盘（60-key Blank Keyboard）**
   - 严格还原 HHKB ANSI 60 键几何：15u 宽、5 行、Tab 1.5u、Control 1.75u、Enter 2.25u、左右 Shift 2.25u/1.75u、Fn 键、7u 空格与底部阶梯挡块。
   - 默认无刻（空白键帽 + F/J Home 定位凸点），支持「无刻 / 微刻 / 全刻」切换。
   - **布局映射自动检测**：
     - 自动比对 `KeyboardEvent.code`（物理键位）与 `KeyboardEvent.key`（系统/改键软件输出），识别 Caps Lock↔Control、Option↔Command、修饰键改 Escape 等重映射。
     - 结合 `navigator.keyboard.getLayoutMap()`（若浏览器支持）与字母按键采样，识别 QWERTY / Dvorak / Colemak 字符布局。
     - 提供自动模式、常用映射预设及手动清除已学习映射；检测结果持久化到本机。
   - 按下真实键盘任意键时，对应物理键帽立即高亮下沉；若该物理键被映射到了其他修饰键，同步提示映射关系。
   - 可选「下一键提示」：根据目标字符和当前映射，柔和提示应按下的物理键帽（含 Shift 组合与 Fn 层方向键）。
   - 按键音效（可选 Web Audio 合成的 Topre 风格「thock」声），无需外部音频资源。

## 练习内容与模式

- 内置离线内容库：英文名句、代码片段（TS/TSX/Rust/Go/Shell）、标点符号专项、数字混合、HHKB 指法特训。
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
