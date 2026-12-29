# K10 Pro NOR 插件中心

[打开插件中心](https://guanzi008.github.io/k10pro-nor-web/) · [在线写频](https://guanzi008.github.io/k10pro-cps-web/)

适用于中文 UV-K10 Pro 的 8.01.53 OVK2 和 8.01.49 OVK1 扩展固件。连接后，网页会按手台上的固件匹配插件和 NOR 资源。两个版本各有 16 个插件槽，每槽 8 KiB。

请用桌面 Chrome 或 Edge 打开安装页。已刷过扩展固件可直接点「连接手台」。手台长按 8 打开应用列表，MENU 启动，EXIT 返回主屏。串口操作在浏览器内完成。

目录由 `catalog.txt` 维护。运行 `python3 sync.py` 可从同级插件仓库同步安装包、校验值和客户端。GitHub Pages 从 `main` 的 `docs` 目录发布。第三方项目的说明和许可见 `docs/licenses`。

## 8.01.53 数字直输版

[预选数字直输版](https://guanzi008.github.io/k10pro-nor-web/?layout=direct)。主屏在频率模式直接输入六位频率，在存储模式直接输入三位信道号。按 # 再按数字调用快捷键，长按 8 打开应用。与标准版共用 OVK2 协议和插件目录，正常连接显示 8.01.53。刷写前请在确认框中核对按键版本。标准版与数字直输版共用同次发布的 NOR 资源。

## 8.01.53 工作台版

网页工作台 1.0.4 的两版工作台主固件修复了串口报错后蓝牙图标可能停在启动中、已连接或待连接的问题。需要这一修复时，请重新刷写对应的工作台主固件。上一版工作台的 NOR 资源和插件可继续使用。正常开机后连接检查即可。

需要用原生 Android App 或通过网页同步屏幕、操作按键时，在安装向导选择「工作台标准版」或「工作台数字直输版」。手台刷好后正常开机，点「连接手台」自动核对图标、运行库、APRS 中文和蓝牙控制资源。普通 8.01.53 与工作台版共用插件槽，可以从安装页刷回。 [安装工作台版固件](https://k10.mm.md/?edition=workbench#firmware) · [配套软件下载](https://k10.mm.md/#software) · [网页工作台](https://guanzi008.github.io/k10pro-workbench-web/) · [手台仿真](https://guanzi008.github.io/k10pro-nor-companion/)

本版工作台固件同步顶栏、电池和两侧频率。已安装工作台版固件和对应资源时，更新配套软件无需重新刷机。网页读取固件返回的资源指纹，选择对应的控制资源，保留已装插件和写频数据。显示资源就绪后，点「断开并打开网页工作台」。安装页会先释放 USB 串口，进入工作台后再选 USB 或蓝牙。

安装向导下方的「配套软件」可直接下载 Android APK 和未签名的 iOS IPA。网页工作台支持电脑和手机浏览器，蓝牙及 USB 需要浏览器开放对应设备接口。

## 双向切换

从 8.01.49 升级到 8.01.53 或回退时，在「固件版本」选目标版本，再点「安装固件」。网页会释放普通串口。按弹窗提示进入升级模式，刷完后正常开机，再点「连接手台」。

## 固件安装

适用于配有 4 MiB NOR 的中文版 UV-K10 Pro。写入时保持供电和 USB 连接。[打开安装向导](https://k10.mm.md/#firmware) · [操作视频 MP4](https://k10.mm.md/guide/k10pro-install.mp4)

1. 先备份手台。选好版本，点「安装固件」。关机，按住侧面 PTT 开机，进入升级模式后松开，把数据线插到机身 USB-C，再按页面提示写入。
2. 正常开机回到主屏，点「连接手台」并选择串口。图标和运行库会自动检查，完整资源直接跳过，缺失的资源自动补装。
3. 在目录里安装或更新应用。等页面提示成功，再拔下数据线。手台主屏长按 8 打开应用列表。

要使用本地文件或恢复原厂时，从「固件版本」选「本地 .bin 文件（含恢复原厂）」，然后点「安装固件」选择对应文件。

操作视频带普通话旁白和中文字幕。网页操作通过本地模拟串口演示，手台屏幕由发布固件生成。按键和接口位置参考泉盛产品资料。[泉盛说明书](https://qsfj.com/support/downloads/11145) · [旁白语音模型](https://huggingface.co/rhasspy/piper-voices/tree/main/zh/zh_CN/huayan/medium)

## 发布与测试

历史版固定在 legacy49.json、docs/catalog.mjs、docs/examples 和 docs/lcd。新版由 sync.py 写到 docs/8.01.53。协议 4 对应 ABI 1，协议 6–15 对应 ABI 2。各版匹配自己的 NOR 运行库与应用目录，协议 7 起提供蓝牙上报。不同版本在线刷写和本地恢复使用各自的版本、长度及 SHA-256。

正常连接时，协议 14 及以前的固件通过最后一块核对整个资源区。工作台版先比较固件返回的资源指纹，再逐页检查。8.01.53 可自动迁移已知旧资源。发现其他数据时，弹窗会列出资源名称和地址。点「强制写入」只擦除并重写所列的 4 KiB 扇区，原有第三方数据会丢失。点「保留数据」或按 Esc 即可取消。图标和运行库、APRS 中文资源以及工作台运行库按各自的地址检查，不会擦除信道、校准或插件槽。

运行固件仓库的 `verify.sh` 和 `verify-companion.sh` 后，在本仓库运行 `python3 release.py /path/to/K10PRO中文_v8.01.53_publish.bin` 生成发布清单、固件包和 NOR 资源。原厂包、整机备份和校准数据留在本地。

运行本地站点后执行 `node test-flash.cjs 新版原厂包 http://127.0.0.1:18194/ 旧版原厂包`，覆盖两版在线固件、本地恢复、断线、拒绝写入及自动检查资源。

[查看屏幕对比](https://guanzi008.github.io/k10pro-nor-web/#lcd)。每个插件的“预览与用法”包含来自 128×64 模拟 LCD 的最近一次刷新。屏幕截图使用合成测试数据，未连接真实设备。同步前在固件目录运行 verify.sh，sync.py 会复制 build/after 中的图像。历史版本对照保留于 docs/lcd/old-*.png。

## 新增接收与发送应用

[RAILRX 铁路报文接收](https://k10.mm.md/#railrx) 可安装到 8.01.49 或 8.01.53 的一个应用槽。进入后监听 LBJ，按 3 切换到 TDCS。使用期间暂停主信道接收、双守听和侧键监听，按 1 开关插件扬声器。按 6 或 9 查看 TDCS 的车次、编组、站点和信号页，按 4 或方向键翻历史。MENU 暂停或继续，EXIT 返回主屏。接收路径已通过本地录波和合成帧回放。安装包和屏幕用 `python3 sync_ais.py railrx` 同步。

[LBJ RX](https://guanzi008.github.io/k10pro-nor-web/#lbj-rx) 支持中文连续监听。8.01.49 和 8.01.53 的新版都把弱信号滤波设为 7 kHz，并接收备用报文地址 1233999、1234001。按 MENU 开始或暂停，EXIT 返回原信道。30 秒无更新只标记旧报。使用插件仓库的 `build.py`、`build_ais49.py` 构建两个安装包，在固件仓库用 `test_lbj.py` 回放后，运行 `python3 sync_ais.py lbj-rx` 同步预览和目录。新版实际收包率待实机对照，不能用于安全预警。

[传呼发送](https://guanzi008.github.io/k10pro-nor-web/#pocsagtx) 与 [传呼接收](https://guanzi008.github.io/k10pro-nor-web/#pocsagrx) 是两个独立插件。手台使用 1200 波特。中文为 SO/SI 切换的去高位 GB2312，需对端支持。

在“传呼发送 → 预览与用法”内可离线导出 512、1200、2400 波特的单声道基带 WAV。文件仅供解码测试，网页不会控制无线发射。执行 node test-pager.mjs 可与同级插件仓库的独立 Python 参考编码器对照码字和波形。

传呼发送与接收的“预览与用法”可切换查看地址、正文、确认及结果画面。[BP 屏幕总览](https://guanzi008.github.io/k10pro-nor-web/lcd/bp.png) 由仿真 LCD 抓取，号码和频率为模拟数据。

[BP 授权页信号遮挡修复对比](https://guanzi008.github.io/k10pro-nor-web/lcd/rssi-compare.png) 使用同一组模拟信号和 LCD 局部刷新记录。左侧为旧版，右侧为修复版。从 8.01.49 升到 8.01.53 后，连接手台即可自动检查资源，再安装新版插件。

## APRS 中文短信

8.01.53 标准版和数字直输版支持在原厂 APRS 收件页显示 UTF‑8、GB2312 和中英混排，原有收件箱记录也可直接查看。刷完固件后开机回到主屏，点「连接手台」，等待运行库和 APRS 中文资源检查完成。

## 奥维地图

[更新 Ovital 插件](https://guanzi008.github.io/k10pro-nor-web/#ovital)。连接后使用当前目录的配套版本。正常开机长按 8，进入 Ovital，蓝牙连接后自动运行。断线时保留模式与计数，重连自动恢复。按 1 切换 KISS 和 GPS，按 2 只收测试，按 1 返回 KISS。MENU 暂停或继续，暂停仅本次连接有效。EXIT 退出。

- 8.01.49 和 8.01.53 的奥维地图插件均支持每批最多 244 字节。8.01.53 安装协议 13 配合新版奥维插件可转发最长 253 字节的 AX.25 位置帧。已安装匹配固件的手台可在原槽更新插件。
- 接收远端台站时，手台信道需开启 APRS 接收。奥维选择 BLE、APRS 终端、通用 APRS 设备、KISS，服务 FF12，读 FFF1、写 FFF2、通知 FFF3。保存前核对子类型。选择“好友”中的具体呼号，再点“定位好友”。
- 查看本机位置时，打开手台 GPS，选择 GPS / NMEA，手机选择标准 GPS 定位设备。重连会自动恢复位置共享，仅连接可信设备。
- RX 是手台收包数，OUT 是送往蓝牙模块的完整帧数。仅有 BLE OK 不能证明手机已订阅。奥维 10.7.5.37197 曾在手机端重新启用 FFF3 通知后才开始收包。插件自动启动无法代替手机订阅。


## 蓝牙上报

[安装蓝牙上报](https://guanzi008.github.io/k10pro-nor-web/#ble-report)。这是新增的通用数据源插件，与原有“奥维地图”插件分开安装和运行，可在任意槽位保存设置。长按 8 进入，按 1 选原厂 APRS、按 2 选 APRS KISS、按 3 选 GPS 直通，MENU 保存，EXIT 返回主屏。退出页面后由主固件在后台运行，蓝牙断开停止，重连自动恢复。

- 8.01.53 主固件版由 NOR 运行库执行 KISS。刷写对应按键版本，正常开机后连接手台完成资源检查，即可沿用「蓝牙上报」槽位中保存的模式。
- 原厂 APRS 完全交还原厂 0x02E1 蓝牙上报，也是新安装和删除插件后的默认模式。
- APRS KISS 输出通过 FCS 校验的 AX.25 UI 位置帧。安装协议 13 支持最长 253 字节的 AX.25 报文。转义并加帧界后，每批最多 244 字节。长按 8 时先发完当前帧，再打开应用列表。按 `0` 可核对取帧、交串口和过滤计数。
- GPS 直通只输出校验通过的 GGA、RMC，跨 DMA 环形区边界也能恢复整句，会向已连接设备共享本机位置。
- 设置随当前槽保存，同槽覆盖更新保留设置。删除插件后立即恢复原厂 APRS。原有奥维地图插件仍保留原来的按键和前台运行方式。

## GNSS 测试

[安装 GNSS 测试](https://k10.mm.md/#gnsstest) 可与 GPS 信息共存，适配中文 8.01.49 和 8.01.53。长按 8 选择 GNSS Test，再按 MENU 开始。测试期间用手台按键操作，后台上报会暂停。EXIT 退出并恢复原厂定位串口。

- MENU 或上下键翻页。总览显示六个星座的有信号卫星数、最强载噪比和峰值，按 * 查看 30 秒开阔测试。0 清零重测。
- 信号条页按 # 换星座。NMEA 终端按 # 筛选，* 暂停或继续显示。
- 芯片页按 8 查询。读到当前模式后可按 1–7 或 9 选择测试星座，MENU 确认，* 取消。0 冷启动定位模块会清除星历缓存。模块型号决定可用星座。
- [按键和测试细节](https://github.com/guanzi008/k10pro-nor-plugins/blob/main/PORTS.md#gnss-测试)。运行 `python3 sync_ais.py gnsstest` 同步两种安装包和回放截图。

## GPS 信息

[安装 GPS 信息](https://guanzi008.github.io/k10pro-nor-web/#gpsinfo)。手台开启 GPS 后长按 8，选择 GPS Info，按 MENU 或上下键切换坐标与卫星信息页面。日期、时间按 UTC+8 显示，不改手台时钟。无需蓝牙。奥维地图和蓝牙上报都会在标题栏显示原厂 GPS 图标，未开启时隐藏，感叹号表示模块未响应，空心表示搜星，实心表示已定位。

## Android 奥维蓝牙助手

[下载与使用说明](https://guanzi008.github.io/k10pro-nor-web/#ovital-android) · [Android 源码和构建方法](android/ovital/README.md)。奥维已连接但调试页为空时，在手机上运行助手重新启用 FFF3 通知。助手与手台插件分开安装。

## 覆盖安装与清空

连接 8.01.53 OVK2 后，“已安装”会列出当前应用和 8.01.49 留下的应用。同名应用只显示一次。点卡片的“覆盖安装”直接安装当前固件的对应版本。优先使用同号空槽，有冲突时另选可用槽。回退后原版应用仍保留。

**存储维护仅供确认需要清除上半区时使用。** 请先备份。连接 8.01.53 OVK2，展开“存储维护”，按提示确认清空。范围固定为 0x200000 至 0x3FFFFF，包括本项目两版插件、图标、运行库和该区域内的所有第三方数据。停止只会中止后续操作，已完成的擦除会保留。下次连接时网页会补装资源。

## ACARS 航空报文

在接收分类选择 [ACARS 航空报文](https://k10.mm.md/#acarsrx)。长按 8 选择 ACARS RX，按 MENU 打开，确认频率后再按 MENU 开始。自动沿用 118.000–136.975 MHz 的主信道频率，其他情况默认 131.450 MHz。按 2／3 调低或调高 25 kHz，按 5 回默认频率。切换频率会清空历史。

- MENU 暂停或继续，1 开关报文监听，4 切换最近两条记录，上下键翻页，6 在中文摘要、正文和原始块之间切换，0 清空，EXIT 恢复主屏。
- 仅用于 VHF AM-MSK 接收。可查看机号、航班号、标签、方向及正文。FIX 表示已纠错且校验通过。没有接收到合法报文时显示采样幅度和同步计数。截图取自模拟测试报文。
- 手台单槽内置 32 个标签、33 个正文关键词和 18 个机场简称。标准起降时刻和四位 Z 时间按北京时间显示。+1 表示相对 UTC 日期为次日。其他格式可核对原文。
- 「预览与用法」里的报文译读与查码在浏览器本地运行。可输入机场三字码、四字码、报文标签、缩写或连续的 RAW 文本。收录 270 个机场和 47 个常用标签，未实现通用私有载荷或二进制空管解码。机场代码参考 [OurAirports 的公有领域数据](https://ourairports.com/data/)。单位和字段参考 [民航局参数表](https://www.caac.gov.cn/XXGK/XXGK/GFXWJ/202107/P020210709619677228125.pdf#page=15) 和 [METAR 说明](https://www.weather.gov/asos/METAR.html)。
- 运行 `node test-acars-text.mjs` 核对机场、时间、天气、位置和未知格式。用 `node test-acars.cjs` 对本地站点检查预览、手机布局和版本下载。
- 两个固件版本各有专用安装包。运行插件仓库的构建和 ARM 回放后，在此仓库用 `python3 sync_ais.py acarsrx` 更新目录、校验和屏幕预览。

## AIS 船舶接收

[查看按键和屏幕](https://guanzi008.github.io/k10pro-nor-web/?v=ais1#aisrx)。从“接收”分类安装与当前固件匹配的 AIS RX。仅支持单信道位置报告，不能用于导航或避碰。

发布时在插件仓库运行 `python3 build.py` 和 `python3 build_ais49.py`，然后在网页仓库运行 `python3 sync_ais.py` 导出两个版本。固件仓库的 `test_ais.py` 将仿真截图保存到 build/main 和 build/main49，测试后再执行一次同步即可更新预览。

### LBJ 资料查询

在 [LBJ 预览](https://guanzi008.github.io/k10pro-nor-web/?v=lbjext1#lbj-rx) 手动输入机车型号原码与编号，或完整客运车次与日期。网页在本地匹配，不读取手台历史，不上传查询内容。机务段为历史资料，存在调拨和重复编号。型号、配属数据来自 [LBJ Console](https://github.com/undef-i/LBJ_Console/tree/2686d50ef33a1ffc35a465666d65a7f4c025bf22/app/src/main/assets)，对应 CSV 和 GPL-3.0 许可保存在 docs/licenses/lbj。用 `python3 sync_ais.py lbj-rx` 更新两版包、预览和历史配属索引。

车次索引来自 [Jeremy Gao 的中国铁路 GTFS 数据，2026-12-18 版](https://github.com/wensimehrp/chinese-railway-gtfs/releases/tag/gtfs-20261218-083251)，按 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) 授权。用 `python3 lbj_routes.py output_gtfs.zip` 提取服务日期与首末站，省略站点坐标和中间停站。换版时同步修改 lbj.mjs 的来源、日期和缓存参数。数据快照不反映实时调整，未收录的车次请以铁路部门为准。测试使用 `node test-lbj.cjs 站点根地址`。

## 工作台在线资源包

Android 0.7.2 和网页工作台 1.0.5 起，在打开安装器时读取 [发布清单](https://k10.mm.md/distribution.json)。清单提供修订号、长度和 SHA-256，指向包含固件、NOR 资源、插件目录、应用和预览的单个 JSON 文件。客户端只读取数据，界面和设备通信代码随客户端发布。

运行 `release.py`、`sync.py` 或 `sync_ais.py` 后会自动生成清单。手工更新资源时，在提交前运行 `python3 distribution.py`，将 `docs/distribution.json` 和 `docs/distribution/` 一同提交。内容不变时修订号不变。新增固件型号、安装协议、资源布局或插件 ABI 时需更新安装器。
