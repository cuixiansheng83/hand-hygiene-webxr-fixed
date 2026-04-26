# 手卫生守护安全 WebXR 训练系统

《手卫生守护安全——WebXR 感染防控训练系统》是一个面向医院感染防控教学、护理实习生培训、消毒供应中心教学和智慧课堂展示的静态 WebXR 应用。项目可在普通电脑浏览器中运行，也可在 Meta Quest 3 / Meta Quest 3S 的 Meta Quest Browser 中进入沉浸式 VR 训练。

## 功能说明

- 首页：提供开始学习、3D 训练、VR 训练、情景测评、训练报告入口。
- 学习模块：覆盖手卫生意义、五个手卫生时刻、六步洗手法、手套不能替代手卫生、摘手套后仍需手卫生。
- 3D 训练模块：电脑端可用鼠标旋转查看医院洗手训练区和手部示范。
- VR 训练模块：支持 WebXR 入口检测、Quest 控制器射线点击、六步洗手法训练、情景判断和结果反馈。
- 情景测评：包含 8 道感染防控情景判断题，记录得分和解析。
- 训练报告：展示总分、正确率、已掌握内容、薄弱环节和改进建议。

## 技术栈

- Vite
- React
- Three.js
- @react-three/fiber
- @react-three/drei
- @react-three/xr
- glb/gltf 轻量 3D 模型
- GitHub Pages / Vercel 静态部署

## 本地运行

```bash
npm install
npm run dev
```

浏览器打开终端显示的本地地址。若要让 Quest 通过局域网访问本机开发服务，可使用：

```bash
npm run dev:xr
```

本地 WebXR 通常需要 HTTPS 或可信来源。线上部署到 GitHub Pages 或 Vercel 后会自动使用 HTTPS。

## 构建与预览

```bash
npm run build
npm run preview
```

## GitHub Pages 部署

当前 `vite.config.js` 在生产构建时默认设置为相对路径：

```js
base: './'
```

这样上传到任意 GitHub 仓库名都能正确加载 JS、CSS 和 `public/models/` 里的 GLB 模型。本地开发时默认使用 `/`，方便直接打开 Vite 输出的本地地址。推送到 `main` 后，`.github/workflows/deploy.yml` 会自动安装依赖、构建并发布 `dist`。

首次使用 GitHub Pages 时，在仓库 Settings -> Pages 中选择 GitHub Actions 作为部署来源。

## Vercel 部署

Vercel 可以直接使用默认配置。如果希望强制部署到根路径，也可以把环境变量设为：

```bash
VITE_BASE_PATH=/
```

默认的 `base: './'` 同时兼容 GitHub Pages 项目页、Vercel 和静态文件预览，最不容易因为仓库名变化导致白屏。

## Meta Quest 3 使用方法

1. 打开 Meta Quest 3 或 Meta Quest 3S。
2. 进入 Meta Quest Browser。
3. 输入 GitHub Pages 或 Vercel 的项目地址。
4. 点击页面中的“进入 VR 训练”。
5. 按提示完成六步洗手法训练和情景判断测评。

如果页面提示“当前浏览器暂不支持 WebXR，请使用 Meta Quest 浏览器或支持 WebXR 的浏览器访问。”，请确认正在使用 Meta Quest Browser，并且页面通过 HTTPS 访问。

## Blender 模型替换方法

模型位于：

```text
public/models/
```

当前项目包含轻量占位 GLB：

- `hand_washing_hands.glb`
- `hospital_sink.glb`
- `soap_dispenser.glb`
- `sanitizer_bottle.glb`
- `paper_towel_box.glb`
- `hand_hygiene_room.glb`

如需用 Blender 优化模型：

1. 在 Blender 中按真实比例建模，单位建议使用米。
2. 控制面数和贴图体积，优先 1K 或 2K 贴图，避免 4K 贴图。
3. 确认模型原点、朝向、比例与网页中位置一致。
4. 导出为 `.glb`。
5. 使用同名文件替换 `public/models/` 中的模型。
6. 重新执行 `npm run dev` 或 `npm run build` 检查加载效果。

仓库也保留了两个生成脚本：

```bash
npm run models:fallback
npm run models:blender
```

`models:fallback` 使用无依赖 Node 脚本生成轻量 GLB。`models:blender` 会调用 macOS `/Applications/Blender.app` 后台导出，适合在本机 Blender 可后台运行时使用。

## 上传 GitHub

方式一：已有 GitHub 仓库

```bash
git init
git add .
git commit -m "init hand hygiene webxr training app"
git branch -M main
git remote add origin https://github.com/你的用户名/hand-hygiene-webxr.git
git push -u origin main
```

方式二：如果本机安装了 GitHub CLI

```bash
gh repo create hand-hygiene-webxr --public --source=. --remote=origin --push
```

不要在代码中保存 GitHub token、账号密码或密钥。不要上传 `node_modules`、系统临时文件或包含隐私信息的文件。

## 常见问题

### 电脑浏览器能否进入 VR？

多数普通电脑浏览器没有可用的沉浸式 VR 设备，会显示 WebXR 不支持提示。电脑端仍可使用学习模块、3D 训练、情景测评和报告。

### 为什么 Quest 上要用 HTTPS？

WebXR 沉浸式会话需要安全上下文。GitHub Pages 和 Vercel 都提供 HTTPS，适合直接部署测试。

### 模型过大或卡顿怎么办？

减少模型面数、合并静态物体、压缩贴图、避免过多实时灯光和阴影。Quest 3 上建议先保持洗手训练区小而清晰，再逐步增加细节。

### GitHub Pages 资源路径不对怎么办？

当前项目已使用 `base: './'`，一般不需要再按仓库名修改。如果你手动改成了 `/<仓库名>/`，请确认仓库名完全一致，否则页面会白屏或模型加载失败。
