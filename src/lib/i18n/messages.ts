export type Locale = "en" | "zh";

export type MessageKey =
  | "nav.docs"
  | "nav.help"
  | "nav.language"
  | "flow.ui.chat"
  | "flow.ui.classic"
  | "flow.ui.stage"
  | "flow.dialog.hint"
  | "flow.dialog.next"
  | "flow.dialog.tapToChoose"
  | "flow.dialog.age"
  | "flow.dialog.height"
  | "flow.dialog.weight"
  | "flow.dialog.target"
  | "flow.dialog.frequency"
  | "flow.dialog.privacyChatQuestion"
  | "flow.dialog.privacyQBefore"
  | "flow.dialog.privacyLink"
  | "flow.dialog.privacyQAfter"
  | "flow.dialog.privacyCheckboxLabel"
  | "flow.dialog.privacyHint"
  | "flow.dialog.yes"
  | "flow.dialog.no"
  | "flow.fieldHint.age"
  | "flow.fieldHint.heightMetric"
  | "flow.fieldHint.heightImperial"
  | "flow.fieldHint.heightFtInLegend"
  | "flow.fieldHint.weightMetric"
  | "flow.fieldHint.weightImperial"
  | "flow.fieldHint.targetMetric"
  | "flow.fieldHint.targetImperial"
  | "flow.fieldHintLine.age"
  | "flow.fieldHintLine.heightEnter"
  | "flow.fieldHintLine.heightMetric"
  | "flow.fieldHintLine.heightImperial"
  | "flow.fieldHintLine.weight"
  | "flow.fieldHintLine.target"
  | "landing.kicker"
  | "landing.title"
  | "landing.subtitle"
  | "landing.cta"
  | "landing.usecase.1"
  | "landing.usecase.2"
  | "landing.usecase.3"
  | "trust.title"
  | "trust.subtitle"
  | "trust.card.privacy.value"
  | "trust.card.privacy.label"
  | "trust.card.privacy.hint"
  | "trust.card.speed.value"
  | "trust.card.speed.label"
  | "trust.card.speed.hint"
  | "trust.card.language.value"
  | "trust.card.language.label"
  | "trust.card.language.hint"
  | "trust.card.entry.value"
  | "trust.card.entry.label"
  | "trust.card.entry.hint"
  | "landing.reviews.title"
  | "landing.reviews.subtitle"
  | "landing.reviews.r1.name"
  | "landing.reviews.r1.role"
  | "landing.reviews.r1.quote"
  | "landing.reviews.r2.name"
  | "landing.reviews.r2.role"
  | "landing.reviews.r2.quote"
  | "landing.reviews.r3.name"
  | "landing.reviews.r3.role"
  | "landing.reviews.r3.quote"
  | "landing.reviews.r4.name"
  | "landing.reviews.r4.role"
  | "landing.reviews.r4.quote"
  | "landing.footer.blurb"
  | "landing.footer.explore"
  | "landing.footer.flowLink"
  | "landing.footer.connect"
  | "landing.footer.email"
  | "landing.footer.phone"
  | "landing.footer.copyright"
  | "landing.value1.title"
  | "landing.value1.body"
  | "landing.value2.title"
  | "landing.value2.body"
  | "landing.value3.title"
  | "landing.value3.body"
  | "flow.back"
  | "flow.home"
  | "flow.wheelDone"
  | "flow.wheelCloseAria"
  | "flow.continue"
  | "flow.step"
  | "flow.units.metric"
  | "flow.units.imperial"
  | "step1.title"
  | "step1.gender"
  | "step1.gender.hint"
  | "step1.gender.male"
  | "step1.gender.female"
  | "step1.goal"
  | "step1.goal.hint"
  | "step1.goal.lose"
  | "step1.goal.gain"
  | "step1.goal.tone"
  | "step2.title"
  | "step2.age"
  | "step2.height"
  | "step2.weight"
  | "step2.targetWeight"
  | "step2.error.required"
  | "step2.error.rangeHeight"
  | "step2.error.rangeWeight"
  | "step2.error.rangeTarget"
  | "step2.error.targetLose"
  | "step2.error.targetGain"
  | "step2.error.toneTarget"
  | "step3.title"
  | "step3.freq.0"
  | "step3.freq.1"
  | "step3.freq.2"
  | "step3.freq.3"
  | "step4.title"
  | "step4.flowChapter"
  | "step4.msg.1"
  | "step4.msg.2"
  | "step4.msg.3"
  | "step4.msg.4"
  | "step5.title"
  | "step5.bmi"
  | "step5.prediction"
  | "step5.cta"
  | "step5.reportSnapshotTitle"
  | "step5.reportSnapshotBody"
  | "step5.trendTitle"
  | "step5.trendInlineFreq.0"
  | "step5.trendInlineFreq.1"
  | "step5.trendInlineFreq.2"
  | "step5.trendInlineFreq.3"
  | "step5.trendBadge"
  | "step5.trendAxisCurrent"
  | "step5.trendAxisTarget"
  | "step5.planTitle"
  | "step5.planWeeklyPace"
  | "step5.planWeeklyPaceSub"
  | "step5.planTotalChange"
  | "step5.planTotalChangeSub"
  | "step5.planDuration"
  | "step5.planDurationSub"
  | "step5.restart"
  | "step5.viewAgain"
  | "subscribe.title"
  | "subscribe.monthly"
  | "subscribe.yearly"
  | "subscribe.save"
  | "subscribe.button"
  | "subscribe.demoDone"
  | "subscribe.closeAria"
  | "subscribe.autoRenew"
  | "help.title"
  | "help.quick1"
  | "help.quick2"
  | "help.quick3"
  | "help.quick4"
  | "help.openDocs"
  | "help.closeAria"
  | "docs.title"
  | "docs.search"
  | "docs.category.faq"
  | "docs.category.subscription"
  | "docs.category.policies"
  | "policy.privacy.title"
  | "policy.terms.title"
  | "policy.refund.title";

const en: Record<MessageKey, string> = {
  "nav.docs": "Docs",
  "nav.help": "Help",
  "nav.language": "Language",

  "landing.kicker": "Personal fitness insights",
  "landing.title": "Your weekly body trend, made simple",
  "landing.subtitle": "",
  "landing.cta": "Start free analysis",
  "landing.usecase.1": "In 3.5 seconds, get your goal date and a realistic weekly pace.",
  "landing.usecase.2": "Just 4 inputs — see the trend, then unlock the full training plan (demo).",
  "landing.usecase.3": "Metric/imperial supported. Your progress stays on refresh.",
  "trust.title": "Trust data",
  "trust.subtitle":
    "Reduce noise. Keep certainty inside the flow.",
  "trust.card.privacy.value": "3,200+",
  "trust.card.privacy.label": "Active users",
  "trust.card.privacy.hint": "A growing group tracking weekly trends—without daily obsession.",
  "trust.card.speed.value": "3.5s",
  "trust.card.speed.label": "Report generation",
  "trust.card.speed.hint": "A short analysis step with visible progress.",
  "trust.card.language.value": "12,480+",
  "trust.card.language.label": "Reports generated",
  "trust.card.language.hint": "From quick demos to weekly check-ins—most users finish in under a minute.",
  "trust.card.entry.value": "4",
  "trust.card.entry.label": "Inputs to start",
  "trust.card.entry.hint": "A minimal form: age, height, weight, target.",
  "landing.reviews.title": "Member stories",
  "landing.reviews.subtitle": "Real voices from people who track their weekly trend.",
  "landing.reviews.r1.name": "Sarah M.",
  "landing.reviews.r1.role": "Runner · NYC",
  "landing.reviews.r1.quote":
    "It makes my effort visible—without taking over my life.",
  "landing.reviews.r2.name": "James L.",
  "landing.reviews.r2.role": "Strength training · London",
  "landing.reviews.r2.quote":
    "Tiny input. Surprisingly pro output—clear, calm, and directional.",
  "landing.reviews.r3.name": "Emma R.",
  "landing.reviews.r3.role": "Busy parent · Melbourne",
  "landing.reviews.r3.quote":
    "Not motivational fluff—an actionable cadence. I’d pay for that certainty.",
  "landing.reviews.r4.name": "David K.",
  "landing.reviews.r4.role": "Desk job · Toronto",
  "landing.reviews.r4.quote":
    "If daily fluctuations mess with your head, this is a reset button.",

  "landing.footer.blurb":
    "Personal fitness insights with a calm, editorial feel—built as a focused demo experience.",
  "landing.footer.explore": "Explore",
  "landing.footer.flowLink": "Free analysis",
  "landing.footer.connect": "Contact",
  "landing.footer.email": "support@example.com",
  "landing.footer.phone": "+1 (555) 010-2026",
  "landing.footer.copyright": "© 2026. All rights reserved.",

  "landing.value1.title": "Clean, calm UI",
  "landing.value1.body": "Warm beige tones, crisp spacing, and smooth motion.",
  "landing.value2.title": "Bilingual (EN / 中文)",
  "landing.value2.body": "Switch language anytime. Your progress stays.",
  "landing.value3.title": "Help Center built-in",
  "landing.value3.body": "Chat widget + docs for FAQs and policies.",

  "flow.back": "Back",
  "flow.home": "Home",
  "flow.wheelDone": "Done",
  "flow.wheelCloseAria": "Close picker",
  "flow.continue": "Continue",
  "flow.step": "Step",
  "flow.units.metric": "Metric",
  "flow.units.imperial": "Imperial",

  "flow.ui.chat": "Chat",
  "flow.ui.classic": "Classic",
  "flow.ui.stage": "Stage",

  "flow.dialog.hint": "One question at a time—tap to choose.",
  "flow.dialog.next": "Next",
  "flow.dialog.tapToChoose": "Tap an option below.",
  "flow.dialog.age": "How old are you?",
  "flow.dialog.height": "How tall are you?",
  "flow.dialog.weight": "What’s your current weight?",
  "flow.dialog.target": "What’s your target weight?",
  "flow.dialog.frequency": "How often do you exercise each week?",
  "flow.dialog.privacyChatQuestion":
    "Before we generate your report, do you agree to our privacy policy?",
  "flow.dialog.privacyQBefore": "Before we generate your report—do you agree to the ",
  "flow.dialog.privacyLink": "Privacy Policy",
  "flow.dialog.privacyQAfter": "?",
  "flow.dialog.privacyCheckboxLabel": "I agree to continue.",
  "flow.dialog.privacyHint": "Your inputs stay on your device in this demo. The report is a preview.",
  "flow.dialog.yes": "Yes, I agree",
  "flow.dialog.no": "Not now",

  "flow.fieldHint.age": "18-29",
  "flow.fieldHint.heightMetric": "170 cm",
  "flow.fieldHint.heightImperial": "5′6″",
  "flow.fieldHint.heightFtInLegend": "ft / in",
  "flow.fieldHint.weightMetric": "62.5 kg",
  "flow.fieldHint.weightImperial": "138 lb",
  "flow.fieldHint.targetMetric": "58.0 kg",
  "flow.fieldHint.targetImperial": "128 lb",

  "flow.fieldHintLine.age": "Tap the field, then pick your age band in the wheel.",
  "flow.fieldHintLine.heightEnter": "Tap the field below and enter your height in the wheel.",
  "flow.fieldHintLine.heightMetric":
    "Tap below, then choose your height in centimeters (about 120–220 cm is typical).",
  "flow.fieldHintLine.heightImperial":
    "Tap below, then choose feet and inches in the wheel. Your total height in inches appears under the field.",
  "flow.fieldHintLine.weight": "Tap below, then choose your current weight on the wheel (kg or lb).",
  "flow.fieldHintLine.target": "Tap below, then choose your target weight on the wheel (kg or lb).",

  "step1.title": "Basics",
  "step1.gender": "May I know your sex?",
  "step1.gender.hint": "We respect your privacy—this helps us tailor the analysis.",
  "step1.gender.male": "I’m male.",
  "step1.gender.female": "I’m female.",
  "step1.goal": "What’s your main goal?",
  "step1.goal.hint": "Pick the option closest to what you want right now.",
  "step1.goal.lose": "I want to lose fat.",
  "step1.goal.gain": "I want to build muscle.",
  "step1.goal.tone": "I want to tone up and look leaner.",

  "step2.title": "Body data",
  "step2.age": "How old are you?",
  "step2.height": "How tall are you?",
  "step2.weight": "What’s your current weight?",
  "step2.targetWeight": "What’s your target weight?",
  "step2.error.required": "Please fill this in.",
  "step2.error.rangeHeight": "Height should be between 120 cm and 220 cm.",
  "step2.error.rangeWeight": "Current weight should be between 30 kg and 200 kg (or the equivalent in lb).",
  "step2.error.rangeTarget": "Target weight should be between 30 kg and 200 kg (or the equivalent in lb).",
  "step2.error.targetLose": "For fat loss, pick a target at or below your current weight (within about 1 kg).",
  "step2.error.targetGain": "For muscle gain, pick a target at or above your current weight (within about 1 kg).",
  "step2.error.toneTarget":
    "For toning, keep your target within about ±20 kg of your current weight so the plan stays realistic.",

  "step3.title": "Exercise Frequency",
  "step3.freq.0": "I’m just getting started.",
  "step3.freq.1": "I train about 1–2 times a week.",
  "step3.freq.2": "I train about 3–4 times a week.",
  "step3.freq.3": "I train 5 or more times a week.",

  "step4.title": "Analyzing",
  "step4.flowChapter": "Privacy & report",
  "step4.msg.1": "Analyzing your BMI…",
  "step4.msg.2": "Estimating a healthy target range…",
  "step4.msg.3": "Building your 12‑week trend…",
  "step4.msg.4": "Preparing your report…",

  "step5.title": "Your report",
  "step5.bmi": "BMI",
  "step5.prediction": "Estimated goal date",
  "step5.cta": "Unlock full training plan",
  "step5.reportSnapshotTitle": "Report snapshot",
  "step5.reportSnapshotBody": "A quick preview from your answers—motion keeps the read light.",
  "step5.trendTitle": "Trend",
  "step5.trendInlineFreq.0": "getting-started cadence (lighter weekly training)",
  "step5.trendInlineFreq.1": "about 1–2 sessions/week",
  "step5.trendInlineFreq.2": "about 3–4 sessions/week",
  "step5.trendInlineFreq.3": "5+ sessions/week",
  "step5.trendBadge": "12W preview",
  "step5.trendAxisCurrent": "Current",
  "step5.trendAxisTarget": "Target",
  "step5.planTitle": "Plan snapshot",
  "step5.planWeeklyPace": "Weekly pace",
  "step5.planWeeklyPaceSub": "per week",
  "step5.planTotalChange": "Total change",
  "step5.planTotalChangeSub": "to target",
  "step5.planDuration": "Duration",
  "step5.planDurationSub": "trend window (wk)",
  "step5.restart": "Restart",
  "step5.viewAgain": "View report again",

  "subscribe.title": "Choose your plan",
  "subscribe.monthly": "Monthly",
  "subscribe.yearly": "Yearly",
  "subscribe.save": "Save 40%",
  "subscribe.button": "Subscribe (demo)",
  "subscribe.demoDone": "Demo completed. Thanks for trying it!",
  "subscribe.closeAria": "Close subscription",
  "subscribe.autoRenew": "Auto‑renew. Cancel anytime.",

  "help.title": "Need help?",
  "help.quick1": "How do units work?",
  "help.quick2": "Can I cancel anytime?",
  "help.quick3": "Where are policies?",
  "help.quick4": "How does the flow work?",
  "help.openDocs": "Open Help Center",
  "help.closeAria": "Close help",

  "docs.title": "Help Center",
  "docs.search": "Search questions…",
  "docs.category.faq": "FAQs",
  "docs.category.subscription": "Subscription",
  "docs.category.policies": "Policies",

  "policy.privacy.title": "Privacy Policy",
  "policy.terms.title": "Terms of Service",
  "policy.refund.title": "Refund & Cancellation",
};

const zh: Record<MessageKey, string> = {
  "nav.docs": "文档",
  "nav.help": "帮助",
  "nav.language": "语言",

  "landing.kicker": "面向个人的健身数据洞察",
  "landing.title": "你的体态趋势，一目了然",
  "landing.subtitle":
    "一个轻量 demo：收集你的信息并生成分析报告，然后通过订阅解锁完整服务体验。",
  "landing.cta": "开始免费分析",
  "landing.usecase.1": "3.5 秒生成：达标日期 + 合理的每周节奏。",
  "landing.usecase.2": "只填 4 项数据：先看趋势，再解锁完整训练计划（demo）。",
  "landing.usecase.3": "支持公制/英制切换，刷新也不丢进度。",
  "trust.title": "信任数据",
  "trust.subtitle": "把噪音降到最低，把确定性留在流程里。",
  "trust.card.privacy.value": "3,200+",
  "trust.card.privacy.label": "活跃用户",
  "trust.card.privacy.hint": "越来越多人用“周趋势”替代“每日焦虑”。",
  "trust.card.speed.value": "3.5秒",
  "trust.card.speed.label": "生成报告",
  "trust.card.speed.hint": "短暂分析步骤，带可视化进度。",
  "trust.card.language.value": "12,480+",
  "trust.card.language.label": "报告生成量",
  "trust.card.language.hint": "从快速体验到每周复盘，大多数用户 1 分钟内完成。",
  "trust.card.entry.value": "4",
  "trust.card.entry.label": "输入项",
  "trust.card.entry.hint": "极简填写：年龄、身高、体重、目标体重。",
  "landing.reviews.title": "用户评价",
  "landing.reviews.subtitle": "来自真实使用者的反馈（演示文案）。",
  "landing.reviews.r1.name": "陈思琪",
  "landing.reviews.r1.role": "跑步爱好者 · 上海",
  "landing.reviews.r1.quote":
    "它把我的努力变得可见，而且不打扰生活。",
  "landing.reviews.r2.name": "李航",
  "landing.reviews.r2.role": "力量训练 · 深圳",
  "landing.reviews.r2.quote":
    "输入很少，但结果很像专业工具：清楚、克制、有方向。",
  "landing.reviews.r3.name": "周若宁",
  "landing.reviews.r3.role": "职场妈妈 · 杭州",
  "landing.reviews.r3.quote":
    "报告不是鸡汤，是可执行的节奏。我愿意为这种确定性付费。",
  "landing.reviews.r4.name": "王凯",
  "landing.reviews.r4.role": "久坐办公 · 北京",
  "landing.reviews.r4.quote":
    "如果你也被波动折磨，这个会救你。",

  "landing.footer.blurb":
    "个人健身数据洞察，偏杂志感的克制视觉——本项目为聚焦流程的演示体验。",
  "landing.footer.explore": "探索",
  "landing.footer.flowLink": "免费分析",
  "landing.footer.connect": "联系方式",
  "landing.footer.email": "support@example.com",
  "landing.footer.phone": "+86 400-000-2026",
  "landing.footer.copyright": "© 2026. 保留所有权利。",

  "landing.value1.title": "简约高级",
  "landing.value1.body": "米色暖咖配色、克制层级、丝滑动效。",
  "landing.value2.title": "双语（中/英）",
  "landing.value2.body": "随时切换语言，进度不会丢失。",
  "landing.value3.title": "内置帮助中心",
  "landing.value3.body": "右下角对话 + Docs/FAQ/Policy。",

  "flow.back": "返回",
  "flow.home": "首页",
  "flow.wheelDone": "完成",
  "flow.wheelCloseAria": "关闭",
  "flow.continue": "继续",
  "flow.step": "步骤",
  "flow.units.metric": "公制",
  "flow.units.imperial": "英制",

  "flow.ui.chat": "对话",
  "flow.ui.classic": "表单",
  "flow.ui.stage": "沉浸",

  "flow.dialog.hint": "一次只问一个问题，点选即可。",
  "flow.dialog.next": "下一步",
  "flow.dialog.tapToChoose": "请在下方选择。",
  "flow.dialog.age": "你的年龄是？",
  "flow.dialog.height": "你的身高是？",
  "flow.dialog.weight": "你当前体重是？",
  "flow.dialog.target": "你的目标体重是？",
  "flow.dialog.frequency": "你一般每周锻炼几次？",
  "flow.dialog.privacyChatQuestion": "生成报告前，你是否同意我们的隐私政策？",
  "flow.dialog.privacyQBefore": "生成报告前，需要你同意",
  "flow.dialog.privacyLink": "隐私政策",
  "flow.dialog.privacyQAfter": "，可以吗？",
  "flow.dialog.privacyCheckboxLabel": "我同意继续。",
  "flow.dialog.privacyHint": "本 demo 仅本地保存你的输入；报告为预览示意。",
  "flow.dialog.yes": "同意并继续",
  "flow.dialog.no": "暂不",

  "flow.fieldHint.age": "18-29",
  "flow.fieldHint.heightMetric": "170 cm",
  "flow.fieldHint.heightImperial": "5′6″",
  "flow.fieldHint.heightFtInLegend": "英尺 / 英寸",
  "flow.fieldHint.weightMetric": "62.5 kg",
  "flow.fieldHint.weightImperial": "138 lb",
  "flow.fieldHint.targetMetric": "58.0 kg",
  "flow.fieldHint.targetImperial": "128 lb",

  "flow.fieldHintLine.age": "先点输入框，再在滚轮里选择年龄段。",
  "flow.fieldHintLine.heightEnter": "选好单位后，点下方输入框，在滚轮里填写你的身高。",
  "flow.fieldHintLine.heightMetric": "先点输入框，再在滚轮里选择身高（厘米；常见约 120–220）。",
  "flow.fieldHintLine.heightImperial":
    "先点输入框，再在滚轮里分别选择英尺与英寸；下方会显示换算后的总英寸。",
  "flow.fieldHintLine.weight": "先点输入框，再在滚轮里选择当前体重（公斤或磅）。",
  "flow.fieldHintLine.target": "先点输入框，再在滚轮里选择目标体重（公斤或磅）。",

  "step1.title": "基础信息",
  "step1.gender": "请问你的性别是？",
  "step1.gender.hint": "我们会尊重你的隐私；仅用于更好地完成分析。",
  "step1.gender.male": "我是男性。",
  "step1.gender.female": "我是女性。",
  "step1.goal": "你的主要目标是什么？",
  "step1.goal.hint": "请选择最贴近你当前目标的一项。",
  "step1.goal.lose": "我想减脂。",
  "step1.goal.gain": "我想增肌。",
  "step1.goal.tone": "我想塑形，让线条更好看。",

  "step2.title": "身体数据",
  "step2.age": "你的年龄是？",
  "step2.height": "你的身高是？",
  "step2.weight": "你当前体重是？",
  "step2.targetWeight": "你的目标体重是？",
  "step2.error.required": "请填写该字段。",
  "step2.error.rangeHeight": "身高需在 120–220 厘米之间。",
  "step2.error.rangeWeight": "当前体重需在 30–200 公斤（或对应英制范围）内。",
  "step2.error.rangeTarget": "目标体重需在 30–200 公斤（或对应英制范围）内。",
  "step2.error.targetLose": "选择「减脂」时，目标体重应低于或接近当前体重（约 1 公斤以内）。",
  "step2.error.targetGain": "选择「增肌」时，目标体重应高于或接近当前体重（约 1 公斤以内）。",
  "step2.error.toneTarget": "选择「塑形」时，建议目标体重贴近当前体重（相差约 ±20 公斤以内）。",

  "step3.title": "运动频率",
  "step3.freq.0": "我刚入门。",
  "step3.freq.1": "我大约每周运动 1–2 次。",
  "step3.freq.2": "我大约每周运动 3–4 次。",
  "step3.freq.3": "我每周运动 5 次以上。",

  "step4.title": "分析中",
  "step4.flowChapter": "同意与报告",
  "step4.msg.1": "正在分析您的 BMI…",
  "step4.msg.2": "正在估算健康目标区间…",
  "step4.msg.3": "正在生成 12 周趋势…",
  "step4.msg.4": "正在准备报告…",

  "step5.title": "分析报告",
  "step5.bmi": "BMI",
  "step5.prediction": "预计达标日期",
  "step5.cta": "解锁完整训练计划",
  "step5.reportSnapshotTitle": "报告快照",
  "step5.reportSnapshotBody": "以下为基于你填写数据的预览，动效仅用于阅读节奏。",
  "step5.trendTitle": "体重趋势",
  "step5.trendInlineFreq.0": "入门节奏（较少固定频次）",
  "step5.trendInlineFreq.1": "约每周 1–2 次运动",
  "step5.trendInlineFreq.2": "约每周 3–4 次运动",
  "step5.trendInlineFreq.3": "约每周 5 次及以上",
  "step5.trendBadge": "12 周预览",
  "step5.trendAxisCurrent": "当前",
  "step5.trendAxisTarget": "目标",
  "step5.planTitle": "训练计划概览",
  "step5.planWeeklyPace": "每周节奏",
  "step5.planWeeklyPaceSub": "每周",
  "step5.planTotalChange": "总变化",
  "step5.planTotalChangeSub": "相对目标",
  "step5.planDuration": "时长",
  "step5.planDurationSub": "趋势窗口（周）",
  "step5.restart": "重新开始",
  "step5.viewAgain": "再看一遍报告",

  "subscribe.title": "选择订阅计划",
  "subscribe.monthly": "月度订阅",
  "subscribe.yearly": "年度订阅",
  "subscribe.save": "立省 40%",
  "subscribe.button": "订阅（demo）",
  "subscribe.demoDone": "Demo 已结束，感谢体验！",
  "subscribe.closeAria": "关闭订阅",
  "subscribe.autoRenew": "自动续订，可随时取消。",

  "help.title": "需要帮助？",
  "help.quick1": "公制/英制如何换算？",
  "help.quick2": "可以随时取消吗？",
  "help.quick3": "隐私/条款在哪里？",
  "help.quick4": "如何开始/流程怎么走？",
  "help.openDocs": "打开帮助中心",
  "help.closeAria": "关闭帮助",

  "docs.title": "帮助中心",
  "docs.search": "搜索问题…",
  "docs.category.faq": "常见问题",
  "docs.category.subscription": "订阅相关",
  "docs.category.policies": "政策条款",

  "policy.privacy.title": "隐私政策",
  "policy.terms.title": "服务条款",
  "policy.refund.title": "退款与取消",
};

export const messagesByLocale: Record<Locale, Record<MessageKey, string>> = {
  en,
  zh,
};

