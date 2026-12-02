# 💰 Salary Widget · 今天挣了多少钱

一个 macOS 桌面悬浮小组件，实时显示你今天、本月挣了多少钱。用钞票飘落的动画激励你坚持上班。

> 「这个 b 班太难捱了」—— 本项目的灵感来源

## ✨ 特性

### 核心功能
- 🪟 **桌面悬浮窗** — 一直飘在屏幕上，可拖拽、记忆位置
- ⏱️ **实时刷新** — 每 100ms 跳动一次，看着钱在增长
- 📊 **多维信息** — 今日已挣、本月累计、已工作时长、距下班时长、本月工作日进度
- 📅 **自动识别工作日** — 接入中国节假日 API（NateScarlet/holiday-cn），节假日不计工资、调休补班自动识别
- 🍱 **午休扣除** — 支持配置午休时间，午休不挣钱
- 🙈 **一键隐藏** — 快捷键 `Cmd + Shift + H`，开会屏幕共享不尴尬
- 🚀 **开机自启** — 上班就见到它

### 游戏化动画
- 💵 **每赚 1 元** — 3 张钞票（💵/💰 混合）从顶部飘落
- 💸 **每赚 100 元** — 20 张钞票雨 + 金额数字脉冲闪烁
- 🎊 **下班时刻** — 40 张钞票烟花式喷射 + 窗口震动 + "今天也辛苦啦"到账卡片

### UI 设计
- 🎨 **手绘童趣风** — 米白底色 + 砖红跳色金额
- ✏️ **铅笔笔触虚线分隔**
- 🔤 **数字字体** Nunito（圆头粗体）

## 📸 效果

> 待补充截图/GIF

## 📦 安装 & 运行

### 方式 1：下载 .dmg 直接安装（推荐）

去 [Releases 页面](https://github.com/janneyaa/salary-widget/releases) 下载最新的 `.dmg`，拖进 Applications 即可。

> 首次打开可能会报「未知开发者」，**右键 → 打开**，然后在弹窗选"打开"即可（因为没有付费 Apple 开发者签名）。

### 方式 2：源码运行

```bash
git clone https://github.com/janneyaa/salary-widget.git
cd salary-widget
npm install
npm start
```

需要 Node.js 18+。悬浮窗出现在屏幕右上角。

### 自己打包 .dmg

```bash
npm run dist
```

产物在 `dist/*.dmg`。

## ⚙️ 配置

点击悬浮窗右上角的 ⚙️，或菜单栏 💰 → "修改月薪..."：

- 月薪（税前，不扣社保公积金和税）
- 工作时间（默认 9:30-19:00）
- 午休时间（默认 12:30-14:00）

配置本地保存在 `~/Library/Application Support/salary-widget/config.json`，**不上传任何服务器**。

## 📐 计算逻辑

```
月工作日   = 本月工作日天数（周末 + 节假日 自动排除、调休补班自动计入）
日工作秒数 = (下班时间 - 上班时间) - (午休结束 - 午休开始)
日薪       = 月薪 ÷ 月工作日
秒薪       = 日薪 ÷ 日工作秒数
今日已挣   = 秒薪 × 今日已工作秒数
本月累计   = Σ(已过工作日的日薪) + 今日已挣
```

## 🛣️ Roadmap

- [x] **v0.1** — MVP：悬浮窗 + 实时数字 + 工作日识别 + 快捷键 + 开机自启
- [x] **v0.2** — 游戏化动画（钞票飘落 / 钞票雨 / 下班烟花） + 多维信息展示
- [x] **v0.3** — 手绘童趣风 UI（米白 + 砖红 + Nunito + 铅笔虚线）
- [x] **v0.4** — 打包 .dmg + 应用图标 🤑 + 关闭按钮
- [ ] **v0.5** — 加音效（到账"叮"一声）；多工作模式（996、大小周、双休）
- [ ] **v1.0** — 稳定版

## 🏗️ 技术栈

- **Electron 33** — 跨平台桌面应用
- **纯 HTML/CSS/JS** — 无前端框架，轻量
- **Nunito** Google Font — 数字字体
- **holiday-cn** — 中国节假日数据源

## 📁 项目结构

```
salary-widget/
├── README.md
├── CHANGELOG.md
├── LICENSE
├── package.json
├── src/
│   ├── main.js          # Electron 主进程（窗口、快捷键、自启、Tray）
│   ├── preload.js       # IPC 桥
│   ├── index.html       # 悬浮窗 UI
│   ├── renderer.js      # 计算 + 渲染 + 动画
│   ├── style.css        # 样式
│   └── holidays.js      # 节假日数据加载
└── docs/
    ├── design.md        # 设计文档
    ├── color-schemes*.html  # 配色方案迭代过程
    └── font-compare.html    # 字体对比预览
```

## 🙏 致谢

参考了以下开源项目：

- [Lakr233/MoneyProgress](https://github.com/Lakr233/MoneyProgress) — 日薪算法
- [MrBaoboer/PayDance](https://github.com/MrBaoboer/PayDance) — 悬浮窗交互设计
- [NateScarlet/holiday-cn](https://github.com/NateScarlet/holiday-cn) — 中国节假日数据

## 📄 License

MIT
