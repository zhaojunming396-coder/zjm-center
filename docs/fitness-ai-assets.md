# Fitness AI 真实截图素材清单

采集日期：2026-10-19。统一真实浏览器 viewport 390 × 844，DPR 2；全屏 PNG 为 780 × 1688，局部截图沿用同一缩放。

## 来源与启动

选用项目：`local-projects/fitness-app`。README 标识为 Adaptive Training Companion v0.5，核心 H5 在 `src/pages/workouts/`，最后源文件迭代于 2026-09。原项目另有 Vinext/React/Vite 封装与 npm package-lock.json。README 推荐直接启动 H5 静态服务，本次无需安装或升级依赖。

启动：`python3 -m http.server 8031 --bind 127.0.0.1 --directory <项目目录>`；页面 `/src/pages/workouts/index.html`。

其他候选：2026-07-10 早期 H5 是旧版本；2026-10-17 fitness-miniprogram 为原生微信迁移版，不作为此次 Playwright 网页素材；2026-09-15 margin-reading 是独立阅读项目。

## 数据真实性

所有截图来自真实运行界面，无 AI 生成、界面重绘或 DOM 改写。独立 browser context 未导入原用户记录。按用户明确选择，通过 UI 使用项目内置建议演示：哑铃卧推20kg / 高位下拉45kg，各12次、RIR2；保存2组后由原App计算总结与历史。截图中的时间、容量、进度均为操作演示，不是个人训练成绩。

初次空输入校验由正常点击触发。局部图由 Playwright element screenshot 原生获取，保留组号、字段、操作与错误上下文。采集过程没有改变原项目源码、依赖、lockfile或数据文件。

## 素材清单（先筛选，再接入）

| 文件 | 页面 | 功能 | Case Study 区块 | 推荐 | 原图像素 | 展示尺寸 |
|---|---|---|---|---|---|---|
| [fitness-home.png](<local-evidence/fitness-real/fitness-home.png>) | 今日训练 | 训练日、目标和启动入口 | Hero | 首选 | 780 × 1688 | Desktop 390px / Mobile 100% |
| [fitness-plan.png](<local-evidence/fitness-real/fitness-plan.png>) | 训练详情 | 训练计划、热身和动作目标 | System / Flow | 采用 | 780 × 1688 | Desktop ~340px / Mobile 100% |
| [fitness-record-empty.png](<local-evidence/fitness-real/fitness-record-empty.png>) | 训练中 | 未录入的训练状态 | 备选 | 不采用：与计时页重复 | 780 × 1688 | 390px |
| [fitness-weight-reps.png](<local-evidence/fitness-real/fitness-weight-reps.png>) | 训练中：高位下拉 | 45kg、12次、RIR2 正常输入 | System / Flow | 采用；演示数据 | 780 × 1688 | Desktop ~340px / Mobile 100% |
| [fitness-rest-timer.png](<local-evidence/fitness-real/fitness-rest-timer.png>) | 训练中 | 完成一组、90秒休息与动作切换 | Design / Interaction | 采用；演示数据 | 780 × 1688 | Desktop ~390px / Mobile 100% |
| [fitness-rest-timer-detail.png](<local-evidence/fitness-real/fitness-rest-timer-detail.png>) | 训练中局部 | 休息倒计时、跳过与提醒设置 | 备选组件 | 备用；与全屏计时重复 | 716 × 364 | Desktop ~320px / Mobile 100% |
| [fitness-validation.png](<local-evidence/fitness-real/fitness-validation.png>) | 训练中 | 动作、建议值及缺少输入的错误提示 | 备选交互 | 备用；完整上下文 | 780 × 1688 | 390px |
| [fitness-validation-detail.png](<local-evidence/fitness-real/fitness-validation-detail.png>) | 第1组输入局部 | 重量、次数、RIR、完成按钮与校验 | Design / Component Details | 采用 | 648 × 620 | Desktop ~390px / Mobile 100% |
| [fitness-set-input-detail.png](<local-evidence/fitness-real/fitness-set-input-detail.png>) | 第1组输入局部 | 45kg、12次、RIR2正常填写 | 备选组件 | 备用；与Flow重复 | 648 × 562 | Desktop ~320px / Mobile 100% |
| [fitness-completion.png](<local-evidence/fitness-real/fitness-completion.png>) | 训练已保存 / 总结 | 2/18组、容量及训练总结 | System / Flow | 采用；演示记录 | 780 × 1688 | Desktop ~340px / Mobile 100% |
| [fitness-history.png](<local-evidence/fitness-real/fitness-history.png>) | 训练记录 | 保存后的本地历史条目 | Result备选 | 备用；验证持久化 | 780 × 1688 | 390px |
| [fitness-analytics.png](<local-evidence/fitness-real/fitness-analytics.png>) | 数据分析 | 训练次数、容量、动作表现 | Result备选 | 备用；数据仅为本次演示 | 780 × 1688 | 390px |

计划仅将标注“首选/采用”的6张接入作品集；其余保留为备选，不重复堆入页面。

原图保存在 `local-evidence/fitness-real/`。机器可读清单见同目录 `fitness-ai-assets.json`。

项目现状：当前推荐重量是规则驱动、基于基准与历史；无真实AI模型调用。Case Study 的 AI 叙事仅指开发协作，不把截图描述成模型生成训练计划。

## 实际接入

6张采用原图已复制到 `public/images/fitness-ai/`，与原始浏览器截图逐字节一致，总计约757KB。首页与原训练项目文件保持不变。

素材布局：Hero单张、System三步流程、Design计时与校验细节；手机按原比例纵向阅读，无图片内容裁切。显示演示记录的图均有可见图注说明。
