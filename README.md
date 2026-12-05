# JUNMING ZHAO — Portfolio

以排版、留白和微交互为核心的个人作品集。使用 Next.js App Router、TypeScript、Tailwind CSS 4 和 Framer Motion。

## 本地运行

需要 Node.js 20.9 或更高版本。在项目根目录运行：

```sh
npm install
npm run dev
```

访问 http://localhost:3000。

```sh
npm run typecheck
npm run build
```

生产构建输出 `out/` 静态站点，当前不使用 `next start`。后续需要服务器功能时再调整 `next.config.ts`。

## 页面与内容

- `/`：姓名与辅助身份 → Photography → Fitness AI → About → Footer。
- `/work/fitness-ai`：Fitness AI 真实产品 Case Study。
- `/photography`：摄影系列 Archive。
- `/photography/[slug]`：每组作品独立排版，支持 Lightbox。

首页采用已经确认的摄影主导布局，只展示可浏览的 Photography 和 Fitness AI。JUNMING ZHAO 为主标题，VISUAL CREATOR & CREATIVE TECHNOLOGIST 为辅助身份；桌面和手机均展示真实摄影与训练界面，图片保留原比例。

## 文件结构

```text
src/
  app/
    page.tsx                    # 首页
    work/fitness-ai/page.tsx     # Fitness AI
    photography/page.tsx        # 摄影 Archive
    photography/[slug]/page.tsx # 摄影详情
    globals.css                 # 共用设计系统与首页样式
  components/
    home-page.tsx               # 已确认的 v4 编辑式首页
    home-page.module.css        # 首页排版
    site-chrome.tsx             # 共用导航和页脚
    series-directory.tsx        # 摄影系列目录
    case-study/                 # 项目案例组件
    photography/                # 摄影展示、Lightbox、返回逻辑
  data/
    portfolio.ts                # 首页项目与社交链接配置
    case-studies.ts             # Fitness AI 内容与真实截图
    photography.ts              # 摄影 metadata 加载
content/photography/             # 每个系列一个 JSON 配置
public/
  images/fitness-ai/            # 真实运行界面截图
  photography/<series>/        # 每组照片、浏览器副本和响应式派生图
scripts/import-photography.mjs   # npm run photo
```

## 修改内容

1. 在 `src/data/portfolio.ts` 的 `projects` 中编辑已完成项目。每项都需要真实 `href`、图片路径、原始 `imageWidth` / `imageHeight` 和 `imageAlt`；可用 `imageSources` 提供响应式图像。无需统一裁切。
2. 首页的 Fitness AI 预览是 `fitness-weight-reps.png`，摄影开头图为 STILL WATER 的 `n35-water-and-concrete.jpg` 对应的响应式 WebP。完整截图及演示数据说明见 `docs/fitness-ai-assets.md`。
3. 简介在 `profile.about`，辅助身份在 `profile.role`，社交地址在 `socialLinks`。没有真实地址时保持 `null`，正式首页完全隐藏该渠道；Instagram 已配置；GitHub、Email 和 WeChat 暂未配置。
4. 摄影新增系列：把照片放进 `public/photography/<series>/`，运行 `npm run photo`，自动读取可用的拍摄时间与相机、镜头参数；编辑策展信息后预览。已有系列补缺用 `npm run photo:metadata` 只读检查，确认后加 `-- --write`，已有手工参数保留。具体规则见 `docs/photography.md`。发布仍需另行确认。
5. 摄影系列的明确展示顺序与构图保存在各自 JSON 的 `presentation` 中；详见 `docs/photography-presentation.md`。不要通过修改原始照片实现排版。

## 交互与图片加载

- VIEW WORK / WORK / ABOUT 使用框架链接和原有 smooth scroll；返回时由浏览器与 App Router 恢复历史位置。
- 摄影 Archive 的内部返回沿用现有 native history restoration。
- 首页项目链接关闭路由预取，只加载预览素材；摄影详情和 Lightbox 使用响应式 WebP，原始文件保留为素材档案，不默认请求。
- 小图 lazy loading，摄影使用已生成的响应式 WebP；静态导出无需在线图片优化服务。
- 保留键盘焦点、跳至内容和减少动态效果支持；触控设备关闭自定义鼠标。

## 上线配置

域名尚未确定时可正常构建与预览，页面会输出 `noindex, nofollow`，robots 禁止抓取，sitemap 为空；不会写入虚构域名或 localhost canonical。

正式公开前，在部署平台的 **Production 环境变量**设置 `SITE_URL`，值为实际使用的 HTTPS 站点根地址（不要带路径、查询参数或登录信息），然后重新构建。也可复制 `.env.example` 为 `.env.local` 后填写，用于本机验证；不要提交 `.env.local`。

配置后会自动生成每页 canonical、OG / Twitter 分享地址、robots.txt 与包含所有已发布系列的 sitemap.xml。Vercel Preview 环境保持不收录。

`SITE_URL` 仅在服务端 / 构建时读取，不使用 `NEXT_PUBLIC_SITE_URL`，不自动取本地地址或平台临时域名。开发模式始终不收录；localhost / 私网地址不能作为 SEO 域名，误填会给出明确错误。

`/preview/home-a`、`/preview/home-b` 仅在 `npm run dev` 中可访问。生产渲染返回 404，`npm run build` 还会自动移除 `out/preview/` 的 HTML 与路由数据；正式部署必须使用该构建命令。Preview 不进入 sitemap。部署时仅发布 `out/`，不要上传项目根目录、`.env` 或本机 QA 文件。

```sh
npm run typecheck
npm run lint
npm run test:photo
npm run build
```

推荐的部署参数与发布前检查见 [docs/deployment.md](docs/deployment.md)。

## 当前进展与仓库边界

已采用确认的 v4 编辑式布局，摄影资源、Lightbox、拍摄时间与镜头参数导入、身份与 About（C2）均已接通。2026-12-03 完成正式构建和桌面/手机模拟验收，详见 `docs/photography-acceptance.md`。线上部署、真机验收和依赖安全升级仍需后续处理。C3 已完成项目盘点，Hand-ASMR-Lab 是优先打磨的候选，尚未接入网站；Adaptive Training 与 Fitness AI 属于同一项目发展线。GitHub 上传仅保存当前成果，不等于正式部署或启用搜索引擎收录。

仓库保留源码、锁文件、真实界面截图、摄影原文件与 WebP 衍生图。`node_modules/`、`.next/`、`out/`、本地环境变量、`.openai/`、`.agents/` 和 `.playwright-mcp/` 不提交。`.env.example` 保留空的域名配置示例。

历史素材文档中的 `local-source-archive/`、`local-projects/` 与 `local-evidence/` 是本地档案的可移植标记，不代表这些目录随仓库发布；原始校验值、照片内容和策展信息保持不变。
