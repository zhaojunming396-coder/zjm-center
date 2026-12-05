# Photography：新增系列

页面结构不变。日常只需使用项目根目录的统一命令：

```sh
npm run photo
```

## 最快流程：三步

1. 在 `public/photography/` 下新建一个系列文件夹，把照片放进去。
2. 在项目根目录执行 `npm run photo`。所有新文件夹会一次扫描，自动生成对应的 `content/photography/<slug>.json`。
3. 打开终端提示的 JSON 文件，填写 `title`、`year`，将 `draft` 改为 `false`。`location`、`category` 可以留空；图片列表、尺寸、路径无需手填。建议补充每张照片准确的 `alt`。

本地预览：导入或编辑 JSON 后重启 `npm run dev`。
上线：运行 `npm run build`，再部署生成的 `out/`。这是本地文件导入流程，没有浏览器上传后台，也不会自动上传到外部服务。

## 文件夹示例：一组 20 张

```text
public/photography/
  my-series-2026/
    01.jpg
    02.jpg
    ...
    20.jpg
    _derived/             # 脚本生成，不用手动维护
content/photography/
  my-series-2026.json      # 脚本生成，填写标题和年份
```

推荐使用小写英文加连字符的文件夹名。含空格、大写或中文的文件夹也可扫描：脚本规范化生成 slug，不重命名原文件夹；纯中文名称使用稳定的 `series-<短哈希>`。如有重复 slug，会指出冲突并跳过，不会随意添加数字后缀。

图片按文件名自然排序，`02.jpg` 在 `10.jpg` 前，推荐统一命名为 `01.jpg` / `02.jpg` 或 `001.jpg` / `002.jpg`。只读取系列文件夹第一层；忽略隐藏文件和生成的 `_derived/`。排序结果写入 `images[]` 后保持不变。

## 封面规则

新系列按以下优先级查找，文件扩展名大小写不敏感：

1. `cover.jpg`
2. `cover.jpeg`
3. `cover.png`
4. `cover.webp`
5. 都没有时，使用排序后的第一张图片。

没有 cover 文件不会报错。`cover` 保存的是 `images[]` 中的图片 `id`，通常就是原文件名。封面文件也会出现在完整图片序列中；如果不需要额外封面文件，直接让首图兼任封面即可。

## Metadata

默认生成草稿模板：`title` 为 `ADD SERIES TITLE`，`year` 为空，`draft` 为 `true`。填写后例如：

```json
{
  "slug": "my-series-2026",
  "sourceFolder": "my-series-2026",
  "title": "我的摄影系列",
  "year": "2026",
  "location": "",
  "category": "",
  "draft": false,
  "cover": "01.jpg",
  "images": [
    {
      "id": "01.jpg",
      "type": "photo",
      "width": 3000,
      "height": 2000,
      "src": "/photography/my-series-2026/_derived/001-01-1600.webp",
      "fullSrc": "/photography/my-series-2026/01.jpg",
      "alt": "请替换为这张照片的简短描述",
      "sources": [
        { "src": "/photography/my-series-2026/_derived/001-01-960.webp", "width": 960 },
        { "src": "/photography/my-series-2026/_derived/001-01-1600.webp", "width": 1600 },
        { "src": "/photography/my-series-2026/_derived/001-01-2400.webp", "width": 2400 }
      ]
    }
  ]
}
```

以上尺寸仅为示例，实际全部自动读取。图片不会放大，较小图片会生成较少尺寸。`sourceFolder` 记录实际文件夹名，即使你修改了 slug，重复扫描仍能识别并保留原配置。location/category 可为空，description 可选。数据读取入口是 `src/data/photography.ts`，类型在 `src/data/photography-types.ts`。

## 不覆盖策略

`npm run photo` 只创建新系列：已有 metadata、手写标题、slug、封面、images 顺序、alt 和草稿状态都不会被改写，已有系列的预览副本也不会重新生成。即使传入新的标题参数，也不会覆盖旧配置。

如果后来向已有系列文件夹新增照片，脚本仍会跳过该系列；它不会擅自重建图片列表。此命令用于新增系列，已有系列的增删图需要另外明确编辑 metadata。不要为了重新扫描而直接删除自己的手写配置。

脚本会检查重复 slug（包含草稿）、缺失字段、无效 JSON、缺少 images、无效封面引用、空文件夹、损坏图片和不支持的格式。现有配置若有错误会要求先修复，不会自动改写它。缺少 title/year 的新系列只生成草稿，不会作为真实作品发布。

## 格式与质量

- 支持静态 JPG、JPEG、PNG、WebP，扩展名大小写不敏感。
- HEIC / HEIF 会明确提示先转换为 JPG 或 PNG；不会直接写进浏览器图片列表，也不会偷偷转换原文件。发现尚未转换的 HEIC 时暂停该系列，不创建不完整的 metadata。将同名转换副本放入同一文件夹，例如 `02.HEIC` 对应 `02.jpg`，再运行即可；原 HEIC 可以保留，但不会进入浏览器列表。其他格式列出文件名后跳过。仅有不支持格式的文件夹不会创建 metadata。
- 损坏图片会阻止该系列导入，避免悄悄少图。动画/多页文件不作为静态照片导入。
- 原文件逐字节保留，不缩小、不重编码。灯箱按需读取网页副本；原文件地址只作为素材档案保留。
- 为列表和普通阅读生成 480 / 640 / 960 / 1280 / 1600 / 最大 2400px 的 WebP 副本，使用经过真实照片对比选定的 **quality 86 有损编码**。保留原比例、EXIF 显示方向和 ICC 色彩配置，不放大、不裁切、不额外锐化或调色。原始文件不改写。
- 普通页面通过已有 `srcSet / sizes` 按显示宽度和 DPR 选择副本。手机 1× 屏通常使用 480px；高密度屏可以使用 960 / 1280px，避免牺牲清晰度。
- Lightbox 只加载当前选中照片的 WebP 衍生图，按实际 contain 显示宽度和设备 DPR 选择 960px 及以上档位（小原图使用现有最大档），不读取或预加载 `fullSrc`。原始文件仍保留作 source archive。灯箱不主动预加载相邻图片或整个系列；加载时显示简短提示并淡入，失败或超过 12 秒有明确提示。原有关闭、键盘和滑动逻辑不变。
- 调整生成参数后，运行 `npm run photo:rebuild` 重建已有系列的 `_derived`。该命令只更新 `images[].src / sources`，保留 title、year、location、category、alt、caption、原图地址、顺序与 presentation。新增系列继续使用 `npm run photo`，不会覆盖现有系列。
- 构建时检查所有 `src / sources / fullSrc` 和 cover 引用；缺失文件会直接报出系列、图片和磁盘路径，阻止构建。
- 放在 `public/` 的原文件部署后也是可访问资源；私人母版请另存。预览副本不保留 EXIF；原文件保持原样。

## 可选命令

```sh
# 仅检查，不写 metadata 或图片副本
npm run photo -- --dry-run

# 一组一次填好，省去编辑标题/年份
npm run photo -- my-series-2026 --title "我的摄影系列" --year "2026"

# 可选地点、分类、说明及指定封面
npm run photo -- my-series-2026 --title "我的摄影系列" --year "2026" --location "" --category "" --cover "02.jpg"

# 查看帮助 / 运行导入回归检查
npm run photo -- --help
npm run test:photo
```

指定封面不存在时，会提示并退回 cover.* 或排序首图。旧命令 `npm run photography:import` 保留为同一流程的别名，也遵守不覆盖策略。

## 现有 Archive / Film

首页展示主摄影和两组精选，Archive 使用已确认的 v4 编辑式布局，详情保留原始比例。新导入不会改变现有系列的策展顺序。

数据类型预留 `photo` / `video`，但当前导入器只处理照片，没有新增视频播放器或其他视觉界面。

## 拍摄时间与镜头参数（2026-12 收尾）

新增系列的 `npm run photo` 会从原文件 EXIF 读取 `takenAt`（原始拍摄日期时间）、机身、镜头型号、实际焦距、光圈、快门、ISO、曝光补偿；页面与灯箱只显示存在的字段。导入预览图前读取，原文件不改写。字段不存在就留空，不能用文件创建/修改时间或导出时间替代拍摄时间；原始时区缺失时不擅自加时区；不读取或公开 GPS。

已有系列补齐缺失参数：

```sh
npm run photo:metadata             # 只读检查
npm run photo:metadata -- --write  # 从 fullSrc 补齐缺失字段，保留手工参数与全部策展信息
```

现有原文件可能已经被导出软件去掉 EXIF，因此不能承诺每张照片参数齐全。保留已有可靠数据，不能从图片内容猜相机、镜头、时间。HEIC/RAW 仍走原有安全转换流程，转换前应保留母版和可读取的原始 EXIF；转换后缺失的字段需要从原文件核实后补录。

给已有系列添加新照片仍需明确追加 metadata，并调整 `presentation`；默认导入器只创建新系列，不会自动覆盖已有列表。之后交付照片按：保留原件 → 读取时间/参数 → 生成原比例网页图 → 填写准确 alt → 确认系列与顺序 → 页面/灯箱检查。

参数数据例：`takenAt: "2026-12-03T14:22:30+08:00"`，`camera.lens: "RF24-70mm F2.8 L IS USM"`。这是格式示例，不会自动填进实际作品。
