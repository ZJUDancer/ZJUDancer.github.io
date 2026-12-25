---
title: "B-Human 实机启动与上场"
description: "B-Human 实机比赛现场速查：前置条件、运行状态确认、三步启动、裁判盒操作与上场位置。"
weight: 10
lastUpdated: "2026-12-25"
maintainer: "待确认"
appliesTo: "B-Human coderelease2026 · Booster K1 · 固件 v1.7.1"
docStatus: "review"
---

## 前置条件

- 已按 [B-Human 部署与实机启动流程](/docs/tutorials/bhuman-deploy/) 完成部署，B-Human 程序已设置为开机启动。
- 机器人固件为 **v1.7.1**。
- 裁判盒主机与机器人连接到同一网络，机器人已配好无线 IP。
- B-Human 不需要显式指定裁判盒 IP。

## 现场检查

在电脑上登录机器人：

```bash
Make/Common/login <机器人有线 IP>
```

登录后检查服务状态：

```bash
systemctl --user status bhuman.service
```

应显示 `active (running)`。如果无法登录，或服务未处于运行状态，请回到 [B-Human 部署与实机启动流程](/docs/tutorials/bhuman-deploy/) 检查安装、部署与网络配置。

## 三步启动

| 步骤 | 操作 | 预期状态 |
| --- | --- | --- |
| ① | 若背灯为蓝色常亮，长按 F1 | 进入 Unstiff，蓝灯闪烁 |
| ② | 长按 STAND 约 2 秒 | 进入 Prepare，紫红灯 |
| ③ | 机器人直立、稳定且双脚落地后，长按 WALK 约 2 秒 | 进入平衡运动模式；初始比赛状态为白灯 |

## 裁判盒操作

进入平衡运动模式后，按裁判盒正常流程操作。B-Human 无需显式指定裁判盒 IP，确认裁判盒主机与机器人在同一网络并配好无线 IP 即可。

## 上场位置

B-Human 当前框架的约定：

- **Small 场地**：1、2 号从己方场地的左边线上场，3 号从己方右边线上场。
- **Middle 场地**：三台机器人都从己方左边线上场。

以上为 B-Human 当前框架约定，不代表所有赛事规则；具体比赛规则以最新 [HSL 赛事规则](/docs/rules/) 为准。

## 相关阅读

- [B-Human 部署与实机启动流程](/docs/tutorials/bhuman-deploy/)
- [赛事规则](/docs/rules/)
- [B-Human coderelease2026 官方文档](https://docs.b-human.de/coderelease2026/)
