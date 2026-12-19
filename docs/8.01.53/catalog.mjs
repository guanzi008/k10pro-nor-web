export default [
  {
    "id": "ovital",
    "category": "工具",
    "name": "奥维地图",
    "title": "Ovital",
    "desc": "标题栏显示原厂 GPS 状态图标。蓝牙连接或重连后自动运行。默认转发 APRS 台站位置，可切到本机 GPS。需 OVK2 主固件。",
    "keys": "按 1 切换 KISS／GPS，按 2 只收测试，MENU 暂停或继续，EXIT 退出。重连自动恢复，GPS 模式会共享本机位置。奥维选通用 APRS 设备、KISS、FF12 服务和 FFF3 通知。查看台站请点“好友”选呼号，再点“定位好友”。RX 为手台收包数，OUT 为送往蓝牙模块的帧数。",
    "bytes": 2760,
    "sha": "7f885994191eab055ba5e41c78272c820b39381cd39bfe70cd07d46205df03ab"
  },
  {
    "id": "ble-report",
    "category": "工具",
    "name": "蓝牙上报",
    "title": "BLE Report",
    "desc": "通用蓝牙数据源，可选原厂 APRS、APRS KISS 或 GPS 直通。设置随插件槽保存，退出页面后自动运行。",
    "keys": "按 1、2、3 选择模式，MENU 保存，EXIT 返回。删除插件或设置损坏时恢复原厂 APRS。奥维使用 KISS 时可查看台站，使用 GPS 直通可分享本机位置。",
    "bytes": 3140,
    "sha": "9fe5cf6b02947fc75751ae5936252c7a38050dd8e5766faa2cf3101f5da828ee"
  },
  {
    "id": "gpsinfo",
    "category": "工具",
    "name": "GPS 信息",
    "title": "GPS Info",
    "desc": "中文显示北京时间（UTC+8）、日期、经纬度、卫星数、海拔和速度。无需蓝牙。",
    "keys": "先在手台原厂菜单开启 GPS，长按 8 选择 GPS Info。按 MENU 或上下键翻页，EXIT 返回。感叹号表示模块未响应，空心图标表示搜星，实心表示已定位。时间来自有效 GPS 报文，未收到时显示横线。",
    "bytes": 2836,
    "sha": "21e2a4d8168383056dee0c2295d37eaf35da3b14059827a3ea9563875d8d765c"
  },
  {
    "id": "aisrx",
    "category": "接收",
    "name": "AIS 船舶接收",
    "title": "AIS RX",
    "desc": "实验接收 AIS 1（161.975 MHz）或 AIS 2（162.025 MHz）。显示 MMSI、经纬度、对地航速、航迹向及报文距今秒数，保留最近 8 艘。",
    "keys": "1、2 选信道，MENU 开始或暂停接收。暂停后上下翻阅，0 清空记录，切换信道清空列表。EXIT 返回原信道。支持报文 1、2、3、18、19，仅做仿真验证，不能用于导航或避碰。",
    "bytes": 3200,
    "sha": "8818fb9bac168104fae177cd4ed80770ab8f3f52107975d18ea3584844d9828d"
  },
  {
    "id": "lbj-rx",
    "category": "接收",
    "name": "LBJ 列车报文接收",
    "title": "LBJ RX",
    "desc": "821.2375 MHz 持续监听。支持基础报文、机车线路、列车经纬度与独立授时。配属及客运始终站可在预览下方查询。",
    "keys": "MENU 开始或暂停，上下翻历史，0 清空，EXIT 返回。1 原文、2 机车线路、3 坐标、4 广播时间、5 按手台上次定位估算距离方位、6 机车原码。再按同键返回。? 代表双位纠错。配对为推测，交错时可能不准确。仅仿真验证，不能用于安全预警。",
    "bytes": 7528,
    "sha": "f95014c95d2b718e494f7f64d43a6c201d44b300bf3b4b1062a8fdf1996b5388"
  },
  {
    "id": "pocsagtx",
    "category": "发送",
    "name": "传呼发送",
    "title": "POCSAG TX",
    "desc": "BP TX · 1200 波特。可独立选频，中文确认后低功率单发。",
    "keys": "仅在获准条件下向自己的设备测试。默认跟随 FM 信道发射频率。传呼号页按 A/B 输入 8 位频率（MHz，三位整数、五位小数），MENU 确定，空白确定恢复跟随，退出不保存。数字键输入 RIC，上下切换功能码，0 为数字，1–3 为文本。F 切换极性。MENU 编辑正文，文本模式 F 切换拼音。MENU 预览，核对发射频率后按 5，5 秒内再按 MENU 单发，星号取消。未实机验收。",
    "bytes": 7432,
    "sha": "249783994badb90777c975ad765574d3896af82e53aa13622655d4d5908444c9"
  },
  {
    "id": "pocsagrx",
    "category": "接收",
    "name": "传呼接收",
    "title": "POCSAG RX",
    "desc": "BP RX · 1200 波特。显示传呼号和功能码，数字大字居中，支持英文与 SO/SI 中文。",
    "keys": "先在主屏选好接收频率。MENU 开始最长 30 秒单次接收，1 切换极性，2 清空，上下翻中文页。实验功能，未验证空中接收。",
    "bytes": 2924,
    "sha": "4a25cc6cf0a9505dd0c015530efb02b801d718e237a4abdb4454d3d8ef72252d"
  },
  {
    "id": "olafi_sms",
    "category": "接收",
    "name": "Olafi 短信",
    "title": "Olafi SMS RX",
    "desc": "接收 FFSK 中文短信，用原厂拼音输入法编辑本地草稿。",
    "keys": "MENU 单次接收，2 编辑草稿，F 切换拼音。草稿仅在本次运行期间保留，无发送功能。",
    "bytes": 2436,
    "sha": "bef4dc02d6cb47a3573965a3af9196d3840ec9f3d4cd28299958f92dcbd3cf4d"
  },
  {
    "id": "olafi_mdc",
    "category": "接收",
    "name": "MDC1200",
    "title": "MDC1200 RX",
    "desc": "读取单帧信令中的编号、操作码和参数。",
    "keys": "在原厂主屏选择频率，MENU 开始单次接收。只接收，未实机验证。",
    "bytes": 2236,
    "sha": "7be811728df9aa81fd15c54acea3d59262377dc27f46457c8fe1cf133736a775"
  },
  {
    "id": "channelbook",
    "category": "工具",
    "name": "信道簿",
    "title": "ChannelBook",
    "desc": "查看 999 条原厂信道的名称及频率记录。",
    "keys": "数字键定位，方向键逐条浏览，MENU 跳至下一条有效记录。只读，不切换当前信道。",
    "bytes": 1320,
    "sha": "060ecec5d29f0fabc8161e56c7a57e27e9901c4ec9cbc4fb359e3284ac65a718"
  },
  {
    "id": "notepad",
    "category": "工具",
    "name": "拼音便签",
    "title": "Memo",
    "desc": "从原厂编辑页面输入中文和英文，临时记录短文本。",
    "keys": "F 切换拼音，数字键组合，MENU 进入选字，1–5 选择。再次 MENU 确认。退出即清空。",
    "bytes": 1068,
    "sha": "027c42bad5d6f0c3fdcacce53939da042d7fc524dcda099692b0c26d067cef04"
  },
  {
    "id": "qrmap",
    "category": "工具",
    "name": "位置二维码",
    "title": "QR Map",
    "desc": "将 APRS 固定位置转成手机可扫描的地图链接。",
    "keys": "须已在原厂设置固定位置。MENU 重新读取。二维码含精确坐标，请注意分享范围。",
    "bytes": 2412,
    "sha": "6094cb43999e2f38d03b10841beb6b339b02aada858e639831132d9c4a12f5a8"
  },
  {
    "id": "doppler",
    "category": "工具",
    "name": "多普勒计算",
    "title": "Doppler",
    "desc": "按当前接收频率估算卫星过境频移，支持两种计算模型。",
    "keys": "0 切换 Sat FM，方向键调整时长，2 和 8 调整仰角，4 和 6 调整高度。MENU 启停，不改动收发频率。",
    "bytes": 2664,
    "sha": "9d857030349528b81b197888d9a8eebf9e1360da0c0b565e4adfb171125d049b"
  },
  {
    "id": "resistor",
    "category": "工具",
    "name": "色环电阻",
    "title": "Resistor",
    "desc": "计算 3 至 6 环电阻的标称值、容差和温度系数。",
    "keys": "MENU 选择环数，方向键移位，数字和星号选色。",
    "bytes": 1808,
    "sha": "92a5b1d4b30f91cddbc357ee0e1e5a64c84dfcd1334cb77354559828ef049ec6"
  },
  {
    "id": "cwtrainer",
    "category": "工具",
    "name": "摩尔斯练习",
    "title": "CW Trainer",
    "desc": "练习字母和数字的点划组合，按键后即时核对。",
    "keys": "4 点，6 划，星号撤销，5 提示，MENU 下一题。仅视觉练习。",
    "bytes": 1488,
    "sha": "8f673a64c28da38f2adfb0f5e2472c35f9ab9bc6bbe136f7c50ea9cf581cee7a"
  },
  {
    "id": "radio-info",
    "category": "工具",
    "name": "频率信息",
    "title": "Radio Info",
    "desc": "显示原厂当前所选信道的接收频率。",
    "keys": "以 MHz 显示五位小数，退出后可在主屏切换信道。",
    "bytes": 224,
    "sha": "c0541121aeb3decb040d9e35fa2266e293df90ab2780d54d11c9aaf83539b2d7"
  },
  {
    "id": "stopwatch",
    "category": "工具",
    "name": "秒表",
    "title": "Stopwatch",
    "desc": "用机内时钟记录经过时间，显示到百分之一秒。",
    "keys": "MENU 启停，0 归零。",
    "bytes": 342,
    "sha": "e50a1970e81a478ef96dad272af377ef051e386319d2993dab47b75c80141c2e"
  },
  {
    "id": "counter",
    "category": "工具",
    "name": "计数器",
    "title": "Counter",
    "desc": "手动记录 0 至 99 次计数。",
    "keys": "方向键增减，0 清零。",
    "bytes": 192,
    "sha": "c2c3f82ea3fcd13dfbf3a7fcb72a73f52f0449e52c53fce4ad7e2fc1f7e4fd43"
  },
  {
    "id": "sysinfo",
    "category": "系统",
    "name": "系统信息",
    "title": "SystemInfo",
    "desc": "查看扩展固件版本、标称存储、运行时间和槽位使用量。",
    "keys": "MENU 重新统计插件数量。",
    "bytes": 1108,
    "sha": "8dd8512df4e463b83c62f4c62e5fcbb2daf4aab8ec8a80c090bc669caf77f76d"
  },
  {
    "id": "flashmap",
    "category": "系统",
    "name": "存储布局",
    "title": "FlashMap",
    "desc": "浏览片内和外置 NOR 分区，查看部分区域的前六个字节。",
    "keys": "方向键选择，MENU 切换只读预览。",
    "bytes": 1456,
    "sha": "9177cd24ea54d80251bc579bd990e5de96c9f7fc40a7a3cd088b0bcb9279e10a"
  },
  {
    "id": "handoff",
    "category": "系统",
    "name": "应用交接",
    "title": "Handoff",
    "desc": "在同一槽的 A、B 两个代码段之间传递消息。",
    "keys": "连续按 MENU 在两个页面间交接，观察 PING 与 PONG 的计数。",
    "bytes": 7432,
    "sha": "c5c772f8be150c937129e50e8524f3f5c29fe7776e7af323b4c229d971a909ea"
  },
  {
    "id": "cube3d",
    "category": "图形",
    "name": "旋转线框",
    "title": "Cube3D",
    "desc": "查看实时绘制的立方体线框。",
    "keys": "上下调速，2 和 8 缩放，MENU 暂停，0 重置。",
    "bytes": 1412,
    "sha": "06655e342da0c0943fc5993c982b19f3d306f6d29b1d9dfe8b21974f96c96d62"
  },
  {
    "id": "plasma",
    "category": "图形",
    "name": "等离子波纹",
    "title": "Plasma",
    "desc": "在单色屏上显示随时间变化的干涉纹。",
    "keys": "数字键切换纹理，0 反色，MENU 暂停。",
    "bytes": 624,
    "sha": "89991b37637e7db0182d3c2c36b30406cefa1059caeb7f1981fb7f69197f16be"
  },
  {
    "id": "sokoban",
    "category": "游戏",
    "name": "推箱子",
    "title": "Crate Paths",
    "desc": "24 关推箱子谜题，支持撤销和重新开始。",
    "keys": "2、4、6、8 移动，0 撤销，方向键换关，MENU 重开或进入下一关。",
    "bytes": 7396,
    "sha": "1399c7cab506f3a2658217e4b47a99a7a73bf2cccee35a8ab89c84ea6377faa7"
  },
  {
    "id": "snake",
    "category": "游戏",
    "name": "贪吃蛇",
    "title": "Vine",
    "desc": "引导方格蛇收集食物，避免碰到自身和边界。",
    "keys": "2、4、6、8 转向，F 暂停，MENU 重开。",
    "bytes": 1820,
    "sha": "b1b5510b5a1ecc841e7e6fe24bfa16e3ea27f69aa3bd2f43464dc2286cdbe59d"
  },
  {
    "id": "minesweeper",
    "category": "游戏",
    "name": "扫雷",
    "title": "Field",
    "desc": "在 10 × 8 棋盘中标记隐藏的 10 个雷。",
    "keys": "2、4、6、8 移动，5 翻开，星号标记，0 重开。",
    "bytes": 1780,
    "sha": "c83d93072ab710fae2dd66987f8d710bf27c908a181a98f68e74d8304e657ca8"
  },
  {
    "id": "rapidroll",
    "category": "游戏",
    "name": "升降平台",
    "title": "Lift",
    "desc": "控制小球在不断上升的平台之间移动。",
    "keys": "4 和 6 左右移动，F 暂停，MENU 重开。",
    "bytes": 1656,
    "sha": "19cb68f9792bce7cbde23702f3d682d7b4c285ce51a65d9256244cbce55e1d2b"
  },
  {
    "id": "bounce",
    "category": "游戏",
    "name": "潮汐弹球",
    "title": "Tide Pool",
    "desc": "用挡板接住弹球，清空四排方块。",
    "keys": "4 和 6 移动，F 暂停，MENU 重开。",
    "bytes": 1764,
    "sha": "0de111d33b30b9611d665e48c3880a77d8a7f775da5b200878709356d8b1a9d3"
  },
  {
    "id": "maze",
    "category": "游戏",
    "name": "迷宫寻标",
    "title": "Beacon Maze",
    "desc": "从第一视角探索迷宫，找到出口处的信标。",
    "keys": "4 和 6 转向，2 前进，8 后退，0 切换平面图，MENU 重开。",
    "bytes": 1824,
    "sha": "75d74c979250e251b82d228c34aa1fb3fc44ad717193d5197c1de8da7325f418"
  },
  {
    "id": "tiles",
    "category": "游戏",
    "name": "三格拼图",
    "title": "Trio Stack",
    "desc": "移动三格拼块，填满一行即可消除。",
    "keys": "2 旋转，4 和 6 平移，8 下移，0 落底，F 暂停，MENU 重开。",
    "bytes": 1944,
    "sha": "1cdd732d51157df2465e5e1ab4247b1d12e518b0a75c676389019bb4fc150523"
  },
  {
    "id": "pickray",
    "category": "游戏",
    "name": "数字搬运",
    "title": "Number Dock",
    "desc": "把相同数字叠在一起，连续消除获得更多分数。",
    "keys": "4 和 6 选列，5 取出，2 放入，星号消除，MENU 重开。",
    "bytes": 1640,
    "sha": "e389ab6b6232a55b1863d65ada8e6767fe7c28c9257b0a2ab7d140e56dcea25a"
  },
  {
    "id": "orbit",
    "category": "游戏",
    "name": "星际穿行",
    "title": "Orbit Run",
    "desc": "上下躲避方块，收集十字星。",
    "keys": "2 和 8 或方向键移动，F 暂停，MENU 重开。",
    "bytes": 1240,
    "sha": "8de92a84cac2296eff4e2b6210b1d97dc9280f7c968b25068932aff0b8941f44"
  }
];
