---
title: "B-Human 部署与实机启动流程"
description: "面向 Booster K1 的 B-Human coderelease2026 部署与实机启动指南，涵盖固件、编译、登记、网络、安装、部署及上场流程。"
weight: 1
lastUpdated: "2026-12-25"
maintainer: "待确认"
appliesTo: "B-Human coderelease2026 · Booster K1 · 固件 v1.7.1"
docStatus: "review"
---

## 来源与适用范围

本文依据队内最新学习资料《bhuman部署与实机启动流程》（2026-12-25）整理，面向 **B-Human coderelease2026** 与 **Booster K1**。命令和参数以该资料为准；如与上游版本存在差异，请以 [B-Human 官方文档](https://docs.b-human.de/coderelease2026/) 和负责队员的确认结果为准。

- [B-Human coderelease2026 官方文档](https://docs.b-human.de/coderelease2026/)
- [ZJUDancer/B-Human 仓库](https://github.com/ZJUDancer/B-Human)
- [Booster K1 固件升级说明](https://docs.booster.tech/zh-CN/docs/product-manual/k1/firmware-version/software-upgrade/)

## 快速流程概览

快速上手可按克隆仓库、安装电脑依赖、编译、部署、启动比赛 5 步进行；首次完整部署还包括固件确认、机器人登记、无线网络配置、安装与运行确认。完整流程按 0–9 编排：

0. 确认机器人固件为 v1.7.1。
1. 克隆 Dancer 版 B-Human 仓库。
2. 安装电脑依赖（Ubuntu）。
3. 编译。
4. 登记机器人。
5. 配置机器人的有线、无线网络与 Wi-Fi profile。
6. 有线连接电脑并安装机器人。
7. 部署程序与配置。
8. 登录机器人，确认 `bhuman.service` 正在运行。
9. 按三步启动操作进入平衡运动模式，再用裁判盒比赛。

## 0. 确认机器人固件版本

B-Human 明确支持的固件版本为 **v1.7.1**。安装前确认机器人上的固件版本一致；实测版本不一致会导致部分功能无法正常运行，例如手柄遥控异常。

在机器人终端执行：

```bash
cat /opt/booster/version.txt
```

查看输出中最新一栏的版本号即可。若需回退到 v1.7.1，按 [Booster K1 固件升级说明](https://docs.booster.tech/zh-CN/docs/product-manual/k1/firmware-version/software-upgrade/) 操作。固件支持情况以当前最新资料为准，其他固件版本请先与负责队员确认。

## 1. 克隆 Dancer 版仓库

```bash
git clone --recursive https://github.com/ZJUDancer/B-Human.git
```

后续命令默认在仓库根目录执行。

## 2. 安装电脑依赖（Ubuntu）

在 Ubuntu 电脑上执行：

```bash
sudo apt update

sudo apt install -y \
  astyle ccache clang cmake git graphviz llvm mold \
  libasound2-dev libbox2d-dev libgl-dev net-tools ninja-build \
  qt6-base-dev qt6-svg-dev rsync curl unzip
```

注意：在 Ubuntu 22.04 上，通过 apt 安装的 mold 默认为 1.0.3，会导致编译失败；需手动安装并指定使用 2.x 版本，推荐 **2.40.4**。

## 3. 编译

在仓库根目录依次执行：

```bash
git submodule update --init --recursive
Make/Linux/generate
Make/Linux/compile Develop Booster
```

编译成功后生成程序：`Build/Linux/Booster/Develop/bhuman`。

## 4. 登记机器人

新机器人由负责队员分配参数后，在仓库根目录执行登记命令（以下为参数形式示例）：

```bash
Install/createRobot -t <队号> -r <机器人编号> -m k1 <配置名>
```

命令会生成 `Config/Robots/<配置名>/network.cfg`。

ZJUDancer/B-Human 仓库 `main` 分支已登记实验室的四台机器人；实际昵称、登记名称、有线/无线 IP 及默认队伍编号映射属于内部信息，本文不列出。新机器人请由负责队员分配参数后登记。

## 5. 配置无线网络与 Wi-Fi profile

这一步会让机器人在安装后自动连接场地网络并配置无线 IP。

### 编辑 network.cfg

编辑 `Config/Robots/<配置名>/network.cfg`：把 `wlan` 填成登记的机器人无线 IP（即 `<机器人无线 IP>`）；`lan` 是有线 IP，可保留。示例：

```ini
name = "<配置名>";
lan = "<机器人有线 IP>";
wlan = "<机器人无线 IP>";
```

### 创建 Wi-Fi profile

设置要连接的 Wi-Fi 名称和密码，创建 `Install/Profiles/MyWiFi`，内容示例：

```yaml
"<Wi-Fi 名称>":
  password: "<Wi-Fi 密码>"
```

`MyWiFi` 是无线配置文件名，供部署参数 `-w` 使用，例如 `-w MyWiFi` 或占位形式 `-w <无线配置名>`。实验室已有登记的 profile，但其内容属于内部信息，本文不公开；请向负责队员确认现场应使用的无线配置，不要将真实 SSID 或口令提交到仓库或公开页面。

### 子网掩码

当前安装脚本默认把无线地址配置为 `/16`（`255.255.0.0`）。如果现场网络使用 `/24`（`255.255.255.0`），安装前需要把以下两处的 `/16` 改为 `/24`：

- `Install/Files/install` 第 204 行：`sudo nmcli connection modify "B-Human" ipv4.address "$WLAN_IP/16"`
- `Install/Files/bin/setprofile` 第 33 行：`nmcli connection modify B-Human ipv4.address "${wlanip}/16"`

以上均为通用网络参数；请按现场网络确认应使用 `/16` 还是 `/24`。

## 6. 安装机器人

本步骤需要电脑与机器人通过网线连接。先确认电脑能通过机器人初始默认有线地址（向负责队员确认）SSH 登录机器人。

在仓库根目录执行：

```bash
Install/installRobot <配置名>
```

安装脚本在初始化时会修改机器人服务、网络、按键接口及密码，完成后需要重启机器人一次。相关凭据由负责队员管理，不在公开文档记录。

重启后，机器人有线地址会从初始默认地址改为登记的有线 IP。继续通过有线连接时，需要把电脑网卡改到与登记的有线 IP 相同的网段并重新连接；具体地址向负责队员确认。

## 7. 部署

在仓库根目录执行部署命令。以下为参数形式示例，请将占位符替换为现场参数：

```bash
Make/Common/deploy <构建配置> <机器人有线 IP> \
  -t <队号> -p <球员号> -l <场地配置> -s <比赛场景> -w <无线配置名> -b
```

参数含义：

| 参数 | 含义 |
| --- | --- |
| `Develop` | 支持实机调试的构建配置 |
| `-t <队号>` | 队号 |
| `-p <球员号>` | 球员号码，与 IP 末段无关 |
| `-l <场地配置>` | 场地配置 |
| `-s <比赛场景>` | 比赛场景 |
| `-w <无线配置名>` | 使用该无线配置文件 |
| `-b` | 部署后启动程序 |
| `-nc` | 跳过编译，仅复制程序和配置 |

如需修改参数，调整命令行参数后重新运行同一命令即可。部署完成后，正常断电或重启不需要重新部署，程序已设置为开机启动。

## 8. 确认程序正常运行

在电脑上登录机器人：

```bash
Make/Common/login <机器人有线 IP>
```

登录后在机器人终端检查服务状态：

```bash
systemctl --user status bhuman.service
```

应看到 `active (running)`。如果无法登录或状态异常，请检查安装、部署及有线网络配置。

## 9. 启动比赛

裁判盒正常启动。B-Human 不需要显式指定裁判盒 IP，只需让裁判盒主机和机器人连接同一个网络，并配好机器人的无线 IP。

机器人启动操作如下：

| 步骤 | 操作 | 预期状态 |
| --- | --- | --- |
| ① | 若背灯为蓝色常亮，长按 F1 | 进入 Unstiff，蓝灯闪烁 |
| ② | 长按 STAND 约 2 秒 | 进入 Prepare，紫红灯 |
| ③ | 机器人直立、稳定且双脚落地后，长按 WALK 约 2 秒 | 进入平衡运动模式；初始比赛状态为白灯 |

进入平衡运动模式后，按裁判盒正常流程操作。

### 上场位置

B-Human 当前框架的约定：

- **Small 场地**：1、2 号从己方场地的左边线上场，3 号从己方右边线上场。
- **Middle 场地**：三台机器人都从己方左边线上场。

以上为当前 B-Human 框架的约定，具体比赛规则以最新 [HSL 赛事规则](/docs/rules/) 为准。

## 相关阅读

- [B-Human 实机启动与上场（现场速查）](/docs/tutorials/match-start/)
- [赛事规则](/docs/rules/)
- [B-Human coderelease2026 官方文档](https://docs.b-human.de/coderelease2026/)
- [ZJUDancer/B-Human 仓库](https://github.com/ZJUDancer/B-Human)
