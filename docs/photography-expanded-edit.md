# Photography — combined edit

首批 16 张与新提供的 35 张，现合为 9 个策展系列，共 51 张；没有漏图、删除作品或重复使用同一文件。名称为按内容拟定的编辑标题，不代表用户已确认的拍摄地或正式项目名。

来源：首批 `local-source-archive/initial-photos/`；新一批 `local-source-archive/additional-photos/`。所有源文件保持原样。已有 16 张公开原图和预览副本未改写；新 JPEG 为逐字节副本。HEIC / CR3 转换说明见下文。

| 顺序 | 系列 | 张数 | 封面 | Opening | Ending |
| --- | --- | ---: | --- | --- | --- |
| 01 | HIGHER GROUND | 8 | 02.jpg | 03.jpg | 04.jpg |
| 02 | STILL WATER | 6 | 01.jpg | n35-water-and-concrete.jpg | 02.jpg |
| 03 | AFTERIMAGES | 7 | 04.png | 04.png | 03.png |
| 04 | PASSING THROUGH | 6 | n04-bridge-cyclists.jpg | n02-street-crossing.webp | n10-hall-through-trees.jpg |
| 05 | FOUND DETAILS | 6 | n01-branch-and-moon.jpg | n01-branch-and-moon.jpg | 03.png |
| 06 | INTO THE MIST | 6 | n21-wall-of-mist.jpg | n21-wall-of-mist.jpg | n14-blue-pool.jpg |
| 07 | COASTAL DAYS | 5 | n29-sunlit-shore.jpg | n29-sunlit-shore.jpg | n25-empty-beach.jpg |
| 08 | IN FLIGHT | 3 | n32-wingbeat.jpg | n32-wingbeat.jpg | n24-birds-and-shore.webp |
| 09 | CUT & COMPOSE | 4 | 01.png | 01.png | 02.png |

## 分组和排版判断

- HIGHER GROUND：将峡谷、远山和山下船只接入原来的山地旅程。经幡开场；两张冷色竖幅山景形成对幅；宽幅远山打开空间；峡谷独立展示；夜景收尾。
- STILL WATER：以新加入的水面 / 混凝土几何开场，随后回到原来的水天对幅；横向湖景和竖向湖景分开错位展示；远处飞鸟收尾。
- AFTERIMAGES：红色群鸟开场，霓虹、暗门洞与人影承接；模糊人物、反光作为不同尺度的残影；湖面群鸟收尾。
- PASSING THROUGH：行人开场，桥上骑行与高脚自行车各自完整展示，车辆停留作为停顿；同一圆形建筑的近景和树间远景组成结尾对幅。不同地点的旅途片段，不声称全部来自同一城市。
- FOUND DETAILS：枯枝与月亮开场；动物近景 / 动物图形标牌形成对照；镜头 / 金属烟灰缸以圆形和三角形、反光表面构成一组；骨骼展陈收尾。
- INTO THE MIST：宽幅水雾开场，峡谷瀑布单独展示；船只激流与大瀑布以蓝色、白色水流形成对幅；人群与蒸汽作为尺度转换；蓝色水池平静收尾。
- COASTAL DAYS：阳光海岸开场；棕榈步道 / 棕榈公路对幅；城市远眺独立展开；空旷沙滩结束。
- IN FLIGHT：近距离展翼海鸥开场；俯视水面群鸟和较远的岸边群鸟形成由近到远、由动到静的结尾。
- CUT & COMPOSE：以街头拼贴开场，接真实街头原片；水上原片与对应拼贴并排。两张新原片与旧重构作品存在明确画面对应关系。

## 日期、地点与格式

山地与静水的 2025–2026 概括现有可读 EXIF 中的已知年份；不为缺少拍摄日期的单张补造精确时间。其他混合 / 未确认日期系列继续使用 UNDATED，在界面显示为 —。海岸组只有 2011 的导出或数字化日期、缺少有效拍摄日期，未据此将作品标为 2011。地点未获得用户确认，location 继续为空；按风格与内容分组。

6 张 HEIC 和 1 张 CR3 由 macOS ImageIO 在本机解码为临时 PNG，再创建全分辨率、无损编码的 WebP 浏览文件。CR3 的系统解码结果为 16-bit PNG，网页文件为 8-bit 表示；“无损编码”不等于原始 RAW 的无损替代，也不代表正式后期版本。RAW / HEIC 源文件完全保留。预览仅采用系统默认解码，没有额外创意调色；可随时用用户正式导出的作品替换浏览副本。

网页继续使用原有导入器生成 960 / 1600 / 最大 2400px 的 WebP 缩小预览，不放大；完整浏览只按当前选中图片加载 fullSrc。原导入脚本、JSX、CSS、路由、Lightbox 与返回位置逻辑均未改动。本轮通过数据完成重新编排。

## 维护入口

`content/photography/*.json` 保存所有系列；`presentation.spreads` 保存明确展示顺序、大小、对齐、配对与停顿。原来的 5 个 slug 保持不变；新增 passing-through、into-the-mist、coastal-days、in-flight。Archive 顺序由 JSON 文件名前缀决定。

完整来源、文件路径与校验值在 `docs/photography-curation.json`；新文件另记录 sourceSha256 和 conversion，避免把转换副本误认为原件。旧 metadata 已在本轮视觉检查目录备份。
