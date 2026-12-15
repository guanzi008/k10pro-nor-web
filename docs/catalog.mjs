export default [
  {
    "id": "pocsagrx",
    "category": "接收",
    "name": "传呼机",
    "title": "POCSAG RX",
    "desc": "接收 1200 波特 POCSAG，显示 RIC、功能码与数字或英文消息。",
    "keys": "先在主屏选好接收频率。MENU 开始最长 30 秒单次接收，1 切换极性，2 清空。实验功能，未验证空中接收。",
    "bytes": 2060,
    "sha": "949f538458809acb0501fc963d4bfd690bb0cce2e8f673a05c10d10f95bdc006"
  },
  {
    "id": "olafi_sms",
    "category": "接收",
    "name": "Olafi 短信",
    "title": "Olafi SMS RX",
    "desc": "接收 FFSK 中文短信，用原厂拼音输入法编辑本地草稿。",
    "keys": "MENU 单次接收，2 编辑草稿，F 切换拼音。草稿仅在本次运行期间保留，无发送功能。",
    "bytes": 1664,
    "sha": "c14e109de432da75c3025db77e7ebb251d6c7a18f79fa0836927e215585b030c"
  },
  {
    "id": "olafi_mdc",
    "category": "接收",
    "name": "MDC1200",
    "title": "MDC1200 RX",
    "desc": "读取单帧信令中的编号、操作码和参数。",
    "keys": "在原厂主屏选择频率，MENU 开始单次接收。只接收，未实机验证。",
    "bytes": 1888,
    "sha": "d39f87837c24d5ad6f1ec65b7374b455586796a714147a54be21d763a03dd47b"
  },
  {
    "id": "channelbook",
    "category": "工具",
    "name": "信道簿",
    "title": "ChannelBook",
    "desc": "查看 999 条原厂信道的名称及频率记录。",
    "keys": "数字键定位，方向键逐条浏览，MENU 跳至下一条有效记录。只读，不切换当前信道。",
    "bytes": 976,
    "sha": "6a95f026854f681b15a758a46e9586e10ba5401cd86a9f39b7da14ab64c87d4e"
  },
  {
    "id": "notepad",
    "category": "工具",
    "name": "拼音便签",
    "title": "Memo",
    "desc": "从原厂编辑页面输入中文和英文，临时记录短文本。",
    "keys": "F 切换拼音，数字键组合，MENU 进入选字，1–5 选择。再次 MENU 确认。退出即清空。",
    "bytes": 696,
    "sha": "ebec795bd12a962d61721648441b3e3b7e719dcfaf9fde17f8e8f87e0d19d374"
  },
  {
    "id": "qrmap",
    "category": "工具",
    "name": "位置二维码",
    "title": "QR Map",
    "desc": "将 APRS 固定位置转成手机可扫描的地图链接。",
    "keys": "须已在原厂设置固定位置。MENU 重新读取。二维码含精确坐标，请注意分享范围。",
    "bytes": 2160,
    "sha": "b9e7951563c0fd15d02ddf74dad3547f67dd83545c24fc7130040195a6826bd5"
  },
  {
    "id": "doppler",
    "category": "工具",
    "name": "多普勒计算",
    "title": "Doppler",
    "desc": "按当前接收频率估算卫星过境频移，支持两种计算模型。",
    "keys": "0 切换 Sat FM，方向键调整时长，2 和 8 调整仰角，4 和 6 调整高度。MENU 启停，不改动收发频率。",
    "bytes": 2292,
    "sha": "cd3c88b23da8f4e568aa8672198280696180c93f19e5532dc3f2bfc75b9e3033"
  },
  {
    "id": "resistor",
    "category": "工具",
    "name": "色环电阻",
    "title": "Resistor",
    "desc": "计算 3 至 6 环电阻的标称值、容差和温度系数。",
    "keys": "MENU 选择环数，方向键移位，数字和星号选色。",
    "bytes": 1584,
    "sha": "a892ad1593a128f97fe00974ceb0e6fbc44bde6b49e76e895ef7a544bfe853ff"
  },
  {
    "id": "cwtrainer",
    "category": "工具",
    "name": "摩尔斯练习",
    "title": "CW Trainer",
    "desc": "练习字母和数字的点划组合，按键后即时核对。",
    "keys": "4 点，6 划，星号撤销，5 提示，MENU 下一题。仅视觉练习。",
    "bytes": 1280,
    "sha": "79bb610c1347c2aa51ff49293137e2243779b5cc0161502a733ba35a65b261d7"
  },
  {
    "id": "radio-info",
    "category": "工具",
    "name": "频率信息",
    "title": "Radio Info",
    "desc": "显示原厂当前所选信道的接收频率。",
    "keys": "以 MHz 显示五位小数，退出后可在主屏切换信道。",
    "bytes": 224,
    "sha": "5acd533192f6a8cd03c4ddf049f90ef463e18e8356ed61de6166d8451439f0a9"
  },
  {
    "id": "stopwatch",
    "category": "工具",
    "name": "秒表",
    "title": "Stopwatch",
    "desc": "用机内时钟记录经过时间，显示到百分之一秒。",
    "keys": "MENU 启停，0 归零。",
    "bytes": 324,
    "sha": "a71ecccbad6f9c0d6a5ce46524607c4f949e0b68f959a4ed2ae1bbd7cb082a89"
  },
  {
    "id": "counter",
    "category": "工具",
    "name": "计数器",
    "title": "Counter",
    "desc": "手动记录 0 至 99 次计数。",
    "keys": "方向键增减，0 清零。",
    "bytes": 192,
    "sha": "d379f975bf176950c2539b3d674e102464e8682c9e942d2103b74fc2bac0e0eb"
  },
  {
    "id": "sysinfo",
    "category": "系统",
    "name": "系统信息",
    "title": "SystemInfo",
    "desc": "查看扩展固件版本、标称存储、运行时间和槽位使用量。",
    "keys": "MENU 重新统计插件数量。",
    "bytes": 860,
    "sha": "c109f0d21ed9173617df8e0029547ed319cfcd8e85f554b230786b3b168c637f"
  },
  {
    "id": "flashmap",
    "category": "系统",
    "name": "存储布局",
    "title": "FlashMap",
    "desc": "浏览片内和外置 NOR 分区，查看部分区域的前六个字节。",
    "keys": "方向键选择，MENU 切换只读预览。",
    "bytes": 800,
    "sha": "985fc482eda1561da73870ce897f8d04ae30bbb888b9f706a63754d28523dbc0"
  },
  {
    "id": "handoff",
    "category": "系统",
    "name": "应用交接",
    "title": "Handoff",
    "desc": "在同一槽的 A、B 两个代码段之间传递消息。",
    "keys": "连续按 MENU 在两个页面间交接，观察 PING 与 PONG 的计数。",
    "bytes": 7432,
    "sha": "4230ed3938283a5872bb85a2d7a8157decdb56e005f6fce2de4f3b3cedfe1593"
  },
  {
    "id": "cube3d",
    "category": "图形",
    "name": "旋转线框",
    "title": "Cube3D",
    "desc": "查看实时绘制的立方体线框。",
    "keys": "上下调速，2 和 8 缩放，MENU 暂停，0 重置。",
    "bytes": 1324,
    "sha": "fbe427ae34807d0cb50b9817fb307262426e8ea3a32027e9bf068cf92b61d082"
  },
  {
    "id": "plasma",
    "category": "图形",
    "name": "等离子波纹",
    "title": "Plasma",
    "desc": "在单色屏上显示随时间变化的干涉纹。",
    "keys": "数字键切换纹理，0 反色，MENU 暂停。",
    "bytes": 504,
    "sha": "0fa330f710cef071d1f5de4f0f0e0f13a6a4793513ee3ad84b774ded4bb1425e"
  },
  {
    "id": "sokoban",
    "category": "游戏",
    "name": "推箱子",
    "title": "Crate Paths",
    "desc": "24 关推箱子谜题，支持撤销和重新开始。",
    "keys": "2、4、6、8 移动，0 撤销，方向键换关，MENU 重开或进入下一关。",
    "bytes": 7392,
    "sha": "31916aec4743ff4de63a690cc23d1a3454bf2cf35bfca8ec7e6cfeed0645e91f"
  },
  {
    "id": "snake",
    "category": "游戏",
    "name": "贪吃蛇",
    "title": "Vine",
    "desc": "引导方格蛇收集食物，避免碰到自身和边界。",
    "keys": "2、4、6、8 转向，F 暂停，MENU 重开。",
    "bytes": 1816,
    "sha": "8dd2f61ff10ec360fc2f9e84f86bdde88b20e99e8c7fcaf29f3d885f644d0c27"
  },
  {
    "id": "minesweeper",
    "category": "游戏",
    "name": "扫雷",
    "title": "Field",
    "desc": "在 10 × 8 棋盘中标记隐藏的 10 个雷。",
    "keys": "2、4、6、8 移动，5 翻开，星号标记，0 重开。",
    "bytes": 1764,
    "sha": "56569b5fcc8fb62e7c570af5c7903103c3175df51a140ca95ca0bd8e4d134dac"
  },
  {
    "id": "rapidroll",
    "category": "游戏",
    "name": "升降平台",
    "title": "Lift",
    "desc": "控制小球在不断上升的平台之间移动。",
    "keys": "4 和 6 左右移动，F 暂停，MENU 重开。",
    "bytes": 1564,
    "sha": "098266a4f6318f6c333b0fc52479e6e7b6483f470a83298476f246178249f30c"
  },
  {
    "id": "bounce",
    "category": "游戏",
    "name": "潮汐弹球",
    "title": "Tide Pool",
    "desc": "用挡板接住弹球，清空四排方块。",
    "keys": "4 和 6 移动，F 暂停，MENU 重开。",
    "bytes": 1656,
    "sha": "ffed676717c070b9cec5cbbcec9781bae3652cf5775808fd2fcfbae41927da05"
  },
  {
    "id": "maze",
    "category": "游戏",
    "name": "迷宫寻标",
    "title": "Beacon Maze",
    "desc": "从第一视角探索迷宫，找到出口处的信标。",
    "keys": "4 和 6 转向，2 前进，8 后退，0 切换平面图，MENU 重开。",
    "bytes": 1788,
    "sha": "ab6bd0a27cba896cf4499235ed9422b231799891401696aa3828284979284d8d"
  },
  {
    "id": "tiles",
    "category": "游戏",
    "name": "三格拼图",
    "title": "Trio Stack",
    "desc": "移动三格拼块，填满一行即可消除。",
    "keys": "2 旋转，4 和 6 平移，8 下移，0 落底，F 暂停，MENU 重开。",
    "bytes": 1940,
    "sha": "75ac17e284c948bf4096cc5078a8a14252f49b18f209a69c9e941461b20ef2ec"
  },
  {
    "id": "pickray",
    "category": "游戏",
    "name": "数字搬运",
    "title": "Number Dock",
    "desc": "把相同数字叠在一起，连续消除获得更多分数。",
    "keys": "4 和 6 选列，5 取出，2 放入，星号消除，MENU 重开。",
    "bytes": 1572,
    "sha": "d62136a73de06df2c6e8fb39b6004912dba99dadae44f33e27c46a3a07da334d"
  },
  {
    "id": "orbit",
    "category": "游戏",
    "name": "星际穿行",
    "title": "Orbit Run",
    "desc": "上下躲避方块，收集十字星。",
    "keys": "2 和 8 或方向键移动，F 暂停，MENU 重开。",
    "bytes": 1156,
    "sha": "a574f11d589b1aff78806dd7b423a94d985d25377b5b96a35464296e80be8387"
  }
];
