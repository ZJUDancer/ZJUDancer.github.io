---
title: "编译 lib 和 core"
description: "编译 lib 和 core、配置 ROS 环境的操作说明。"
weight: 6
lastUpdated: "2026-12-24"
maintainer: "待确认"
appliesTo: "待确认"
docStatus: "review"
---

## 编译 lib 和 core

1. 按照 README 下载好 `robocup_ws`，并一键切换分支，下载到机器人的 home 目录下。

2. 打开主目录下的 `.bashrc` 文件，将末尾类似的几行替换为对应代码：

   ```bash
   export ROS_MASTER_URI=http://127.0.0.1:11311
   export ROS_IP=127.0.0.1

   export ROBOT_NAME=pai

   export PATH=/usr/local/cuda/bin:$PATH
   export LD_LIBRARY_PATH=/usr/local/cuda/lib64:$LD_LIBRARY_PATH
   export CUDA_HOME=/usr/local/cuda

   #export Torch_DIR=/home/nvidia/.local/lib/python3.8/site-packages/torch/share/cmake/Torch
   export PKG_CONFIG_PATH=/usr/local/lib/pkgconfig:$PKG_CONFIG_PATH
   export PATH=/usr/local/cuda/bin:/usr/src/tensorrt/bin/:$PATH

   #export PATH=/home/nvidia/.local/bin:/home/nvidia/.local/bin:/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin:/snap/bin
   #export OTA_HOME="/home/nvidia/workspace/ota-client"
   #export PATH=/home/nvidia/.local/bin:/home/nvidia/.local/bin:/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin:/snap/bin
   #export PATH=/home/nvidia/.local/bin:/home/nvidia/.local/bin:/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin:/snap/bin

   export ZJUDANCER_GPU=1
   export LD_LIBRARY_PATH=/usr/lib/aarch64-linux-gnu:/usr/local/cuda-11.4/lib64:$LD_LIBRARY_PATH
   export ZJUDANCER_ROBOTID=3

   source /home/nvidia/robocup_ws/lib/devel/setup.bash
   source /home/nvidia/robocup_ws/core/devel/setup.bash
   ```

   其中倒数第三行是 `ZJUDANCER_ROBOTID`，请根据实际情况修改为当前机器人的编号。

3. 用 VS Code 在 `robocup` 文件夹下直接打开终端。
4. 使用 `cd` 命令切换到 `lib` 文件夹。
5. 运行命令 `catkin_make`。
6. 编译成功后，运行命令 `source devel/setup.bash`，设置环境变量。
7. 使用 `cd` 命令切换到 `core` 文件夹。
8. 运行命令 `catkin_make`。
9. 假如编译失败，可以先在 `lib` 文件夹下运行 `rm -rf build devel`，再运行 `catkin_make`，然后回到 `core` 文件夹，重复该步骤。
10. 如果依旧失败，再检查之前的步骤有无遗漏。

## 相关阅读

- [调试启动](/docs/tutorials/debug-startup/)
- [高擎例程安装](/docs/tutorials/highengine/)
