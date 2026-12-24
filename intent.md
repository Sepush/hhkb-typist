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
   - **Pro 2 真机仿真与零畸变几何**：依据 PFU 官方正俯视图逐像素测量（水平/垂直节距均为 1u 正方形、`6u` 空格、左 `1.5u` 肩块、右 `2.5u` 带 HHKB Professional 2 铭牌的挡块、细侧边框、`Control`/`Return` 原印字）；`cqw` 保证横纵节距严格 1:1；白款为白字母+白空格配冷灰修饰键，墨灰款为全统一深灰键帽配深色轴下槽井与球面内凹键帽顶；窄屏通过 Pika `ScrollArea` 横向查看。
   - **可见性标准（Apple HIG + WCAG 2.2 AA/AAA）**：遵循 WCAG SC 1.4.3（正文 ≥4.5:1）、SC 1.4.11（非文字状态/色条 ≥3:1）及 Apple HIG（macOS 最小字号约 10pt、优先 600–700 字重、不用透明度压暗有效信息、不只靠颜色区分状态）。调色板集中在 `src/theme/keycapPalette.ts` 与 CSS 变量单一数据源，由 `keycapPalette.test.ts` 与浏览器计算色审计双重验证：Fn 文字 15.29:1、全刻主字 7.27–9.54:1、微刻 ≥5.1:1、Fn 色条 4.52–10.32:1、激活与非激活 Fn 键帽面亮度差 ≥3:1。Fn 预览中非功能键为无文字的纯色键帽面，功能键统一亮白底深墨字配 4px 分类色条，避免灰蒙蒙半透明小字。
   - **刻字与 Fn 层语义分离**：「无刻 / 微刻 / 全刻」只呈现真实印在键帽上的字符（带当前 DIP 生效后的功能标签）；采用**单一刚体 3D 键帽模型**（无分离的顶面/侧立面 DOM 层）：`.keycap` 整体作为唯一实体元素，顶面凹面由 `::before` 伪元素绘制，顶面与朝人侧壁交界用受光圆角凸棱（高光倒角而非黑色分割线）连续过渡；按下时整颗键帽 `transform: translateY()` 刚性下沉，侧刻字随键帽一起走。侧刻区（front skirt 区域）承载方向箭头与 Fn 副印，`无刻` 下保持干净实体并居中显示 F/J 定位点；「Fn 层」预览保持顶面底色不变，仅将侧刻字原位点亮为高对比色块并以蓝圈标出 `Fn` 主键。
   - **零页面跳动（CLS = 0）**：打字、按住 Fn/方向键、打错字、完赛全过程不挂载/卸载任何布局内 DOM（移除临时 `.fn-quickbar`、轨迹行常驻固定高度、完赛结果与输入框同高 `var(--typed-h)`），浏览器四场景实测位移全部为 0。Fn 组合参考收进开关 Tooltip。
   - **三种真实配色外壳**：墨灰（全深灰帽 + 深色轴槽）、经典白（白字母/白空格 + 冷灰修饰键 + 浅暖灰轴槽，无黑框）、雪白 Snow White（全纯白键帽含修饰键 + 纯白雪白外壳 + 近白浅灰轴槽）；肩块与右下铭牌块与外壳一体成型渐变平齐。
   - **HHKB 背面 DIP 拨码开关（SW1–SW6，英文 ANSI 官方定义）**：
     - 物理拨码排常驻展示（SW1/SW2 模式组合 HHK / Win / Mac、SW3 Delete↔Backspace、SW4 左 ◇→Fn、SW5 左 Alt↔左 ◇ 互换、SW6 Wake Up/省电）。
     - 拨动开关改变按键的当前生效行为与 Fn 层副字生效项（真实键帽印刷字本身不随 DIP 改变，如 `Delete` 键帽始终印 `Delete` 及底部 `BS`/`Clear` 双副字）；Mac 模式下 SW3 标为被模式忽略。
     - **识别**：提供 3 步引导式按键校准（按 3 个物理键位或「无反应」反推 SW1–SW5，SW6 不可被浏览器探测需手动确认），并结合 OS 平台给出推断；正常输入中若 Delete/Backspace 输出与当前 DIP 预测不符，在「识别」按钮上提示小红/琥珀点。
     - 所有开关与识别结果本地持久化。
   - **软件映射自动检测**：比对 `KeyboardEvent.code` 与 `key` 学习 OS/改键软件重映射，结合 `getLayoutMap()` 与采样识别 QWERTY / Dvorak / Colemak；按下键时物理槽位高亮（支持 `code=Delete` 映射到 HHKB 顶右删除槽位），蓝色虚线框标出映射目标。
   - **Pika 组件规范**：所有滚动区统一使用 Pika `<ScrollArea>`（含 `actionsRef.scrollToElement` 当前行居中）；所有键帽/快捷键提示统一使用 Pika `<Kbd>`（含 `keys` 组合键），并通过 `src/theme/pika.ts` 的 `ConfigProvider` `themeOverrides`、`fonts`、`componentOptions` 与 `--p-kbd-*` 公开 token 统一主题（含实心按钮上的半透明反白 Kbd 变体）。
   - 按键音效（可选 Web Audio 合成的 Topre 风格「thock」声），无需外部音频资源。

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
