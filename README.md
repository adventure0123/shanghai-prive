# Shanghai Privé — GitHub Pages 非商业测试版

英文网站 + Decap CMS 中文编辑器。公开原型仅供测试，不收集个人信息，不支持预约或支付。公开仓库及草稿分支和历史提交均可见，不得上传私人联系方式、患者信息、未经授权的照片或凭据。

## 部署
1. Settings → Pages → Source 选择 GitHub Actions。
2. Actions → Build and deploy editorial prototype → Run workflow（main）。
3. 网站地址：https://adventure0123.github.io/shanghai-prive/
4. 后台地址：https://adventure0123.github.io/shanghai-prive/admin/
5. 仅本地预览可打开 index.html；发布新内容后需要 Actions 重新生成文章索引。

## OAuth（后台登录）
GitHub Pages 不运行服务器代码。使用 Cloudflare Worker 认证中转（免费额度内无托管费，无需 VPS）。
1. 创建 Worker，部署 oauth-worker/worker.mjs。
2. 在 https://github.com/settings/developers 创建 OAuth App，Homepage URL 为网站地址，Authorization callback URL 为实际 Worker 地址 + /callback。
3. Worker Variables and Secrets 设置 SITE_ORIGIN=https://adventure0123.github.io，GITHUB_REPO=adventure0123/shanghai-prive，GITHUB_CLIENT_ID、GITHUB_CLIENT_SECRET 为加密 Secret；不要将凭据提交 GitHub 或发到聊天中。
4. 将 admin/config.yml 的 base_url 改为实际 Worker HTTPS 根地址，再提交。
5. 邀请独立 GitHub 编辑账号为本仓库 collaborator。OAuth public_repo 范围覆盖账号可操作的所有公开仓库，不限本项目；建议用专用账号。不要共享密码。
6. 访问 /admin/，登录，测试草稿、发布、图片上传。发布后等待 Actions 完成再刷新。

## 内容
文章保存为 articles/*.json，照片保存在 images/uploads/。使用压缩的 JPG/WebP，并移除敏感 EXIF 信息。中文笔记只存于公开仓库，不显示在官网。英文标题、摘要和正文需人工审核。暂不支持 AI 翻译及大型视频。运行 python3 scripts/build.py --dist 生成站点。参考照片外链可能失效，备用 SVG 为示意图。GitHub Pages 仅用于非商业原型测试。

## V3.2 页面地图 / 内容编辑
- `/admin/map.html`：按页面区块选择编辑，支持打开对应官网位置。
- `/admin/`：登录后的左侧按首页、服务页面、六大栏目、文章、独立页面及共用区块分组。
- `site-content/*.json` 是独立页面区块配置，由构建脚本生成前台数据。修改通过原有审核发布流程生效。正文、图片和页面字段支持局部预览，不是整页像素级预览。
- 公开测试期间，联系信息、预订、隐私条款、导航布局和医疗边界提示不开放为普通编辑字段。

## V3.2.1 后台缓存修复
页面地图统一进入 `/admin/editor.html?v=321`，构建时使用内容哈希命名的 CMS 配置文件，避免旧版配置被浏览器或 CDN 复用。原 `/admin/` 地址仍可使用，OAuth 地址和权限不变。

## V3.2.2 服务展开区支持图文和关联文章
在「02 三大服务页面」选择对应服务，在「独立页可展开的服务项目」中分别编辑说明、可选配图、关联文章（多选）。先在「04 原创文章」发布，再选择文章；前台只展示已发布且仍存在的文章，文章更新自动反映。默认关联部分现有示例指南，无需重复录入文章。后台局部预览展示已选文章标题和摘要，官网显示完整卡片。

## V3.2.3 正文插图
在「04 原创文章」中使用「正文图文区块」按顺序添加小标题、文字、插图和图片说明。文字区块与图片区块可交替排列，也可在同一区块同时添加文字和图片。旧正文保留在图文区块之前；如要在旧正文段落之间插图，可将原段落移入不同图文区块，再清空原正文开头。封面及文末相册仍独立管理。正文必须含旧正文文字或至少一个有效区块。公开仓库中仅上传有权使用、不含私人资料的素材。

## V3.2.4 统一内容工作台
`/admin/`、`/admin/map.html` 和 `/admin/editor.html` 统一为同一个品牌工作台，默认显示页面地图。使用规范化的 Decap 集合/条目路由定位编辑；CMS 仅在同源内嵌编辑区加载，地图与导航不会因登录被删除。初次登录如回到默认首页集合，尝试一次恢复用户选中的目标。保留独立编辑器备用入口和既有 OAuth；不会读取或额外存储认证凭据。切换项目之前保存草稿。自动测试覆盖路由、初次登录回退决策和构建入口，真实浏览器 OAuth 仍需验收。

## V3.2.5 预览默认图片
官网与 CMS 共用图片默认配置。未上传新图时，服务、栏目、首屏和文章预览使用官网同样的参考图及本地备用图；关联文章显示封面。新上传图片优先显示。预览仍是局部编辑效果，可通过查看已发布官网位置对照。

## V3.2.6 官网同源预览
后台不再单独绘制模拟卡片，构建时从官网 index.html 生成 preview-site.html，共用真实前台 CSS、JS、图片、文章与布局。右侧支持当前已发布 / 编辑后实时预览、手机 / 电脑宽度，以及多位置切换。禁用不适用于 GitHub Pages 哈希路由的 Decap 原生部署预览链接（不影响审核发布）；替换为官网准确位置及同源预览。预览数据只在浏览器中使用，发布仍由 CMS 完成。自动化覆盖21个区块渲染一致性及草稿切换。

## V3.2.7 六大专题工作台
`/admin/#/topics/0` 至 `/admin/#/topics/5`：每个专题集中显示已发布文章、对应官网真实专题页、栏目设置及新增文章入口。新增入口通过 Decap URL 字段默认值机制预填分类；仍使用唯一 articles 集合。未发布草稿仍在审核发布中管理。专题文章索引取当前部署的数据，发布完成后重新打开后台可获得最新列表。

## V3.2.8 发布同步
前台、专题后台、CMS 预览入口按实际内容哈希加载生成数据，而不是固定版本。公开网页与专题后台在打开、恢复焦点及切换页面时请求最新公开 JSON；网页可见且位于首页/文章/专题时每60秒尝试刷新。后台专题另有手动刷新按钮。草稿预览不参与自动同步。发布仍需 GitHub Pages 构建成功；CDN 传播时间不保证。支持中文文章 ID。

## V3.3.0 手机工作台与账号切换
工作台新增账号菜单及明确退出操作，只在用户确认后移除 Decap CMS 本地认证缓存；GitHub 本身的会话另行切换。小屏幕使用可展开栏目导航、紧凑工具栏、单栏专题页面和手机编辑/预览切换。原生编辑器样式基于其 SplitPane 与工具栏结构适配，保留原保存和发布操作。真实手机浏览器需要验收。

## V3.3.1 显式登录入口
页面地图与账号管理弹窗均提供 GitHub 登录入口，直接进入已有 CMS 登录界面；已有编辑路由时保留原位置。原 OAuth 与权限管理不变。

## V3.3.2 媒体发布容错
媒体库新选择的文件使用相对仓库路径，旧绝对公开路径继续兼容；编辑器预览优先读取 Decap 的仓库资源，避免新上传文件尚未部署时只能依赖旧 Pages。合法但已删除的封面回退默认图，正文/相册保留缺图占位，服务项目可选图缺失时隐藏，构建记录警告而不是阻断其他内容。非法路径仍拒绝。不会恢复已删除的照片，也不会修改用户草稿。真实选择操作需要浏览器验收。

## V3.3.3 手机优先管理工作台
默认采用五项底部导航、可折叠页面分类、全宽编辑器及抽屉栏目菜单。专题列表优先显示文章，官网预览可展开；宽屏恢复侧栏和并排布局。保持现有认证、发布、内容和草稿不变。真实设备交互仍需验证。

## V3.3.4 iPhone 编辑工具栏修正
针对手机截图中 Decap 原生工具栏子项仍以 height:100% 撑高、按钮覆盖预览的情况，改为两行网格并显式重置子项高度。手机收起重复预览按钮和外层次要操作，保留原保存、发布、删除及编辑/预览切换。桌面布局不变。

## V3.3.5 版本历史与内容恢复
后台 history.html 读取公开 GitHub 主分支提交和 Pages workflow runs；不需要 token。仅成功部署过的主分支版本可选为内容恢复目标。恢复需在 GitHub Actions 手工运行 restore-content.yml，输入目标 SHA、当前主分支 SHA 和 RESTORE CONTENT。恢复文章及页面 JSON，覆盖历史上传但保留之后新增图片；不改变代码、配置和未合并草稿。以新提交记录恢复，非强制推送，并显式触发 Pages。完整代码回滚另行评估。公开 API 限流时使用 GitHub 原始页面。

## V3.3.6 编辑定位同步
左侧页面定位与 Decap 实际路由使用同一条直接编辑链接。认证期间保留最新目标，默认集合回退时重新定位，原生主动导航同步外层选中项，同一项可重新点击定位。保留独立编辑器作为故障备用入口；无内容、权限或登录配置更改。

## V3.3.7 统一后台导航
嵌入式 CMS 不再显示重复的六个集合侧栏和内容/工作流/快速新建快捷导航。保留原生搜索、文章列表（包括草稿）、排序、筛选、媒体、账户与编辑发布能力。仅识别匹配的原生集合结构并标记，不删除 DOM 或数据；独立 CMS 不受影响。手机与电脑均适用，真实登录浏览器需验收。

## V3.3.8 About 创立故事
About 增加英文创立故事、可选照片及品牌愿景。全部可在独立页面 About 编辑并使用同源预览。未提供照片时不展示照片区。文案依据用户提供的背景撰写，避免承诺医疗费用、疗效或未核实合作关系；照片需有公开授权且不得包含私人或患者信息。

## V3.3.9 自动品牌水印
在生产构建中使用 Pillow 将 SHANGHAI PRIVÉ 字样实际合成至 dist/images/uploads 内所有 JPEG、PNG、WebP、GIF、AVIF 上传照片的右下角。现有照片及后续发布自动处理；GIF 保留动画。原始仓库文件不覆盖，恢复工作流也使用相同构建依赖。外部参考图、SVG、Logo 不冒用品牌所有权。公开 GitHub 仓库及历史仍可访问未加水印原件；水印无法彻底防盗，媒体库/尚未发布草稿可能仍显示原图。仅上传有公开授权的非敏感照片。安装依赖：python3 -m pip install -r scripts/requirements-media.txt。

## V3.3.10 About 布局
恢复创办人照片英文预留位；授权照片上传后自动替换。愿景仍为一句话，居中展示并增加全宽上海城市图。默认使用用户提供的外部参考图片链接（未确认长期可用或授权），加载失败退回原有上海城市 SVG；可通过后台愿景横幅字段替换为有权公开的照片。外部参考图不冒用品牌水印。

## V3.3.11 首页轮播
首屏固定文案与按钮，四张已有参考图默认轮播，每六秒淡入淡出；支持上一张、下一张、圆点、暂停及减少动态效果。后台首页首屏可上传并排序自选轮播照片，沿用发布水印。默认外链参考图不代表原创，长期可用性未验证。

## Homepage carousel reference update
The first two defaults remain unchanged. The third and fourth now use Wikimedia Commons Bund photographs (Dllu, CC BY-SA 4.0; DvTor8303, CC0). Credits are in Privacy & Terms; the photographs remain third-party references and are not branded as original work. CMS custom slides remain unchanged.

Fourth default carousel image replaced with Daniel Lu's illuminated Lujiazui skyline (CC BY-SA 4.0), displaying the Oriental Pearl Tower and Shanghai Tower. The preceding three defaults and custom slides remain unchanged; license credits updated. The external image URL was checked at selection time, but production display has not been visually tested.

## Healthcare cost and directory
Adds two editable sections to Healthcare Experience, preserving the original service overview. USD reference figures are rounded from WakaChina's published 2026 indicative tariff, not hospital-verified quotes or Shanghai Privé prices. The directory is sourced from Shanghai's official medical directory and Jiahui's own international office. No partnership or medical recommendation is implied. CMS allows updates to prices, labels, source links and institution descriptions/images.

## Healthcare concierge card layout
Healthcare Experience now uses a wide editable image followed by six visible icon cards, the unchanged USD cost guide and independent hospital directory. The dedicated image falls back to the existing healthcare photo. Existing related articles remain linked; new CMS controls expose icons, introductory text, and the wide image. Non-clinical scope note is retained at the bottom. Travel and concierge service layouts are unchanged.

## Official hospital price refresh
Replaced the WakaChina-based estimates and footer reference with 24 factual, independently translated line items from Shanghai International Medical Center's published CPT fee schedule, Ruijin Hospital International Department's published checkup package, and Xinhua Hospital's standard public fee schedule. USD approximations use the 2026-12-25 official midpoint of 6.7004 CNY/USD, nearest whole USD (two decimals under $5). Public item fees are not international department packages or full visit totals. Each line retains its official source and fee basis; the intro explains exchange and additional charges. No clinical recommendations or booking functionality added.

## Premium healthcare price catalogue
Replaces the long price table with five navy-header, champagne-accent price cards. Single column on phones, two columns on desktop. All 25 original prices, per-item fee qualifiers, and CMS fields are unchanged. Official source links are deduplicated in a shared source footer; the original mapping remains in the CMS data. Healthcare service scope, directory and other pages are unchanged.

## Refined public navigation
Retains the seven existing routes and names. Refines header typography, champagne underline on the current section, navy inquiry button, a two-tier tablet header and single-row wide-desktop navigation. Mobile drawer and quick navigation remain intact. Article pages highlight Shanghai Insider. Privacy & Terms is now accepted by the same-site preview route whitelist. Existing content and editing fields are unchanged; physical-device appearance remains to be checked.

## Hospital editorial profiles
Seven existing institution cards now feature affiliations, selected departments, published languages and official profile links. Four verified Creative Commons campus photos (Ruijin, Huashan, Zhongshan, Renji) include dates, author, source, license and crop notice, with no claim of brand ownership. The remaining three have clear photo-pending placeholders until reuse permission is confirmed; no generic or generated hospital photos. CMS can replace pictures and update the text and attribution. Source facts are based on Shanghai's international medical directory and Jiahui's international office. This remains an independent informational directory.

## Hospital directory presentation cleanup
All seven cards now link directly to hospital websites, retaining government profiles in editable data. Photo descriptions, authors and licenses move to the linked Privacy & Terms credits section. Renji uses an identified East Campus photograph rather than an uncertain campus image. For Ninth, Jiahui and United Family, genuine source pages are linked without embedding unlicensed photographs; uploaded authorized images replace these placeholders. The Ninth hospital official domain is confirmed by the university but direct access could not be verified from the research environment. Website image assets remain the single source for actual CMS and production rendering.

## Complete hospital image references
The three previously empty hospital cards now link directly to their official published image URLs, verified by opening the images at selection time. Jiahui uses its own website; the Ninth and United Family use Shanghai's municipal portal because the Ninth hospital website was inaccessible and United Family's accessible campus profile contained no suitable campus photograph. Files are not copied into the repository or watermarked; attribution remains in Privacy & Terms, with explicit indication that reuse permission has not been independently confirmed. The browser displays an official photo-page fallback when an external image fails. Remote availability is not guaranteed.

## Healthcare FAQ
An eight-question, editable Healthcare-only accordion follows the hospital directory and precedes the existing CTA. It focuses on provider differences, price scope, language, insurance, records, independent directory status and the preview's current service boundaries. Uses municipal and CDC references; no new promotional Shanghai overview, US savings comparison, booking or payment features. The global FAQ remains unchanged.

## Categorized Healthcare FAQ
Four native radio-controlled categories, fifteen questions, responsive two-by-two mobile and four-column desktop selectors, independently expandable answers. Editors choose a category for each question. No promotional overview added. Implant fee exclusions remain next to the price, and directory independence is stated in Privacy & Terms. No actual appointment, pricing, insurance, translation or follow-up service commitments are implied by the informational preview.
