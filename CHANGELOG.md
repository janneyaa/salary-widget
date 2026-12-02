# Changelog

本项目的版本变更记录，遵循 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/) 规范，版本号遵循 [语义化版本 SemVer](https://semver.org/lang/zh-CN/)。

## [0.4.0] - 2026-12-02

### Added
- 🤑 应用图标（流口水脸 + 米白圆角底 + 柔和阴影，macOS 标准风格）
- 右上角 ✕ 关闭按钮（点击确认后彻底退出）
- `npm run dist` 打包命令，生成 .dmg 可拖进 Applications
- electron-builder 配置

### Changed
- `alwaysOnTop: true` → `false`：widget 不再强制置顶，其他窗口可以盖住它
- 全屏应用时 widget 不再自动浮出

## [0.3.0] - 2026-12-01

### Changed
- UI 整体改为手绘童趣风：米白底 + 砖红跳色
- 数字字体改为 Nunito（圆头粗体）
- 分隔线改为铅笔笔触碎片虚线（20% 透明度）
- 到账卡片文案改为「今天也辛苦啦 ¥XXX 已到账 ✦」

### Added
- 角落小装饰（✦ 和 · · ·）

## [0.2.0] - 2026-12-01

### Added
- 「今日已工作 / 距下班 / 本月已工作 / 本月还剩」4 个新信息
- 动画系统：
  - 每 +1 元：3 张钞票（💵/💰 混合）从顶部掉落
  - 每 +100 元：20 张钞票雨 + 金额数字脉冲
  - 下班时刻：40 张钞票烟花喷射 + 窗口震动 + 到账卡片
- 设置页窗口自适应高度，返回主视图自动缩回

### Changed
- "今天已挣"显示精度从 4 位小数改为 2 位
- 窗口默认高度 140 → 180

## [0.1.0] - 2026-12-01

### Added
- 项目骨架初始化
- Electron 透明悬浮窗
- 月薪配置
- 实时秒薪计算
- 中国节假日 API 接入（NateScarlet/holiday-cn）
- 拖拽移动悬浮窗
- 一键隐藏快捷键（Cmd+Shift+H）
- 开机自启

