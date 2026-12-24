# HHKB Typist

专为**无刻 HHKB** 打造的浏览器打字练习室。产品与技术说明见 [intent.md](./intent.md)。

## 功能亮点

- **扁平自解释 UI**：无卡片套卡片、无多层边框桌垫，Pika `ScrollArea` 滚动 + Pika `Kbd` 键帽提示，自定义 Pika 主题 token（含实心按钮反白 Kbd）。
- **HHKB DIP 拨码开关**：SW1–SW6 物理拨杆常驻展示并直接改变键位标签与行为（HHK/Win/Mac 模式、Delete/BS、左 Fn、Alt/Diamond 互换），支持 3 步按键自动校准识别。
- **真实 1:1 几何**：`cqw` 计算 1u 正方形键帽顶面与约 2.67:1 外壳比例，无拉伸畸变。
- **海量随机练习**：高频词随机流、名句、代码、程序化符号/数值/指法生成与最近去重。
- **三块独立界面**：「输入内容」（实际输入流、按键轨迹、完成结算与易错键）与「待输入内容」（目标文本、逐字符反馈）互相分离，支持上下分栏 / 左右对照；下方是 1:1 还原的 HHKB 60 键无刻键盘。
- **原版 HHKB 几何**：Home Row `Ctrl (1.75u)`、右上角 `` ` `` 与 `\`、上移的 1.5u `Delete`、右下 `Fn`、底部阶梯挡块与 `7u` 空格、`F/J` Home 定位凸点。
- **布局映射自动检测**：实时对比 `KeyboardEvent.code` 与 `key` 自动学习系统/改键软件映射（如 Caps Lock→Control、Option↔Command），支持 `navigator.keyboard.getLayoutMap()` 与按键采样识别 QWERTY / Dvorak / Colemak。按下键时高亮物理键帽，虚线框标出映射后的目标键。
- **无刻到全刻可切换**：默认纯无刻（仅保留 F/J 定位凸点），可切换微刻/全刻；可选「下一键位置提示」呼吸光圈；按方向键或 Fn 功能键时自动浮出 HHKB Fn 层标签。
- **练习内容**：英文名句、代码片段、符号标点、数字混合、HHKB 指法特训，支持短/中/长篇幅、自定义文本与最近记录。
- **体验细节**：Jotai `atomWithStorage` 本地持久化设置/最佳成绩/练习历史/映射档案，Web Audio 合成 Topre 风格音效（可关），浅色暖纸 / 深色主题，墨灰与象牙白两种键盘外壳。

## 快捷键

| 按键              | 作用                                             |
| ----------------- | ------------------------------------------------ |
| 任意字符键        | 开始练习并计时                                   |
| `⌫` Backspace     | 删除上一个字符（错误计数仍保留，用于计算准确率） |
| `Tab`             | 重练当前文本                                     |
| `Esc`             | 重置当前文本                                     |
| `Enter`（完成后） | 换下一篇                                         |

## 技术栈

React 19 · TypeScript 7 · Pure CSS · `@pika-lab/react` (Pika) · Jotai · Motion · Vite Plus（Oxlint / Oxfmt）· tsrs · Vitest

## 本地开发

要求 Node.js `>= 22.18` 与 pnpm。

```bash
pnpm install
pnpm dev          # 启动开发服务器
pnpm test         # 运行 Vitest 单元测试
pnpm typecheck    # tsrs --noEmit
pnpm lint         # vp lint (Oxlint)
pnpm fmt          # vp fmt --write (Oxfmt)
pnpm build        # 类型检查 + 生产构建
pnpm preview      # 预览生产构建
```
