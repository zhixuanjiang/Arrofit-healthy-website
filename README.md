# 健康测评问卷 · Health Quiz Funnel

- 基于 Next.js 的健康类测评落地页与问卷流程：从基础信息、身体数据、运动频率，到全屏分析动画与个性化报告，最后以订阅价格卡片收尾（演示环境，无真实扣费）。  
- A Next.js health quiz funnel: basics → body metrics → activity frequency → full-screen analyzing animation → personalized report → subscription sheet (demo only, no real charges).

## 在线预览 / Live Demo

- 本地运行后访问首页与问卷路径（见下方「运行方式」）。部署到 [Vercel](https://vercel.com/) 或 [Netlify](https://www.netlify.com/) 等支持 Next.js 的平台即可对外预览。  
- Run locally (see **How to Run**), then open the home and flow routes. Deploy to Vercel, Netlify, or any Next.js‑compatible host for a public demo.

## 功能特点 / Features

- 落地页：品牌感布局、动效与信任区块（评论、使用场景等）  
- **问卷三种 UI**：Classic（卡片分步）、Chat（对话气泡）、Stage（舞台沉浸）；入口可在 Step 1 选择，偏好写入 `localStorage`  
- **Step 1**：性别、健身目标（减脂 / 增肌 / 塑形）  
- **Step 2**：公制 / 英制、年龄段、身高、当前体重、目标体重；**统一校验**（范围、目标与目标类型一致性等，`src/lib/flow-validate.ts`）  
- **Step 3**：运动频率；Classic 模式下含隐私政策勾选  
- **Step 4**：强制约 **3.5s** 全屏分析态，动态进度条 + 轮播分析文案  
- **报告页**：BMI、预计达标日期、周趋势曲线（SVG）、计划快照；主按钮打开 **月付 / 年付** 订阅卡片（演示流程）  
- **中英双语**、**Zustand + persist**：刷新后步骤与表单数据可恢复（需完成 hydration）  
- 帮助中心、隐私 / 条款 / 退款等政策子页  

---

- Landing: branded layout, motion, and trust sections (reviews, use cases, etc.)  
- **Three flow UIs**: Classic (card steps), Chat (bubble transcript), Stage (immersive); pick at Step 1, preference stored in `localStorage`  
- **Step 1**: gender, goal (lose / gain / tone)  
- **Step 2**: metric/imperial, age band, height, current & target weight; **shared validation** (bounds + goal consistency in `src/lib/flow-validate.ts`)  
- **Step 3**: workout frequency; privacy checkbox in Classic  
- **Step 4**: ~**3.5s** forced full-screen analyzing state, animated progress bar + rotating status copy  
- **Report**: BMI, estimated goal date, weekly trend chart (SVG), plan snapshot; CTA opens **monthly/yearly** plan sheet (demo checkout)  
- **ZH/EN** copy, **Zustand + persist**: step and flow data survive refresh after rehydration  
- Help center plus privacy / terms / refund policy routes  

## 技术栈 / Tech Stack

- [Next.js 16](https://nextjs.org/)（App Router）+ React 19 + TypeScript  
- [Tailwind CSS v4](https://tailwindcss.com/)  
- [Framer Motion](https://www.framer.com/motion/) – 步骤切换、报告与弹层动效  
- [Zustand](https://zustand-demo.pmnd.rs/) + `persist` – 全局状态与本地持久化  

## 文件结构 / File Structure

```
web/
├── src/
│   ├── app/                    # App Router 页面
│   │   ├── page.tsx          # 落地首页
│   │   ├── flow/page.tsx     # 问卷主流程（FlowShell）
│   │   ├── help/
│   │   └── policies/         # privacy / terms / refund
│   ├── components/
│   │   ├── flow/             # 问卷步骤、对话、舞台、报告与订阅弹层
│   │   ├── landing*.tsx      # 首页各区块
│   │   └── ui/               # 通用 UI 组件
│   ├── lib/
│   │   ├── flow-validate.ts  # Step2 数值边界、滚轮选项与校验同源
│   │   ├── health.ts         # BMI、达标日期、周速率等
│   │   ├── i18n/             # 文案与 useT
│   │   └── ...
│   └── store/
│       └── app-store.ts      # step、flow、step2Sub、step4Sub、订阅态等
├── package.json
├── next.config.ts
└── README.md
```

> 问卷数据键名为 `web-app`（见 `app-store` persist 配置）。订阅为 **演示**，不会产生真实支付。  
> Persist storage key is **`web-app`**. Subscription flow is a **demo** only—no real payment.

## 运行方式 / How to Run

1. 安装依赖：`npm install`  
2. 启动开发服务：`npm run dev`  
3. 浏览器打开 [http://localhost:3000](http://localhost:3000)（落地页）  
4. 进入问卷： [http://localhost:3000/flow](http://localhost:3000/flow)  
5. 生产构建：`npm run build`，然后 `npm run start`  

---

1. Install deps: `npm install`  
2. Start dev server: `npm run dev`  
3. Open [http://localhost:3000](http://localhost:3000) (landing)  
4. Open the quiz: [http://localhost:3000/flow](http://localhost:3000/flow)  
5. Production: `npm run build` then `npm run start`  

## 常用链接与查询参数 / URLs & Query Params

| 说明 / Description | 示例 / Example |
|--------------------|----------------|
| 重置问卷并从 Step 1 开始 | `/flow?start=1` |
| 从政策页返回时恢复 UI 模式 | `/flow?ui=chat` 或 `classic`、`stage` |

## 自定义修改 / Customization

| 修改项 / What to change | 位置 / Where | 说明 / Note |
|------------------------|--------------|--------------|
| 问卷步骤与校验常量 | `src/lib/flow-validate.ts` | 身高/体重上下限、塑形目标与当前体重差等 |
| 健康算法（BMI、预测日期） | `src/lib/health.ts` | 与报告页、趋势图共用 |
| 中英文文案 | `src/lib/i18n/messages.ts` | `MessageKey` 与 `useT` |
| Step 4 时长与轮播间隔 | `src/components/flow/step-4-analyzing.tsx` | `duration`、`setInterval` 毫秒 |
| 订阅展示价格（演示） | `src/components/flow/step-5-report.tsx` → `SubscribeModal` | `monthly` / `yearly` 字符串 |
| 持久化字段 | `src/store/app-store.ts` → `partialize` | 控制哪些状态写入 localStorage |

## 构建与规范 / Build & Lint

```bash
npm run build   # 生产构建
npm run lint    # ESLint（eslint-config-next）
```

## 灵感与参考 / Inspiration & References

- 产品节奏与 funnel 结构参考了业内常见的健康类问卷（如 BetterMe 类 Quiz），实现为独立设计与代码，非 1:1 复刻。  
- The quiz rhythm and funnel structure are informed by common health quiz products (e.g. BetterMe-style flows); this codebase is an independent design and implementation, not a pixel-perfect clone.
