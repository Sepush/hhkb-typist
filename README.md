# hhkb-typist

A browser typing practice app for the blank (unlabeled) HHKB 60-key layout.

The typing view follows ProTypist's single-passage layout with a smooth ease-out caret. Below it sits a simulated HHKB keyboard that highlights physical keys on press, shows the Fn layer, and models the six hardware DIP switches (SW1–SW6) with guided key-press detection. It also detects OS-level modifier remaps and alternate character layouts. Everything runs locally in the browser.

**Live demo:** https://sepush.github.io/hhkb-typist/

## Requirements

- Node.js >= 22.18
- pnpm

## Run

```bash
pnpm install
pnpm dev
```

Open the URL printed by Vite. Type directly on your keyboard; `Tab` restarts, `Esc` resets.

## Commands

```bash
pnpm build       # typecheck and build for production
pnpm test        # run unit tests
pnpm typecheck   # TypeScript 7 check (tsrs)
pnpm lint        # oxlint
pnpm fmt         # format files (oxfmt)
```

## Stack

React 19, TypeScript 7, Jotai, Pika UI, and plain CSS, built with Vite Plus (Oxlint, Oxfmt, Vitest) and tsrs. Pages deployment runs automatically via GitHub Actions on pushes to `main`.
