---
title: "自主运行、通信与规则速查"
description: "HSL 2026 Middle Division 与 Booster K1 的自主运行边界、队内消息额度、通信通道、资料入口和 15 项赛场规则速查。"
weight: 4
lastUpdated: "2026-12-25"
maintainer: "待确认"
appliesTo: "HSL 2026 工作草案（2026-06-29）· Middle Division · K1"
docStatus: "review"
---

> **来源与适用声明**：本篇对应 ZJUDancer 队内学习笔记第 11–13 页（自主与通信、比赛系统与资料、附录速查），原笔记依据 HSL 技术委员会 **2026-06-29 工作草案**编写。这里的条款号、数值和示例仅对应这一草案，属于队内学习参考，**非官方最终规则**；实际比赛以赛事正式规则版本和补充通知为准。

## 自主运行与 K1 相关规则

机器人在比赛中必须自主运行。场外相机不能替机器人感知环境，场外计算机也不能替它完成比赛中的计算或远程下发追球指令。

| 项目 | 与 K1 相关的规则 |
| --- | --- |
| 平台与体型 | Booster K1 已列入预批准平台。Middle 组身高指标 Htop 不超过 1.25 米，质量不超过 25 千克。改装后仍须符合其他尺寸和安全要求。 |
| 深度感知 | §3.8.3 鼓励使用被动深度感知。主动红外投影与飞行时间法（ToF）在这版草案中允许使用，但不鼓励，未来可能禁用。 |
| 视觉与朝向 | 视觉传感器位于头部。允许使用 IMU 的相对测量，不能用指南针获取绝对朝向。 |

### 仿真评估的边界

仿真里可以记录足球的真实三维坐标，用来评估算法效果。如果策略运行时直接依赖这一坐标，仿真结果就无法说明它在实机上也能自主找到球。类似地，仿真支持 RGB-D 模式，也不能单独证明某种实机测距方式符合当届比赛要求。

<a id="quickref-team-broadcast"></a>

## 队内消息限额

单条有效载荷最多 **512 字节**，全队整场基础额度为 **12,000 条**。只统计 READY、SET、PLAYING 期间发送的队内消息，点球决胜期间不适用该限额。每补时 1 分钟增加 600 条，进入加时赛再增加 6,000 条。

| 情形 | 核算 | 结论 |
| --- | --- | --- |
| 5 台各发 3,000 条 | 5×3,000=15,000 | 超出基础额度 3,000 条 |
| 补时 2 分钟后进入加时赛 | 12,000+1,200+6,000 | 总额度为 19,200 条 |
| 全队只发一条，载荷为 600 字节 | 600>512 | 单条载荷超限 |

单条大小和全队总量需要分别检查。按 §12.9.2，GC 监测到队内无线通信超限，该队本场全部进球作废。

## 比赛控制、队内通信与调试数据

比赛中有三类容易混淆的消息。可以先看接收方是谁，再判断这条消息的用途和限制。

| 通道 | 方向与用途 | 限制 |
| --- | --- | --- |
| 比赛控制 | GC 每秒发送 2 个数据包，机器人响应并回传状态。GC 传达全场状态、重启方和个人处罚。 | 即使全场进入 PLAYING，服罚中的机器人仍不能参赛。 |
| 队内通信 | 通过赛事接入点发送 UDP 广播，端口为 10000 加 GC 队号。 | 禁止机器人间单播和自组直连。额度见上节队内消息限额。 |
| 调试数据 | 每台机器人可向本队接入有线网络的一台设备发送 UDP 调试包。 | 每台机器人每秒最多发 1 包。场外设备不能替机器人决策或发回控制指令。 |

### 调试数据示例

假设红队 2 号在执行踢球动作。它可以把“当前动作、机身倾角、电池电量”合在一条消息里，发给场边的本队电脑。UDP 是发送这种独立数据包的一种网络协议。电脑可以显示这些信息，但不能根据倾角算出修正动作再发回机器人。

### 有线网络、传输方向与调试包大小

接网线的是场边接收设备。机器人仍可用赛事提供的 Wi-Fi 接入网络。每台机器人只能选一台本队设备发送调试数据。前文的 512 字节限制针对机器人之间的队内消息，调试包须符合单个 UDP 包的大小上限。

## 规则与仿真资料

- [HSL 官网](https://hsl.robocup.org/)
- [规则仓库与版本](https://github.com/RoboCup-HumanoidSoccerLeague/HSL-Rules)
- [规则练习](https://hsl-rulebook-quiz.vercel.app/)
- 队内仿真服务端：队内维护资源，可能需要相应访问权限。
- [上游服务端](https://gitlab.com/robocup-sim/rcssservermj)
- [队内 B-Human](https://github.com/ZJUDancer/B-Human)

队内仓库或服务可能需要访问权限。练习题适合查漏补缺；遇到争议判例时，优先核对本场采用的规则版本和赛事补充通知。

## 相关阅读

- [赛事概览与场地站位](/docs/rules/hsl-2026-overview-field/)
- [比赛流程、出界与重启](/docs/rules/hsl-2026-flow-restart/)
- [犯规判定与处罚返场](/docs/rules/hsl-2026-fouls-penalties/)
- [赛事规则总览](/docs/rules/)

<a id="appendix-quickref"></a>

## 附录：Middle Division 规则速查表

下表将原笔记附录（第 13 页）的 15 个场景完整转为可点击的 Markdown 表格。章节列保留原笔记章节号，场景名和章节号均链接到本站对应分卷的说明。

| 场景 | 判定要点 | 章节 |
| --- | --- | --- |
| [球门区人数](/docs/rules/hsl-2026-overview-field/#quickref-goal-area) | SET 和 PLAYING 期间，本方球门区最多 3 台，含门将。被推入有 5 秒退出，倒地后从起身时算起。 | [02](/docs/rules/hsl-2026-overview-field/#quickref-goal-area) |
| [SET 与短停](/docs/rules/hsl-2026-flow-restart/#quickref-set-brief-stop) | SET 可转头和必要起身，标准离场计时暂停。短停禁止起身，主计时继续，处罚和次级计时暂停。 | [03](/docs/rules/hsl-2026-flow-restart/#quickref-set-brief-stop) |
| [开球](/docs/rules/hsl-2026-flow-restart/#quickref-kickoff) | 球被踢出且明显移动或哨响满 10 秒，取先到者。GC 延迟 10 秒另算。坠球鸣哨后立即进入比赛。 | [04](/docs/rules/hsl-2026-flow-restart/#quickref-kickoff) |
| [开球得分](/docs/rules/hsl-2026-flow-restart/#quickref-kickoff-scoring) | 开球方至少 3 台在场时须有两台不同机器人触球。至多 2 台时开球者须在中圈外再触球。 | [04](/docs/rules/hsl-2026-flow-restart/#quickref-kickoff-scoring) |
| [整球出界](/docs/rules/hsl-2026-flow-restart/#quickref-ball-out) | 边线球给最后触球方的对手。若从球门外侧越过球门线，攻方最后触球判球门球，守方最后触球判角球。 | [05](/docs/rules/hsl-2026-flow-restart/#quickref-ball-out) |
| [摆球与直射](/docs/rules/hsl-2026-flow-restart/#quickref-restarts) | 边线球从出界点发，不能直接得分。球门球放在出界同侧、靠场内的球门区角点，角球放同侧场角，均可直接得分。 | [06](/docs/rules/hsl-2026-flow-restart/#quickref-restarts) |
| [任意球](/docs/rules/hsl-2026-flow-restart/#quickref-restart-distance) | 45 秒执行。退距通常为中圈半径，球门球对手须退出罚球区。手抛须在 10 秒内释放。 | [06](/docs/rules/hsl-2026-flow-restart/#quickref-restart-distance) |
| [比赛中点球](/docs/rules/hsl-2026-flow-restart/#quickref-penalty-kick) | 准备 30 秒，执行最多 60 秒。攻方触球前门将须守线，不得提前扑倒。 | [06](/docs/rules/hsl-2026-flow-restart/#quickref-penalty-kick) |
| [推人](/docs/rules/hsl-2026-fouls-penalties/#quickref-pushing) | 足以使对手失稳或持续接触超过 5 秒。先排除静止保护等例外。远离球只罚机器人，近球犯规见第 7 页的[推人任意球与点球](/docs/rules/hsl-2026-fouls-penalties/#quickref-pushing-fk)。 | [07](/docs/rules/hsl-2026-fouls-penalties/#quickref-pushing) |
| [持球与卡球](/docs/rules/hsl-2026-fouls-penalties/#quickref-holding) | 凸包覆盖超过半个球，一般限 5 秒。门将一脚在本方罚球区内限 10 秒。两腿卡球按 Clear Ball 处理。 | [08](/docs/rules/hsl-2026-fouls-penalties/#quickref-holding) |
| [僵局](/docs/rules/hsl-2026-fouls-penalties/#quickref-stuck) | 球旁有机器人且球 10 秒无明显移动，罚最近者。30 秒无人进入距球 1 米范围，中场坠球。 | [08](/docs/rules/hsl-2026-fouls-penalties/#quickref-stuck) |
| [失去比赛能力](/docs/rules/hsl-2026-fouls-penalties/#quickref-incapable) | 无活动 10 秒。倒地 20 秒未尝试起身，或起身失败 3 次，初期受干扰放宽至 4 次。 | [08](/docs/rules/hsl-2026-fouls-penalties/#quickref-incapable) |
| [处罚](/docs/rules/hsl-2026-fouls-penalties/#quickref-penalty-duration) | 原地 15 秒。标准离场 45 秒起，同队每次计入累加后加 10 秒。站位违规、失能、获准抱离、局部僵局不累加。 | [09](/docs/rules/hsl-2026-fouls-penalties/#quickref-penalty-duration) |
| [返场与换人](/docs/rules/hsl-2026-fouls-penalties/#quickref-return-substitution) | 在本方半场边线外、与罚球点平齐处面朝对侧边线。替补继承剩余罚时，不继承黄牌。罚出场不能补位。 | [10](/docs/rules/hsl-2026-fouls-penalties/#quickref-return-substitution) |
| [队内广播](/docs/rules/hsl-2026-autonomy-quickref/#quickref-team-broadcast) | 单条载荷最多 512 字节，全队基础 12,000 条。补时每分钟增加 600 条，进入加时赛再加 6,000 条。 | [11–12](/docs/rules/hsl-2026-autonomy-quickref/#quickref-team-broadcast) |
