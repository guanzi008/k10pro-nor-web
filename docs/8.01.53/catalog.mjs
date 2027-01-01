export default [
  {
    "id": "ovital",
    "category": "工具",
    "name": "奥维地图",
    "title": "Ovital",
    "desc": "蓝牙连接或重连后自动运行。默认转发 APRS 台站位置，可切到本机 GPS。配合安装协议 13 的 OVK2 固件，位置帧最长 253 字节。",
    "keys": "按 1 切换 KISS／GPS，按 2 只收测试，MENU 暂停或继续，EXIT 退出。KISS 每批最多 244 字节。重连自动恢复，GPS 模式会共享本机位置。奥维选通用 APRS 设备、KISS、FF12 服务和 FFF3 通知。查看台站请点“好友”选呼号，再点“定位好友”。RX 为手台收包数，OUT 为送往蓝牙模块的帧数。",
    "bytes": 3068,
    "sha": "ebec95e175438f8a74e6ff3f6b1dc5d781c2d5ae1c0cfda0018628d411ec6b4f"
  },
  {
    "id": "ble-report",
    "category": "工具",
    "name": "蓝牙上报",
    "title": "BLE Report",
    "desc": "通用蓝牙数据源，可选原厂 APRS、APRS KISS 或 GPS 直通。设置随插件槽保存，退出页面后自动运行。",
    "keys": "按 1、2、3 选择模式，MENU 保存，EXIT 返回。KISS 模式按 0 查看取帧、交串口及过滤计数。安装协议 13 的固件和配套运行库支持最长 253 字节的 AX.25 位置帧，每批最多发送 244 字节。",
    "bytes": 3248,
    "sha": "1a52353c567275cee6479ec221ac962287f3d2c7b91b38ba25e767314cfb20df"
  },
  {
    "id": "gpsinfo",
    "category": "工具",
    "name": "GPS 信息",
    "title": "GPS Info",
    "desc": "中文显示北京时间（UTC+8）、日期、经纬度、卫星数、海拔和速度。无需蓝牙。",
    "keys": "先在手台原厂菜单开启 GPS，长按 8 选择 GPS Info。按 MENU 或上下键翻页，EXIT 返回。感叹号表示模块未响应，空心图标表示搜星，实心表示已定位。时间来自有效 GPS 报文，未收到时显示横线。",
    "bytes": 2848,
    "sha": "a17bd4d82885aecac9907ae782bbce38df9f2727ee1f1b28a7748837a1699091"
  },
  {
    "id": "gnsstest",
    "category": "工具",
    "name": "GNSS 测试",
    "title": "GNSS Test",
    "desc": "查看 GPS、北斗、GLONASS、Galileo、QZSS 和 SBAS 的卫星数、信号强度与峰值，支持开阔天空测试、芯片查询和 NMEA 终端。",
    "keys": "长按 8 选择 GNSS Test，再按 MENU 开始。MENU 或上下键翻页。总览按 * 查看 30 秒测试，0 重测。信号条和终端按 # 切换星座，终端按 * 暂停或继续。芯片页按 8 重新查询，读到启动模式后按 1–7 或 9 试切星座。0 冷启动定位模块会清除星历缓存，切换过星座后请重新进入再操作。按 MENU 确认，* 取消。测试期间暂停主界面与后台上报，EXIT 返回。",
    "bytes": 7392,
    "sha": "b400b9ffd83bb4875172b6ceafbee00e29f09411985b461c1b71d6ea49c3afa6"
  },
  {
    "id": "acarsrx",
    "category": "接收",
    "name": "ACARS 航空报文",
    "title": "ACARS RX",
    "desc": "8.01.53 公制版。高度用米，油量用吨，速度用 km/h。顺丰位置报的推算值带问号。第 11 版修复多空格位置报漏读，识别 #DFB 飞行数据和未完分块。已使用第 10 版时，正常开机连接 USB 补齐译读资源，再覆盖原槽。仅接收 VHF AM-MSK。",
    "keys": "长按 8 选 ACARS RX，按 MENU 打开，再按 MENU 开始。接收中按 MENU 暂停或继续，暂停期间不收报。↑ ↓ 翻页，4 切记录，6 切换中文、正文和原始块。POS 位置报先看时间和坐标，再翻页查机号、航班及后续数据。问号表示单位为推定，按 6 核对原文。2 降低、3 升高 25 kHz，5 回 131.450 MHz。换频保留报文和页码。顶栏出现 > 时，左边是收报频率，右边是当前选频。1 开关报文声音。清空需按两次 0，第一次按 0 后可按 MENU 取消。EXIT 退出后记录不保留。",
    "bytes": 7494,
    "sha": "ef0bd0d62b1bdab58c016d730cc0a195391dec664338f3b3c049ee146f1f5ceb"
  },
  {
    "id": "aisrx",
    "category": "接收",
    "name": "AIS 船舶接收",
    "title": "AIS RX",
    "desc": "接收 AIS 1（161.975 MHz）或 AIS 2（162.025 MHz）。显示 MMSI、经纬度、对地航速、航迹向及报文距今秒数，保留最近 8 艘。",
    "keys": "1、2 选信道，MENU 开始或暂停接收。暂停后上下翻阅，0 清空记录，切换信道清空列表。EXIT 返回原信道。支持报文 1、2、3、18、19，仅做仿真验证，不能用于导航或避碰。",
    "bytes": 3196,
    "sha": "a3298d67a7ea84c48576f0ad2932a6ace35587e29fed944580b8e2016c7950ea"
  },
  {
    "id": "lbj-rx",
    "category": "接收",
    "name": "LBJ 列车报文接收",
    "title": "LBJ RX",
    "desc": "持续接收 LBJ 报文。弱信号滤波设为 7 kHz，支持备用报文地址 1233999 和 1234001。配属及客运始终站可在预览下方查询。",
    "keys": "MENU 开始或暂停，上下翻历史，0 清空，EXIT 返回。1 原文、2 机车线路、3 坐标、4 广播时间、5 按手台上次定位估算距离方位、6 机车原码。再按同键返回。? 代表双位纠错。配对为推测，交错时可能不准确。新版收包率待实机对照，不能用于安全预警。",
    "bytes": 7528,
    "sha": "33328b64379a9dcab50c58d315f7a4039caca1b8c455e68041c3f79adb5802d3"
  },
  {
    "id": "railrx",
    "category": "接收",
    "name": "铁路报文接收",
    "title": "RAILRX",
    "desc": "RAILRX 软件解码。LBJ 显示车次、速度、公里标和机车详情。TDCS 还可查看重量、计长、辆数、车站和信号等。",
    "keys": "打开即接收。使用期间暂停主信道接收、双守听和侧键监听。按 1 开关扬声器，3 切换 LBJ／TDCS，4 或方向键翻历史，6／9 翻 TDCS 字段，0 清空当前模式记录。每种模式保留两条。MENU 暂停或继续，EXIT 退出并恢复原信道。",
    "bytes": 7392,
    "sha": "9d8a1fe458be2ba7e062c775432f9faf6d8fa519ea4bead7634fed1bfa4e0aec"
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
    "keys": "先在主屏选好接收频率。MENU 开始最长 30 秒单次接收，1 切换极性，2 清空，上下翻中文页。未验证空中接收。",
    "bytes": 2920,
    "sha": "7a4ee3e50125afe6501a2f523cba976f2a1e9ec14c9fbc760707cd1d083f8e1c"
  },
  {
    "id": "olafi_sms",
    "category": "接收",
    "name": "Olafi 短信",
    "title": "Olafi SMS RX",
    "desc": "接收 FFSK 中文短信，用原厂拼音输入法编辑本地草稿。",
    "keys": "MENU 单次接收，2 编辑草稿，F 切换拼音。草稿仅在本次运行期间保留，无发送功能。",
    "bytes": 2432,
    "sha": "148a0f6903ae5ae03bd11fe199d67007883b9c5af06a7a00b6be9386b6e0d2f5"
  },
  {
    "id": "olafi_mdc",
    "category": "接收",
    "name": "MDC1200",
    "title": "MDC1200 RX",
    "desc": "读取单帧信令中的编号、操作码和参数。",
    "keys": "在原厂主屏选择频率，MENU 开始单次接收。只接收，未实机验证。",
    "bytes": 2232,
    "sha": "2b2cf3ed974c7c772e0b0007228f3d92baf324337ecfa159271d6f3b8b811988"
  },
  {
    "id": "channelbook",
    "category": "工具",
    "name": "信道簿",
    "title": "ChannelBook",
    "desc": "查看 999 条原厂信道的名称及频率记录。",
    "keys": "数字键定位，方向键逐条浏览，MENU 跳至下一条有效记录。只读，不切换当前信道。",
    "bytes": 1316,
    "sha": "186648d0a5ffab160ae95b5fea1dc993ee495306f5713349a0f358f145339251"
  },
  {
    "id": "notepad",
    "category": "工具",
    "name": "拼音便签",
    "title": "Memo",
    "desc": "从原厂编辑页面输入中文和英文，临时记录短文本。",
    "keys": "F 切换拼音，数字键组合，MENU 进入选字，1–5 选择。再次 MENU 确认。退出即清空。",
    "bytes": 1064,
    "sha": "7338489f4239b0f52b7c4ed4601d366b5ee5e81b9976dfe78a25b99feba94557"
  },
  {
    "id": "qrmap",
    "category": "工具",
    "name": "位置二维码",
    "title": "QR Map",
    "desc": "将 APRS 固定位置转成手机可扫描的地图链接。",
    "keys": "须已在原厂设置固定位置。MENU 重新读取。二维码含精确坐标，请注意分享范围。",
    "bytes": 2408,
    "sha": "f3610204d7e51a0fd9aef686037e1f4772e445c57f7609d3df0f4231af140808"
  },
  {
    "id": "doppler",
    "category": "工具",
    "name": "多普勒计算",
    "title": "Doppler",
    "desc": "按当前接收频率估算卫星过境频移，支持两种计算模型。",
    "keys": "0 切换 Sat FM，方向键调整时长，2 和 8 调整仰角，4 和 6 调整高度。MENU 启停，不改动收发频率。",
    "bytes": 2660,
    "sha": "fb30ad79f6fb193839cde10fd97a4101989292287e5f96596a4480fcb95e6e69"
  },
  {
    "id": "sat-pass",
    "category": "工具",
    "name": "卫星离线跟频",
    "title": "Sat Pass",
    "desc": "同步手机过境计划后可断开手机。FM 显示上下行和亚音，机身 PTT 通话。需要支持离线跟频的 8.01.53 工作台固件。",
    "keys": "先在手机工作台的过境页同步计划。手台按 0 停止，EXIT 返回主屏。SSTV 缓存录音结束后到手机取回。",
    "bytes": 1884,
    "sha": "6a918a6a39493081ef63fa26fe3f87dc9abfe6e2826d65a8452242a07ba5365a"
  },
  {
    "id": "resistor",
    "category": "工具",
    "name": "色环电阻",
    "title": "Resistor",
    "desc": "计算 3 至 6 环电阻的标称值、容差和温度系数。",
    "keys": "MENU 选择环数，方向键移位，数字和星号选色。",
    "bytes": 1804,
    "sha": "4c6d3ba52a2b9aae310f2a40b439eafbf0e191676164432cdbbb67c845f74911"
  },
  {
    "id": "cwtrainer",
    "category": "工具",
    "name": "摩尔斯练习",
    "title": "CW Trainer",
    "desc": "练习字母和数字的点划组合，按键后即时核对。",
    "keys": "4 点，6 划，星号撤销，5 提示，MENU 下一题。仅视觉练习。",
    "bytes": 1484,
    "sha": "fcac144b4183efa220bd34e4e5a5350dd448d29d4fc040279e7ac9886958a47f"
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
    "bytes": 1104,
    "sha": "f79f5319e982832813b1b8f1b1dfa26e51fac97854478daa870422ab40e6b10f"
  },
  {
    "id": "flashmap",
    "category": "系统",
    "name": "存储布局",
    "title": "FlashMap",
    "desc": "浏览片内和外置 NOR 分区，查看部分区域的前六个字节。",
    "keys": "方向键选择，MENU 切换只读预览。",
    "bytes": 1452,
    "sha": "00901ef2c9e9283ec2ea4b8818e1bc019a5e64119276d22c98dda50bb1fbe6ab"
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
    "bytes": 1408,
    "sha": "1471f4fbdb6d7193b9c1167641fe95272ff82a4631888ea813ecfa10dabbb29c"
  },
  {
    "id": "plasma",
    "category": "图形",
    "name": "等离子波纹",
    "title": "Plasma",
    "desc": "在单色屏上显示随时间变化的干涉纹。",
    "keys": "数字键切换纹理，0 反色，MENU 暂停。",
    "bytes": 620,
    "sha": "db619400135774d9ef9777836bdd0e441dc9af125ab2614a52ae65fe582b44f3"
  },
  {
    "id": "sokoban",
    "category": "游戏",
    "name": "推箱子",
    "title": "Crate Paths",
    "desc": "24 关推箱子谜题，支持撤销和重新开始。",
    "keys": "2、4、6、8 移动，0 撤销，方向键换关，MENU 重开或进入下一关。",
    "bytes": 7392,
    "sha": "1de1de5194d7ba02c9c6080e5070913c5451de3ee2f79638ac42fa66351f18f0"
  },
  {
    "id": "snake",
    "category": "游戏",
    "name": "贪吃蛇",
    "title": "Vine",
    "desc": "引导方格蛇收集食物，避免碰到自身和边界。",
    "keys": "2、4、6、8 转向，F 暂停，MENU 重开。",
    "bytes": 1816,
    "sha": "54334c9ddaac8b3ee99146dbf30700aa448c0b3e6125afbe2d78d732485b52d7"
  },
  {
    "id": "minesweeper",
    "category": "游戏",
    "name": "扫雷",
    "title": "Field",
    "desc": "在 10 × 8 棋盘中标记隐藏的 10 个雷。",
    "keys": "2、4、6、8 移动，5 翻开，星号标记，0 重开。",
    "bytes": 1776,
    "sha": "38242dc6be7af602758f569fda39a5e5a39b88b025cc71b77641cd4c9a4452eb"
  },
  {
    "id": "rapidroll",
    "category": "游戏",
    "name": "升降平台",
    "title": "Lift",
    "desc": "控制小球在不断上升的平台之间移动。",
    "keys": "4 和 6 左右移动，F 暂停，MENU 重开。",
    "bytes": 1652,
    "sha": "6e0c40e260e6a7f90f8eec3efff32b3e05f91414fdff6c8e3dead4a44f71b9cf"
  },
  {
    "id": "bounce",
    "category": "游戏",
    "name": "潮汐弹球",
    "title": "Tide Pool",
    "desc": "用挡板接住弹球，清空四排方块。",
    "keys": "4 和 6 移动，F 暂停，MENU 重开。",
    "bytes": 1760,
    "sha": "de2ba05f4bdeeb84f22c25952e3045b6534629c2ebffa23f40a3c5673d5a2b8c"
  },
  {
    "id": "maze",
    "category": "游戏",
    "name": "迷宫寻标",
    "title": "Beacon Maze",
    "desc": "从第一视角探索迷宫，找到出口处的信标。",
    "keys": "4 和 6 转向，2 前进，8 后退，0 切换平面图，MENU 重开。",
    "bytes": 1820,
    "sha": "ab02d8797c3c78da4b48436d8d319639079d05b566bb5314138bde3dda229e7a"
  },
  {
    "id": "tiles",
    "category": "游戏",
    "name": "三格拼图",
    "title": "Trio Stack",
    "desc": "移动三格拼块，填满一行即可消除。",
    "keys": "2 旋转，4 和 6 平移，8 下移，0 落底，F 暂停，MENU 重开。",
    "bytes": 1940,
    "sha": "3cf8b4870e73d692f28e72cb280a1d5d297eb0d0396ade171a24adeda82b467a"
  },
  {
    "id": "pickray",
    "category": "游戏",
    "name": "数字搬运",
    "title": "Number Dock",
    "desc": "把相同数字叠在一起，连续消除获得更多分数。",
    "keys": "4 和 6 选列，5 取出，2 放入，星号消除，MENU 重开。",
    "bytes": 1636,
    "sha": "0d25d1b852aa18277a7301eda50488484b619d5c8f5c6672cbe24e889afd1a81"
  },
  {
    "id": "orbit",
    "category": "游戏",
    "name": "星际穿行",
    "title": "Orbit Run",
    "desc": "上下躲避方块，收集十字星。",
    "keys": "2 和 8 或方向键移动，F 暂停，MENU 重开。",
    "bytes": 1236,
    "sha": "7562c3ba13d6685ac01e49ea48ed7796c658a6a5cfbd6ba001b77e0e2d307946"
  }
];
