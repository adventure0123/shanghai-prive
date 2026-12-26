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
