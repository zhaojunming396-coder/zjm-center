# 添加摄影系列

1. 新建系列文件夹，放入 `01.jpg`、`02.jpg` 等照片。
2. 项目根目录运行 `npm run photo`，扫描所有新系列。
3. 填写生成的 `content/photography/<slug>.json` 中的 title、year，将 draft 改为 false。

location/category 可以为空。cover.jpg/jpeg/png/webp 优先作为封面；没有时自动选首图。
支持 JPG/JPEG/PNG/WebP；HEIC/HEIF 需先转换。原图不变，已有系列配置不会覆盖。
本地重启开发服务器预览；上线需重新构建、部署。详见 `docs/photography.md`。
