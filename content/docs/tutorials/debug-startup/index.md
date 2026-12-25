---
title: "调试启动"
description: "调试启动时的常用命令。"
weight: 8
lastUpdated: "2026-12-24"
maintainer: "待确认"
appliesTo: "待确认"
docStatus: "review"
---

## 常用调试命令

以下命令在 `/core` 终端下执行（可以多开终端）。

1. 关闭手柄节点：`rosnode kill joy_teleop`。
2. 启动机器人：`roslaunch dlaunch piplus.launch`。停止时按 `Ctrl + C`；最好等到机器人停止移动，在转头的时候停止运行。
3. 零点复位（停止机器人）：可以再开一个终端，备好以下命令，在机器人原地转头的时候运行：

   ```bash
   rostopic pub -r 10 /cmd_vel geometry_msgs/Twist '{linear: {x: 0, y: 0, z: 0}, angular: {x: 0, y: 0, z: 0}}'
   ```

4. 若无法启动机器人，可以留意五个分启动文件的启动情况，并查看报错信息。
5. 启动裁判盒：在 `GameController` 路径下运行 `cargo run`。

## 相关阅读

- [编译 lib 和 core](/docs/tutorials/compile-lib-core/)
- [高擎例程安装](/docs/tutorials/highengine/)
- [Launch 启动文件](/docs/documents/launch/)
