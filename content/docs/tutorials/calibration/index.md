---
title: "标定内外参"
description: "新机器人内外参标定的操作步骤。"
weight: 11
lastUpdated: "2026-12-24"
maintainer: "待确认"
appliesTo: "待确认"
docStatus: "draft"
---

> **复核提醒：** 本文尚在复核，标定前请先核对机器人型号与相机配置。

## Step 1：让机器人站起来并保证项目能够正常工作

- 短按 + 长按电源，开启前部电源（确保电量在一格以上）。
- 短按 + 长按开启上位机，短按开启下位机（关机顺序相反）。
- 在机器人身上插上遥控器 USB 接收器，开启遥控器。
- 等机器人背屏进入 DEFAULT 模式后，按 LT+RT+START 使机器人站立。
- 重新插拔机器人的双目摄像头接线，保证 ZED 正常工作。

## Step 2：连接机器人

`ssh <用户名>@<机器人 IP>`

机器人用户名、IP 以及编号与目标机器的对应关系，请向负责队员获取，不在公开文档记录。

随后可以进入机器人的 Ubuntu 系统，对机器人的调试都在 SSH 环境中进行。

## Step 3：先修改机器人的内参数据

在当前工作空间下，找到 `robocup_ws/core/src/dvision/src/camera/source/zed_camera.cpp` 文件，确认 `camera_resolution` 的格式是 1080、HD720 还是其他，并记住它。

在机器人的 Ubuntu 系统中，找到 `/usr/local/zed/settings`，里面有 `SN.conf` 文件。

如果此时有不同编号的 conf 文件，怎么确定哪个文件才是正确的？可以运行 `/usr/local/zed/samples` 下面的 `tutorial-Hello ZED`，不过需要自己编译一下。运行后会在终端输出当前 ZED 的 serial number，就可以找到对应的 `SN.conf` 文件。打开对应的 `SN.conf` 文件，根据刚才看到的 `camera_resolution`，把对应的内参数据记住：`fx`、`fy`、`cx`、`cy` 以及几个畸变系数。

重新回到工作空间，找到 `robocup_ws/core/src/dconfig/1/division/camera.yml`，这个就是机器人相机的配置文件（不一定要用 1，但是我们默认使用 1 这个文件夹，后续标外参的时候需要机器人编号也输入 1 即可）。

> **路径待维护人核对：** 原文使用的 `dconfig/1/division/camera.yml` 与 Config 文档中的目录结构可能不一致，请以实际仓库为准。

（1）需要根据 ZED 相机的分辨率和帧率修改 `width`、`height`、`frameRate`。如果不知道，可以打开一个终端运行 `ZED_Explorer`，应该可以查看相关数据；如果不全，可再查找其他查询方法。

（2）把刚刚的内参数据填入这个 yml 文件，即 `projection` 下的 `fx`、`fy`、`cx`、`cy` 和 `distcoeff` 矩阵。`distcoeff` 记录畸变系数和一些数据，`SN.conf` 文件应该只有其中一部分，`ZED_Explorer` 也能看到一部分，需要对应填进去。具体如何填写 `distcoeff` 矩阵，请向文档维护人确认。

至此，内参处理完成。

## Step 4：外参标定过程

摊开标定白布并展平。如图所示，把机器人放在细线交叉点（红圈处，面朝白布），注意图中右上角的图案需要被遮起来。

![标定布摆放示意图：机器人放在红圈标出的细线交叉点](image.webp)

然后打开新的终端运行 `calib_ext`，终端提示时输入机器人位置 A、机器人编号 1（如果没有请忽略），机器人应该会自己运转。

大概运行五分钟左右，即可关闭 tmux 的两个终端。

找到最外层的 `~/dancer-camera` 文件夹，会看到文件名分别为 `bot1_ext_A.txt`（外参标定数据）与 `bot1_in.txt`（去畸变后的内参矩阵）的两个文件，把它们下载到自己的电脑上。

接着在 `robocup_ws/core/src/dconfig` 下找到一个名为 `matlab` 的文件夹，把这个文件夹也一同下载到你的电脑里。

打开你电脑上的 MATLAB，导入这个文件夹，以及 `bot1_ext_A.txt`（外参标定数据）与 `bot1_in.txt`（去畸变后的内参矩阵）这两个文件。在运行之前，需要修改一下 `main.m` 程序，如下图所示，把 `lb` 和 `ub` 数组里 `z` 这一列都改成 50，会有更好的效果。然后点击运行，等待一会儿，你就能看到终端输出了一个外参矩阵，随后会出现一张图。如果图中的红点分布非常集中，且全部在蓝点附近，则效果比较好；如果没有，则要思考哪里出现了问题。

![MATLAB 中 main.m 的 para0、lb、ub 数组设置截图](image-1.webp)

把 MATLAB 终端里生成的外参矩阵复制粘贴到刚刚的 `robocup_ws/core/src/dconfig/1/division/camera.yml`（路径待维护人核对），替换原有的 `extrinsic parameters` 矩阵；该矩阵就在文件最底下，应该很容易看到。

## Step 5：检验标定效果

在 `robocup_ws/core/src/dvision/src/detector/ball_detector.cpp` 这个文件中找到这一行：

`// std::cout<<ball_image<<"---"<<ball_field<<std::endl;`

取消注释，保证终端可以输出球的距离，然后另开一个终端运行 `roslaunch dvision default.launch`。

注：应该还有两个 `dbehavior` 包和 `dancerio` 的 launch 文件要启动，具体启动方式请向文档维护人确认。然后把机器人面朝球，应该就可以看到球的距离在终端输出；可以用卷尺测量一下，看看 x、y 方向上的误差大不大。

## 相关阅读

- [Config 配置管理模块](/docs/documents/config/)
