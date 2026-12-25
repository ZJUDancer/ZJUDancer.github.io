---
title: "新机器人基础配置指南"
description: "拿到新机器人后的基础配置、联网和常用软件安装。"
weight: 2
lastUpdated: "2026-12-24"
maintainer: "待确认"
appliesTo: "待确认"
docStatus: "review"
aliases: ["/docs/tutorials/robot-software/"]
---

拿到一台新机器人后，按照下面步骤依次完成基础配置、联网和常用软件安装。
前提条件：启动机器人（可参考 [机器人开关机及手柄操作](/docs/tutorials/power-controller/)），然后用 HDMI 线将机器人连接到显示屏。

> 说明：Wi-Fi 名称与口令、机器人固定 IP、ToDesk 等远程连接凭据不在公开文档中记录，请向负责队员获取。下文命令中的 `软件包.deb` 为模板占位符，请替换为实际下载的文件名。

## 1. 连接网络

- 连接机器人专用 Wi-Fi（名称向负责队员获取）
- Wi-Fi 口令：向负责队员获取，不在公开文档记录。

## 2. 配置固定 IP

进入如下路径进行设置：

`设置` → 点击机器人专用 Wi-Fi 右侧的齿轮 → `IPv4`

### 配置方式

- 将 `Method` 改成：`Manual`
- 在 `Address` 第一行依次填写 IP 地址、子网掩码和网关。具体数值由负责队员按机器人编号分配，不在公开文档记录。

### 其他设置

- `DNS` 保持 `Automatic`
- 点击 `Apply`
- 断开网络后重新连接

## 3. 安装 Clash Verge

将包含 `clash-verge` 的 `.deb` 文件通过 U 盘拷贝到机器人中。

在终端执行：

```bash
sudo dpkg -i ./软件包.deb
```

安装完成后，先退出 Clash 面板，再运行：

```bash
WEBKIT_DISABLE_COMPOSITING_MODE=1 clash-verge
```

### 后续操作

- 打开 Clash 面板
- 导入自己的节点订阅，或向负责队员获取可用的节点
- 在设置中打开系统代理并开启自启动

## 4. 安装 ToDesk

### 下载 ToDesk

- 访问 [ToDesk 官网](https://www.todesk.com/) 或在浏览器中搜索 `ToDesk`
- 下载 **arm64 版本** 的 `.deb` 文件

### 安装 ToDesk

```bash
sudo dpkg -i ./软件包.deb
```

安装完成后可在终端运行 `todesk` 启动。

### ToDesk 安装后设置

进入：

`高级设置` → `安全设置` → `验证方式`

具体验证方式与连接凭据按队内私密流程向负责队员确认，不在公开文档记录固定密码或口令。

> 使用自己电脑远程连接机器人时，如果没有给机器人连上显示屏，需要先给机器人插入**显卡欺骗器**。

### 获取 ToDesk 连接凭据

如需远程连接，请向负责队员按队内私密流程获取设备代码与临时密码。不要在公开群聊或公开文档中记录、传播这些凭据。

## 5. 安装微信（可选）

### 下载微信

- 打开浏览器搜索 `微信`
- 下载 **arm-deb** 文件

### 安装微信

```bash
sudo dpkg -i ./软件包.deb
```

## 6. 安装飞书

### 下载飞书

- 浏览器搜索 `飞书`
- 或访问 [飞书官网](https://www.feishu.cn/)
- 点击下载飞书
- 选择：`linux-deb + arm64`

<img src="feishu.webp" alt="飞书官网 Linux 客户端下载窗口，选择 deb 格式与 ARM64 架构" />

### 安装飞书

```bash
sudo dpkg -i ./软件包.deb
```

## 7. 安装钉钉（可选）

### 下载钉钉

- 浏览器搜索 `钉钉`
- 下载 `Linux` 版钉钉
- 选择：`arm64`
- 默认一般为 `.deb` 文件包

<img src="dingtalk.jpg" alt="钉钉官网 Linux 版下载窗口，选择 arm64 架构" />

### 安装钉钉

```bash
sudo dpkg -i ./软件包.deb
```

## 8. 安装 VS Code（一般会自带）

### 安装 VS Code

- 打开 Ubuntu 自带的 `Software`
- 搜索 `vscode`
- 下载 `Code`

<img src="vscode.webp" alt="Ubuntu 软件商店中搜索 vscode 并安装 Code" />

## 9. 安装搜狗输入法（可选）

### 下载搜狗输入法

- 访问 [搜狗输入法 Linux 版官网](https://shurufa.sogou.com/linux)，或直接搜索 `搜狗输入法`
- 进入后点击：`更多下载` → `Linux 版本`
- 下载 **arm64-deb**
- 检查系统输入法框架是否为 fcitx：可在终端运行 `im-config`，选择 `fcitx`。如果依然无法使用搜狗输入法，可能需要重启系统。

<img src="sogou-input.jpg" alt="搜狗输入法 Linux 版下载窗口，选择 arm64 的 deb 安装包" />

### 安装搜狗输入法

```bash
sudo dpkg -i ./软件包.deb
```

安装后还需安装依赖，以下两条命令请务必执行：

```bash
sudo apt install libqt5qml5 libqt5quick5 libqt5quickwidgets5 qml-module-qtquick2
sudo apt install libgsettings-qt1
```

## 附：统一安装命令模板

如果下载的是 `.deb` 安装包，通常都可以在安装包所在目录执行：

```bash
sudo dpkg -i ./软件包.deb
```

可以输入一部分文件名，然后按 `Tab` 键自动补全。

## 备注

- 命令中的 `软件包.deb` 需替换为实际文件名；安装前先确认已 `cd` 到安装包所在目录
- 安装软件时请注意选择 **arm64** 架构版本
- 若安装失败，可检查：
  - 是否下载了正确架构版本
  - `.deb` 文件是否完整
  - 是否在文件所在目录执行命令。

## 相关阅读

- [使用 ToDesk 连接机器人](/docs/tutorials/todesk/)
- [用 SSH 连接机器人](/docs/tutorials/ssh/)
