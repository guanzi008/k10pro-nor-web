export default [
  {
    "id": "ovital",
    "category": "工具",
    "name": "奥维地图",
    "title": "Ovital",
    "desc": "标题栏显示原厂 GPS 状态图标。蓝牙连接或重连后自动运行。默认转发 APRS 台站位置，可切到本机 GPS。需 OVK1 主固件。",
    "keys": "按 1 切换 KISS／GPS，按 2 只收测试，MENU 暂停或继续，EXIT 退出。KISS 每批最多 244 字节。重连自动恢复，GPS 模式会共享本机位置。奥维选通用 APRS 设备、KISS、FF12 服务和 FFF3 通知。查看台站请点“好友”选呼号，再点“定位好友”。RX 为手台收包数，OUT 为送往蓝牙模块的帧数。",
    "bytes": 2992,
    "sha": "4fe7fb8b001944730ea888c4f7a25fee6135af26926e02e2cd16c89a9490fc84"
  },
  {
    "id": "gpsinfo",
    "category": "工具",
    "name": "GPS 信息",
    "title": "GPS Info",
    "desc": "中文显示北京时间（UTC+8）、日期、经纬度、卫星数、海拔和速度。无需蓝牙。",
    "keys": "先在手台原厂菜单开启 GPS，长按 8 选择 GPS Info。按 MENU 或上下键翻页，EXIT 返回。感叹号表示模块未响应，空心图标表示搜星，实心表示已定位。时间来自有效 GPS 报文，未收到时显示横线。",
    "bytes": 2848,
    "sha": "5dd388a5bd5577fd050ba3b2fd121cdd9368ae0450ecaaf3ebe212bf6e7ed968"
  },
  {
    "id": "aisrx",
    "category": "接收",
    "name": "AIS 船舶接收",
    "title": "AIS RX",
    "desc": "接收 AIS 1（161.975 MHz）或 AIS 2（162.025 MHz）。显示 MMSI、经纬度、对地航速、航迹向及报文距今秒数，保留最近 8 艘。",
    "keys": "1、2 选信道，MENU 开始或暂停接收。暂停后上下翻阅，0 清空记录，切换信道清空列表。EXIT 返回原信道。支持报文 1、2、3、18、19，仅做仿真验证，不能用于导航或避碰。",
    "bytes": 3196,
    "sha": "5d524a8dd732490955806371b24c7b512f4e2aebc74f20337839a2b564cb99a1"
  },
  {
    "id": "gnsstest",
    "category": "工具",
    "name": "GNSS 测试",
    "title": "GNSS Test",
    "desc": "查看 GPS、北斗、GLONASS、Galileo、QZSS 和 SBAS 的卫星数、信号强度与峰值，支持开阔天空测试、芯片查询和 NMEA 终端。",
    "keys": "长按 8 选择 GNSS Test，再按 MENU 开始。MENU 或上下键翻页。总览按 * 查看 30 秒测试，0 重测。信号条和终端按 # 切换星座，终端按 * 暂停或继续。芯片页按 8 重新查询，读到启动模式后按 1–7 或 9 试切星座。0 冷启动定位模块会清除星历缓存，切换过星座后请重新进入再操作。按 MENU 确认，* 取消。测试期间暂停主界面与后台上报，EXIT 返回。",
    "bytes": 7392,
    "sha": "06f8ad4ad26876ed396a806e0af97b5c80ad70d3840258631cb7a7cc13e07dad"
  },
  {
    "id": "acarsrx",
    "category": "接收",
    "name": "ACARS 航空报文",
    "title": "ACARS RX",
    "desc": "单频接收 VHF AM-MSK。位置报首页显示北京时间和经纬度，部分顺丰位置报还能看余油和高度，问号表示单位由报文格式推定。换频保留记录，翻页时新报文不打断阅读。仅接收，不支持 VDL Mode 2。",
    "keys": "长按 8 选 ACARS RX，按 MENU 打开，再按 MENU 开始。接收中按 MENU 暂停或继续，暂停期间不收报。↑ ↓ 翻页，4 切记录，6 切换中文、正文和原始块。POS 位置报先看时间和坐标，再翻页查机号、航班及后续数据。有问号的磅和 ft（英尺）是推定单位，按 6 核对原文。2 降低、3 升高 25 kHz，5 回 131.450 MHz。换频保留报文和页码。顶栏出现 > 时，左边是收报频率，右边是当前选频。1 开关报文声音。清空需按两次 0，第一次按 0 后可按 MENU 取消。EXIT 退出后记录不保留。",
    "bytes": 7514,
    "sha": "59c3d0f02dc45f4fa9505ba4b09afd0721c7cbf58cee06cf5ec1e8ab66327755"
  },
  {
    "id": "lbj-rx",
    "category": "接收",
    "name": "LBJ 列车报文接收",
    "title": "LBJ RX",
    "desc": "持续接收 LBJ 报文。弱信号滤波设为 7 kHz，支持备用报文地址 1233999 和 1234001。配属及客运始终站可在预览下方查询。",
    "keys": "MENU 开始或暂停，上下翻历史，0 清空，EXIT 返回。1 原文、2 机车线路、3 坐标、4 广播时间、5 按手台上次定位估算距离方位、6 机车原码。再按同键返回。? 代表双位纠错。配对为推测，交错时可能不准确。新版收包率待实机对照，不能用于安全预警。",
    "bytes": 7528,
    "sha": "979742da80e3f58215fee3ba7f72e9ee3ff98896d42043bc0bdfca15af2351b9"
  },
  {
    "id": "pocsagtx",
    "category": "发送",
    "name": "传呼发送",
    "title": "POCSAG TX",
    "desc": "BP TX · 1200 波特。可独立选频，中文确认后低功率单发。",
    "keys": "仅在获准条件下向自己的设备测试。默认跟随 FM 信道发射频率。传呼号页按 A/B 输入 8 位频率（MHz，三位整数、五位小数），MENU 确定，空白确定恢复跟随，退出不保存。数字键输入 RIC，上下切换功能码，0 为数字，1–3 为文本。F 切换极性。MENU 编辑正文，文本模式 F 切换拼音。MENU 预览，核对发射频率后按 5，5 秒内再按 MENU 单发，星号取消。未实机验收。",
    "bytes": 7432,
    "sha": "c1aedb9d08148097fc36dffb6259525d887de57bc66ae1b3e7f36ddf354accfc"
  },
  {
    "id": "railrx",
    "category": "接收",
    "name": "铁路报文接收",
    "title": "RAILRX",
    "desc": "RAILRX 软件解码。LBJ 显示车次、速度、公里标和机车详情。TDCS 还可查看重量、计长、辆数、车站和信号等。",
    "keys": "打开即接收。使用期间暂停主信道接收、双守听和侧键监听。按 1 开关扬声器，3 切换 LBJ／TDCS，4 或方向键翻历史，6／9 翻 TDCS 字段，0 清空当前模式记录。每种模式保留两条。MENU 暂停或继续，EXIT 退出并恢复原信道。",
    "bytes": 7392,
    "sha": "aa2354e5b9d392ec7cc5dda9f33f76588ab50b774dacd6cd137fff81e3ba3aa5"
  },
  {
    "id": "pocsagrx",
    "category": "接收",
    "name": "传呼接收",
    "title": "POCSAG RX",
    "desc": "BP RX · 1200 波特。显示传呼号和功能码，数字大字居中，支持英文与 SO/SI 中文。",
    "keys": "先在主屏选好接收频率。MENU 开始最长 30 秒单次接收，1 切换极性，2 清空，上下翻中文页。未验证空中接收。",
    "bytes": 2920,
    "sha": "3f2b1ae4389ed1dbf88952f9abde33ce45c520b15cc538b326b0bd3ba44e353a"
  },
  {
    "id": "olafi_sms",
    "category": "接收",
    "name": "Olafi 短信",
    "title": "Olafi SMS RX",
    "desc": "接收 FFSK 中文短信，用原厂拼音输入法编辑本地草稿。",
    "keys": "MENU 单次接收，2 编辑草稿，F 切换拼音。草稿仅在本次运行期间保留，无发送功能。",
    "bytes": 2432,
    "sha": "468ba9e23d4b63b6ef4fe470e265a0cda010b0abd7745b001bd3f661d56d2c86"
  },
  {
    "id": "olafi_mdc",
    "category": "接收",
    "name": "MDC1200",
    "title": "MDC1200 RX",
    "desc": "读取单帧信令中的编号、操作码和参数。",
    "keys": "在原厂主屏选择频率，MENU 开始单次接收。只接收，未实机验证。",
    "bytes": 2232,
    "sha": "d301e54c5ccf1c05b52a4361a44aa34c4021261c45eb8ba159841389ca2e415c"
  },
  {
    "id": "channelbook",
    "category": "工具",
    "name": "信道簿",
    "title": "ChannelBook",
    "desc": "查看 999 条原厂信道的名称及频率记录。",
    "keys": "数字键定位，方向键逐条浏览，MENU 跳至下一条有效记录。只读，不切换当前信道。",
    "bytes": 1316,
    "sha": "e10e29c44855daed523bd7f45c87cd5e5361a728648dcebe047aea86acd19c5b"
  },
  {
    "id": "notepad",
    "category": "工具",
    "name": "拼音便签",
    "title": "Memo",
    "desc": "从原厂编辑页面输入中文和英文，临时记录短文本。",
    "keys": "F 切换拼音，数字键组合，MENU 进入选字，1–5 选择。再次 MENU 确认。退出即清空。",
    "bytes": 1064,
    "sha": "b66a85c14befb450a57f35c29d63ef1d95a13b11954d5db3f862ceca7de79811"
  },
  {
    "id": "qrmap",
    "category": "工具",
    "name": "位置二维码",
    "title": "QR Map",
    "desc": "将 APRS 固定位置转成手机可扫描的地图链接。",
    "keys": "须已在原厂设置固定位置。MENU 重新读取。二维码含精确坐标，请注意分享范围。",
    "bytes": 2408,
    "sha": "64f01353a920f012e76e2c4075a810cb8da53555b64f82c975edad6e862e66e2"
  },
  {
    "id": "doppler",
    "category": "工具",
    "name": "多普勒计算",
    "title": "Doppler",
    "desc": "按当前接收频率估算卫星过境频移，支持两种计算模型。",
    "keys": "0 切换 Sat FM，方向键调整时长，2 和 8 调整仰角，4 和 6 调整高度。MENU 启停，不改动收发频率。",
    "bytes": 2660,
    "sha": "e1887a8108fc32fd9bc99f8fa42b7d19b19f69e384d652f85bfbe71394ab9e54"
  },
  {
    "id": "resistor",
    "category": "工具",
    "name": "色环电阻",
    "title": "Resistor",
    "desc": "计算 3 至 6 环电阻的标称值、容差和温度系数。",
    "keys": "MENU 选择环数，方向键移位，数字和星号选色。",
    "bytes": 1804,
    "sha": "9524f44188c24d0a0e6e640e9acea206220bf8171c4f6e175478ca2ddd423c55"
  },
  {
    "id": "cwtrainer",
    "category": "工具",
    "name": "摩尔斯练习",
    "title": "CW Trainer",
    "desc": "练习字母和数字的点划组合，按键后即时核对。",
    "keys": "4 点，6 划，星号撤销，5 提示，MENU 下一题。仅视觉练习。",
    "bytes": 1484,
    "sha": "e9f7f1c4b621d8e1605a5a9e6d4101325d1247ba018c96758c51077cad672b25"
  },
  {
    "id": "radio-info",
    "category": "工具",
    "name": "频率信息",
    "title": "Radio Info",
    "desc": "显示原厂当前所选信道的接收频率。",
    "keys": "以 MHz 显示五位小数，退出后可在主屏切换信道。",
    "bytes": 224,
    "sha": "9a8bd48c09f22ae55884e695cffd24cfd1e40dd16ff33e0cce5c59266e532c83"
  },
  {
    "id": "stopwatch",
    "category": "工具",
    "name": "秒表",
    "title": "Stopwatch",
    "desc": "用机内时钟记录经过时间，显示到百分之一秒。",
    "keys": "MENU 启停，0 归零。",
    "bytes": 342,
    "sha": "b3d4eb3e71df4943ed7c87306fed8c8e45fa8aa97bf2e17ac2a7bf5b1d8d6502"
  },
  {
    "id": "counter",
    "category": "工具",
    "name": "计数器",
    "title": "Counter",
    "desc": "手动记录 0 至 99 次计数。",
    "keys": "方向键增减，0 清零。",
    "bytes": 192,
    "sha": "2db0315589c9ae3467032530c0feee5229c803350eddc00eebbbf50335e75a44"
  },
  {
    "id": "sysinfo",
    "category": "系统",
    "name": "系统信息",
    "title": "SystemInfo",
    "desc": "查看扩展固件版本、标称存储、运行时间和槽位使用量。",
    "keys": "MENU 重新统计插件数量。",
    "bytes": 1104,
    "sha": "d0c17fa466bc0315ae1fb56aedced4c2b8f020d69dd30cc84a19fc5b8b9d8996"
  },
  {
    "id": "flashmap",
    "category": "系统",
    "name": "存储布局",
    "title": "FlashMap",
    "desc": "浏览片内和外置 NOR 分区，查看部分区域的前六个字节。",
    "keys": "方向键选择，MENU 切换只读预览。",
    "bytes": 1452,
    "sha": "03c04e32af7021af9361eb08f61f54ce080a96368cfd4fb8bb44526b85bd7eaf"
  },
  {
    "id": "handoff",
    "category": "系统",
    "name": "应用交接",
    "title": "Handoff",
    "desc": "在同一槽的 A、B 两个代码段之间传递消息。",
    "keys": "连续按 MENU 在两个页面间交接，观察 PING 与 PONG 的计数。",
    "bytes": 7432,
    "sha": "af78e8336ba95ad3969b0a98e783d6a1a58581aa8c04bcd3939e771649944d28"
  },
  {
    "id": "cube3d",
    "category": "图形",
    "name": "旋转线框",
    "title": "Cube3D",
    "desc": "查看实时绘制的立方体线框。",
    "keys": "上下调速，2 和 8 缩放，MENU 暂停，0 重置。",
    "bytes": 1408,
    "sha": "25ff7bfcda44c221e889bee99b92ea7cbc05267275963273d22fbf9c6718cd79"
  },
  {
    "id": "plasma",
    "category": "图形",
    "name": "等离子波纹",
    "title": "Plasma",
    "desc": "在单色屏上显示随时间变化的干涉纹。",
    "keys": "数字键切换纹理，0 反色，MENU 暂停。",
    "bytes": 620,
    "sha": "c4a3b5eb49f7c40dc60eacf1f1a644ef3258d390a62c82d1027f84cbdd95a701"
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
    "bytes": 1776,
    "sha": "5fcb95ff1cbcb1056c824cdf7acba61e1b50fd801bb4359476d896cb82f3baf6"
  },
  {
    "id": "rapidroll",
    "category": "游戏",
    "name": "升降平台",
    "title": "Lift",
    "desc": "控制小球在不断上升的平台之间移动。",
    "keys": "4 和 6 左右移动，F 暂停，MENU 重开。",
    "bytes": 1652,
    "sha": "99708747384f6fd9cedbc98d86b193a0b4146686949200d88d0f585c83fb1c7b"
  },
  {
    "id": "bounce",
    "category": "游戏",
    "name": "潮汐弹球",
    "title": "Tide Pool",
    "desc": "用挡板接住弹球，清空四排方块。",
    "keys": "4 和 6 移动，F 暂停，MENU 重开。",
    "bytes": 1760,
    "sha": "33b0fcb9f5a32980d6dbfd8a9b6bc5c47a1ff88b8b3390a7ebb344566b29e80c"
  },
  {
    "id": "maze",
    "category": "游戏",
    "name": "迷宫寻标",
    "title": "Beacon Maze",
    "desc": "从第一视角探索迷宫，找到出口处的信标。",
    "keys": "4 和 6 转向，2 前进，8 后退，0 切换平面图，MENU 重开。",
    "bytes": 1820,
    "sha": "46ef56d1d8689877bdb5306f035c0eb7dead10eb60c24d486a6e09e3e0204df7"
  },
  {
    "id": "tiles",
    "category": "游戏",
    "name": "三格拼图",
    "title": "Trio Stack",
    "desc": "移动三格拼块，填满一行即可消除。",
    "keys": "2 旋转，4 和 6 平移，8 下移，0 落底，F 暂停，MENU 重开。",
    "bytes": 1940,
    "sha": "48a9cfd1ea4817eccc51e1ebaff73a004d98d13cb4488af15b64fa172554db16"
  },
  {
    "id": "pickray",
    "category": "游戏",
    "name": "数字搬运",
    "title": "Number Dock",
    "desc": "把相同数字叠在一起，连续消除获得更多分数。",
    "keys": "4 和 6 选列，5 取出，2 放入，星号消除，MENU 重开。",
    "bytes": 1636,
    "sha": "02ae63d427d6a612ce87263cd6fd281539e7936c29b4365aaaaa07897682f9ab"
  },
  {
    "id": "orbit",
    "category": "游戏",
    "name": "星际穿行",
    "title": "Orbit Run",
    "desc": "上下躲避方块，收集十字星。",
    "keys": "2 和 8 或方向键移动，F 暂停，MENU 重开。",
    "bytes": 1236,
    "sha": "d6aad371c0d563465a989b320d578b77c715adbd110edfe8ea32aa421783ff04"
  }
];
