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
