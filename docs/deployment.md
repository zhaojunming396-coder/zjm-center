# 部署与发布前检查

## 当前输出

Next.js App Router 静态导出，构建产物为 `out/`。不需要常驻 Node.js 服务，不使用 `next start`。域名未配置时仍可部署预览，但暂不作为允许搜索引擎收录的正式版本。

## 推荐：Vercel

1. 将项目导入 Vercel，Root Directory 选择包含 `package.json` 的 `junming-portfolio` 目录。
2. Framework 选择 Next.js；安装命令 `npm ci`，构建命令 `npm run build`。保留现有 `output: "export"`；静态目录为 `out`，无需额外服务器。
3. 获得实际 Vercel 生产地址或绑定真实域名后，将该 HTTPS 根地址填入 Production 环境变量 `SITE_URL`。
4. 重新部署，检查首页、Fitness、摄影 Archive、任意摄影详情、Lightbox 与真实 404。

环境变量在构建时读取；之后更换域名必须重新构建。Vercel Preview 环境使用 `VERCEL_ENV=preview`，保持 noindex 与空 sitemap，避免预览地址被收录。

唯一的域名配置是服务端 `SITE_URL`；没有 `NEXT_PUBLIC_SITE_URL`，也不会从请求或临时平台地址推导正式域名。本地 `npm run dev` 无需配置该变量，且始终 noindex。localhost、回环 / 私网地址、HTTP、带路径 / 查询 / 登录信息的地址会被拒绝；错误提示不会输出变量原值。尚未确定真实地址时继续留空。

官方参考：
- https://nextjs.org/docs/app/guides/static-exports
- https://vercel.com/docs/environment-variables

也可把 `out/` 部署到其他静态主机，但必须支持干净 URL：`/photography` 对应 `photography.html`，`/photography/slug` 对应相应 HTML。不要把所有路由都重写为首页；保留 Next.js 导出的 `.txt` / 分段数据文件。未知路径应以 **404 状态**显示 `404.html`。

只发布 `out/`，不发布项目根目录、`.env*`、`.openai/`、`.playwright-mcp/` 或本机检查报告。

## 开发专用 Preview 路由

`/preview/home-a`、`/preview/home-b` 保留本地 A/B 预览，在 `npm run dev` 中正常使用，始终 noindex，且没有 canonical / 分享地址。生产模式由 `src/app/preview/layout.tsx` 调用 `notFound()` 禁用整个 Preview 子树。

静态主机不解析 Next 的响应状态元数据，因此 `npm run build` 在 Next 导出后还会运行 `scripts/finalize-static-export.mjs`，移除 `out/preview/` 下全部 HTML / RSC 文件，保证干净 URL、直接 `.html` 及路由数据地址均不存在。不要绕过该命令直接部署 `next build` 的中间产物。sitemap 始终不包含 Preview；允许收录的正式 robots 也明确排除 `/preview/`。

## Metadata 与资源

- `src/lib/site.ts`：统一 title / description、域名校验、canonical、OG / Twitter。
- `src/app/robots.ts`、`src/app/sitemap.ts`：框架 MetadataRoute，静态生成。
- `src/app/layout.tsx`：viewport、theme color、favicon、Apple touch icon、索引控制。
- `public/og.png`：1200 × 630，无复杂宣传文案，全站共用的排版分享图。
- `src/app/not-found.tsx`：简洁 404，使用既有字体、背景、网格和返回首页链接。

未配置 `SITE_URL` 时：不输出 canonical / OG 图片绝对地址；不使用虚构地址；OG 图片本身已存在。正式地址设置后，所有 12 个当前可浏览页面都会生成对应分享 URL。

社交平台的实际抓取结果需在公网部署后检查；本机验证的是 HTML 标签和图片文件，不代表已经通过平台线上抓取验收。

## 内容与可访问性

首页只有真实 Fitness AI 和 Photography。旧摄影占位 JSON、闲置 Photography 首页入口及演示样式已移除。训练截图里的演示记录为真实运行流程采集，并保留可见说明，不等同于个人训练成绩。

Instagram / GitHub / Email / WeChat 在 `src/data/portfolio.ts` 配置。没有真实地址时保持 `null`，正式首页不渲染该渠道的链接、图标或占位文字；不会发布假 URL。

摄影新增仍为：放入系列文件夹 → `npm run photo` → 填写 JSON 并发布。草稿字段模板与测试 fixture 是必要的开发内容，不会显示在已发布页面。

本轮只修复辅助小字、对比度、点击区域、skip-link 焦点和链接命名；没有改变 Hero、Selected Work 排版或摄影策展顺序。原始照片与训练截图保持字节一致。

## 发布前运行

```sh
npm run typecheck
npm run lint
npm run test:photo
npm run build
```

发布后检查：

- canonical、og:url、og:image 使用真实正式域名；OG 图片返回 200、image/png。
- robots 允许抓取，sitemap 包含首页、Fitness、Archive 和全部已发布摄影系列。
- Home → Fitness → Back 回到原位置。
- Home → Photography → Series → Lightbox → Close → Back 恢复 Archive；继续 Back 返回 Home。
- 首次从 Home 打开 Archive 从顶部开始。
- 随机不存在的地址返回真正的 404。
- 首页没有请求整个摄影系列原图；全图仅在详情 / Lightbox 按需加载。

## 尚待真实信息

正式域名、三个社交地址、部分摄影作品的年份和地点。未知日期与地点不虚构；这些信息不阻止公开浏览现有真实作品。
