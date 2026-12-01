# 💰 Salary Widget · 今天挣了多少钱

一个桌面悬浮小组件，实时显示你今天、本月挣了多少钱。用拼多多式的游戏化动画激励你坚持上班。

> 「这个 b 班太难捱了」—— 本项目的灵感来源

## ✨ 特性

- 🪟 **桌面悬浮窗** — 一直飘在屏幕上，可拖拽
- ⏱️ **实时刷新** — 每 100ms 跳动一次，看着钱在增长
- 📅 **自动识别工作日** — 接入中国节假日 API，节假日不计工资
- 🍱 **午休扣除** — 支持配置午休时间，午休不挣钱
- 🙈 **一键隐藏** — 开会屏幕共享不尴尬
- 🚀 **开机自启** — 上班就见到它

## 🎮 游戏化激励（v0.2）

- 整点"叮！工资到账"卡片
- 每满 ¥10 / ¥50 / ¥100 的里程碑庆祝
- 钞票飘落动画
- 今日上班进度条

## 📦 安装

```bash
git clone https://github.com/janneyaa/salary-widget.git
cd salary-widget
npm install
npm start
```

## ⚙️ 配置

首次启动会提示你填写：

- 月薪（税前，不扣社保）
- 工作时间（默认 9:30-19:00）
- 午休时间（默认 12:30-14:00）

配置保存在本地 `config.json`，**不会上传到 GitHub**。

## 📐 计算逻辑

```
月工作日   = 本月工作日天数（周末 + 节假日 自动排除）
日工作秒数 = 上班时长 - 午休时长
日薪       = 月薪 ÷ 月工作日
秒薪       = 日薪 ÷ 日工作秒数
```

## 🛣️ Roadmap

- [x] v0.1 — MVP：悬浮窗 + 实时数字 + 工作日识别
- [ ] v0.2 — 游戏化动画（到账、里程碑、钞票飘落）
- [ ] v0.3 — 多工作模式（996、大小周、双休）
- [ ] v0.4 — 打包成 dmg，一键安装

## 🙏 致谢

参考了以下开源项目的思路：

- [Lakr233/MoneyProgress](https://github.com/Lakr233/MoneyProgress) — 日薪算法
- [MrBaoboer/PayDance](https://github.com/MrBaoboer/PayDance) — 悬浮窗交互设计
- [NateScarlet/holiday-cn](https://github.com/NateScarlet/holiday-cn) — 中国节假日数据

## 📄 License

MIT
