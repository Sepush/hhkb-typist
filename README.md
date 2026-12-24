# HHKB Typist

为**无刻 HHKB** 设计的浏览器打字练习室。设计目标与实现说明见 [intent.md](./intent.md)。

## 亮点

- **ProTypist 式统一练习区**：整段目标文本直接承载正确/错误/当前光标状态，底部胶囊指标条（WPM · 准确率 · 字符数 · 时间）+ 原位完赛结果，打字与完赛全程零布局跳动（CLS = 0）。
- **Pro 2 仿真 3D 刚体键帽**：单元素刚体键帽，顶面凹面伪元素 + 圆角受光凸棱倒角 + 侧刻裙边，按下整体刚性下沉；真实 6u 空格、左上肩块与右下 2.5u `HHKB` 铭牌块，肩块/铭牌上方间隙与普通行距严格一致。
- **三种外壳配色**：墨灰（全深灰键帽）、经典白（白字母 + 冷灰修饰 + 浅暖灰底板）、雪白 Snow White（全纯白键帽 + 纯白发亮外壳）。
- **侧刻方向键与 Fn 层**：箭头与 Fn 副功能印在前侧立面；开启 `Fn 层` 时原位点亮侧刻副字色块，键帽顶面底色不变。
- **HHKB DIP 拨码开关（SW1–SW6）**：背面实体拨杆可视化与手动切换，3 步按键校准自动推断档位；区分物理印刷字与当前生效行为。
- **海量随机内容**：高频词流、名句、多语言代码、程序化符号/数值/指法生成与最近去重，支持自定义文本与本地最佳成绩。

## 目录结构

不使用路径别名，统一标准相对路径导入；视图模型与纯函数放在各领域的 `model/` 中，保持 TSX 声明式简洁。

```text
src/
  app/                      # 应用壳、全局 Jotai store、跨域 actions、Pika 与键帽主题
    theme/
    store.ts
    actions.ts
    App.tsx
  components/               # 跨领域通用 UI（Header）
  features/
    practice/               # 打字练习领域
      model/                # typing 状态机、lessons 随机语料、passageView、practiceStore
      hooks/                # usePracticeKeyboard
      ui/                   # ControlBar、TypingArea
    keyboard/               # 键盘领域
      model/                # 键位几何、DIP 开关、映射检测、keycapViewModel、keyboardStore、音效
      ui/                   # HhkbKeyboard、DipBank、三个 Modal
  styles/                   # 纯 CSS（base / typing / keyboard / modals）
```

## 技术栈与命令

React 19 · TypeScript 7 · Pure CSS · `@pika-lab/react` (Pika) · Jotai · Vite Plus（Oxlint / Oxfmt / Vitest）· tsrs

```bash
pnpm install
pnpm dev          # 启动开发服务器
pnpm test         # 运行 Vitest 单元测试
pnpm typecheck    # tsrs --noEmit
pnpm lint         # vp lint (Oxlint)
pnpm fmt          # vp fmt --write (Oxfmt)
pnpm build        # 类型检查 + 生产构建
```
