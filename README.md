# K10 Pro NOR 插件中心

[打开插件中心](https://guanzi008.github.io/k10pro-nor-web/) · [在线写频](https://guanzi008.github.io/k10pro-cps-web/)

适用于中文 UV-K10 Pro 的 8.01.53 OVK2 和 8.01.49 OVK1 扩展固件。连接后，网页会按手台上的固件匹配插件和 NOR 资源。两个版本各有 16 个插件槽，每槽 8 KiB。

请用桌面 Chrome 或 Edge 打开安装页。已刷过扩展固件可跳到连接步骤。安装插件时等页面提示成功再拔线。手台长按 8 打开应用列表，MENU 启动，EXIT 返回主屏。串口操作在浏览器内完成。

目录由 `catalog.txt` 维护。运行 `python3 sync.py` 可从同级插件仓库同步安装包、校验值和客户端。GitHub Pages 从 `main` 的 `docs` 目录发布。第三方项目的说明和许可见 `docs/licenses`。

## 8.01.53 数字直输版

[预选数字直输版](https://guanzi008.github.io/k10pro-nor-web/?layout=direct)。主屏在频率模式直接输入六位频率，在存储模式直接输入三位信道号。按 # 再按数字调用快捷键，长按 8 打开应用。与标准版共用 OVK2 协议和插件目录，正常连接显示 8.01.53。请在目标固件和刷写确认框中核对按键版本。同一发布版本的标准版与数字直输版共用 NOR 资源，跨版本升级后请写入配套运行库。

## 双向切换

在安装页或已连接页面选“目标固件”。从 8.01.49 选 8.01.53，或从 8.01.53 选 8.01.49，点击“切换到”对应版本。网页会释放普通串口，按弹窗指引进入升级模式后再选升级串口。无需先恢复原厂。刷写后正常开机，重新连接，按本版需要安装资源与插件。

## 固件安装

仅适用于中文 UV-K10 Pro。刷写会覆盖当前固件，请先备份。写入时保持供电和 USB 连接。 [在线刷机](https://guanzi008.github.io/k10pro-nor-web/#firmware)

1. 选好版本，点“在线刷写主固件”。关机后按住 PTT 开机，松开 PTT，再连接 USB-C。确认机型后选升级串口，等页面提示写入完成。
2. 正常开机回到主屏，点“连接并写入 NOR 图标和运行库”。升级后重新写入配套资源，原有插件槽会保留。
3. 保持手台连接，在目录里安装或更新插件。安装完在主屏长按 8 打开列表。
4. 恢复原厂时，展开“本地刷写与恢复原厂”，选择对应的中文原厂固件包。此操作保留外置 NOR 数据。

## 发布与测试

历史版固定在 legacy49.json、docs/catalog.mjs、docs/examples 和 docs/lcd。新版由 sync.py 写到 docs/8.01.53。协议 4 对应 ABI 1，协议 6–12 对应 ABI 2。各版匹配自己的 NOR 运行库与应用目录，协议 7 起提供蓝牙上报。不同版本在线刷写和本地恢复使用各自的版本、长度及 SHA-256。

首次升级到新 8.01.53 后，正常连接并选择写入 NOR 资源。固件会核对 `0x304000` 整扇区的旧版指纹，匹配已知资源时只替换这一个扇区。插件槽、信道设置和校准数据可直接保留。未知内容会停止写入。清空上半区仍通过独立的存储维护入口执行。

固件构建和刷写回放通过后，在本仓库运行 `python3 release.py /path/to/K10PRO中文_v8.01.53_publish.bin` 生成发布清单、固件包和 NOR 资源。原厂包、整机备份和校准数据留在本地。

运行本地站点后执行 `node test-flash.cjs 新版原厂包 http://127.0.0.1:18194/ 旧版原厂包`，覆盖两版在线固件、本地恢复、断线及拒绝写入。

[查看屏幕对比](https://guanzi008.github.io/k10pro-nor-web/#lcd)。每个插件的“预览与用法”包含来自 128×64 模拟 LCD 的最近一次刷新。屏幕截图使用合成测试数据，未连接真实设备。同步前在固件目录运行 verify.sh，sync.py 会复制 build/after 中的图像。历史版本对照保留于 docs/lcd/old-*.png。

## 新增接收与发送应用

[LBJ RX](https://guanzi008.github.io/k10pro-nor-web/#lbj-rx) 支持中文连续监听。按 MENU 开始或暂停，EXIT 返回原信道。30 秒无更新只标记旧报。使用插件仓库的 `build.py`、`build_ais49.py` 构建两个安装包，在固件仓库用 `test_lbj.py` 分别回放 main 和 main49 后，运行 `python3 sync_ais.py lbj-rx` 同步预览和目录。未验证实际空中接收。不能用于安全预警。[传呼发送](https://guanzi008.github.io/k10pro-nor-web/#pocsagtx) 与 [传呼接收](https://guanzi008.github.io/k10pro-nor-web/#pocsagrx) 是两个独立插件。手台使用 1200 波特。中文为 SO/SI 切换的去高位 GB2312，需对端支持。

在“传呼发送 → 预览与用法”内可离线导出 512、1200、2400 波特的单声道基带 WAV。文件仅供解码测试，网页不会控制无线发射。执行 node test-pager.mjs 可与同级插件仓库的独立 Python 参考编码器对照码字和波形。

传呼发送与接收的“预览与用法”可切换查看地址、正文、确认及结果画面。[BP 屏幕总览](https://guanzi008.github.io/k10pro-nor-web/lcd/bp.png) 由仿真 LCD 抓取，号码和频率为模拟数据。

[BP 授权页信号遮挡修复对比](https://guanzi008.github.io/k10pro-nor-web/lcd/rssi-compare.png) 使用同一组模拟信号和 LCD 局部刷新记录。左侧为旧版，右侧为修复版。从 8.01.49 升级到 8.01.53 时要重新安装新版系统资源和插件。

## 奥维地图

[更新 Ovital 插件](https://guanzi008.github.io/k10pro-nor-web/#ovital)。连接后使用当前目录的配套版本。正常开机长按 8，进入 Ovital，蓝牙连接后自动运行。断线时保留模式与计数，重连自动恢复。按 1 切换 KISS 和 GPS，按 2 只收测试，按 1 返回 KISS。MENU 暂停或继续，暂停仅本次连接有效。EXIT 退出。

- 8.01.49 和 8.01.53 的奥维地图插件均支持每批最多 244 字节。转义后的长帧继续分批，蓝牙模块负责通知分片。已安装匹配固件的手台可在原槽更新插件。
- 接收远端台站时，手台信道需开启 APRS 接收。奥维选择 BLE、APRS 终端、通用 APRS 设备、KISS，服务 FF12，读 FFF1、写 FFF2、通知 FFF3。保存前核对子类型。选择“好友”中的具体呼号，再点“定位好友”。
- 查看本机位置时，打开手台 GPS，选择 GPS / NMEA，手机选择标准 GPS 定位设备。重连会自动恢复位置共享，仅连接可信设备。
- RX 是手台收包数，OUT 是送往蓝牙模块的完整帧数。仅有 BLE OK 不能证明手机已订阅。奥维 10.7.5.37197 曾在手机端重新启用 FFF3 通知后才开始收包。插件自动启动无法代替手机订阅。


## 蓝牙上报

[安装蓝牙上报](https://guanzi008.github.io/k10pro-nor-web/#ble-report)。这是新增的通用数据源插件，与原有“奥维地图”插件分开安装和运行，可在任意槽位保存设置。长按 8 进入，按 1 选原厂 APRS、按 2 选 APRS KISS、按 3 选 GPS 直通，MENU 保存，EXIT 返回主屏。退出页面后由主固件在后台运行，蓝牙断开停止，重连自动恢复。

- 8.01.53 主固件版由 NOR 运行库执行 KISS。刷写对应按键版本，正常开机后写入配套 NOR 运行库，即可沿用「蓝牙上报」槽位中保存的模式。
- 原厂 APRS 完全交还原厂 0x02E1 蓝牙上报，也是新安装和删除插件后的默认模式。
- APRS KISS 输出原厂已解码的 AX.25 UI 位置帧。转义并加帧界后，244 字节以内一次交给蓝牙串口，更长的帧分批发送。长按 8 时先发完当前帧，再打开应用列表。按 `0` 可核对取帧、交串口和过滤计数。
- GPS 直通只输出校验通过的 GGA、RMC，跨 DMA 环形区边界也能恢复整句，会向已连接设备共享本机位置。
- 设置随当前槽保存，同槽覆盖更新保留设置。删除插件后立即恢复原厂 APRS。原有奥维地图插件仍保留原来的按键和前台运行方式。

## GPS 信息

[安装 GPS 信息](https://guanzi008.github.io/k10pro-nor-web/#gpsinfo)。手台开启 GPS 后长按 8，选择 GPS Info，按 MENU 或上下键切换坐标与卫星信息页面。日期、时间按 UTC+8 显示，不改手台时钟。无需蓝牙。奥维地图和蓝牙上报都会在标题栏显示原厂 GPS 图标，未开启时隐藏，感叹号表示模块未响应，空心表示搜星，实心表示已定位。

## Android 奥维蓝牙助手

[下载与使用说明](https://guanzi008.github.io/k10pro-nor-web/#ovital-android) · [Android 源码和构建方法](android/ovital/README.md)。奥维已连接但调试页为空时，在手机上运行助手重新启用 FFF3 通知。助手与手台插件分开安装。

## 覆盖安装与清空

连接 8.01.53 OVK2 后，“已安装”会列出当前应用和 8.01.49 留下的应用。同名应用只显示一次。点卡片的“覆盖安装”直接安装当前固件的对应版本。优先使用同号空槽，有冲突时另选可用槽。回退后原版应用仍保留。

**存储维护仅供确认需要清除上半区时使用。** 请先备份。连接 8.01.53 OVK2，展开“存储维护”，按提示确认清空。范围固定为 0x200000 至 0x3FFFFF，包括本项目两版插件、图标、运行库和该区域内的所有第三方数据。停止只会中止后续操作，不能撤销已经完成的擦除。完成后正常连接并重新写入资源、安装应用。无需先装资源才能执行清空。

## AIS 船舶接收

[查看按键和屏幕](https://guanzi008.github.io/k10pro-nor-web/?v=ais1#aisrx)。从“接收”分类安装与当前固件匹配的 AIS RX。仅支持单信道位置报告，不能用于导航或避碰。

发布时在插件仓库运行 `python3 build.py` 和 `python3 build_ais49.py`，然后在网页仓库运行 `python3 sync_ais.py` 导出两个版本。固件仓库的 `test_ais.py` 将仿真截图保存到 build/main 和 build/main49，测试后再执行一次同步即可更新预览。

### LBJ 资料查询

在 [LBJ 预览](https://guanzi008.github.io/k10pro-nor-web/?v=lbjext1#lbj-rx) 手动输入机车型号原码与编号，或完整客运车次与日期。网页在本地匹配，不读取手台历史，不上传查询内容。机务段为历史资料，存在调拨和重复编号。型号、配属数据来自 [LBJ Console](https://github.com/undef-i/LBJ_Console/tree/2686d50ef33a1ffc35a465666d65a7f4c025bf22/app/src/main/assets)，对应 CSV 和 GPL-3.0 许可保存在 docs/licenses/lbj。用 `python3 sync_ais.py lbj-rx` 更新两版包、预览和历史配属索引。

车次索引来自 [Jeremy Gao 的中国铁路 GTFS 数据，2026-12-18 版](https://github.com/wensimehrp/chinese-railway-gtfs/releases/tag/gtfs-20261218-083251)，按 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) 授权。用 `python3 lbj_routes.py output_gtfs.zip` 提取服务日期与首末站，省略站点坐标和中间停站。换版时同步修改 lbj.mjs 的来源、日期和缓存参数。数据快照不反映实时调整，未收录的车次请以铁路部门为准。测试使用 `node test-lbj.cjs 站点根地址`。
