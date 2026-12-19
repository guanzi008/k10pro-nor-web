# K10 Pro NOR 插件中心

[打开插件中心](https://guanzi008.github.io/k10pro-nor-web/)

适配中文 8.01.53 OVK2 和历史版 8.01.49 OVK1。未连接时按目标固件预览插件。正常连接后，插件和资源按手台协议自动匹配，目标固件仍可自由选择。两版各有独立的 16 个 8 KiB 槽，可按旧清单重装匹配版本。当前为实验版本。普通原厂系统无法安装插件。只安装来源可信的原生代码。

用支持 Web Serial 的桌面 Chrome 或 Edge 访问。首页向导依次显示安装固件、连接手台、安装应用。已刷入 NOR 扩展固件的用户可以点“已刷过，去连接”，已经写入图标时选“已装资源，直接连接”。选中应用并确认槽位后，屏幕中央会显示下载、校验、已确认块数及回读结果。看到成功提示后再断开连接。长按 8 打开列表，MENU 运行，EXIT 直接退出。文件处理和串口操作均在浏览器内完成，不上传固件和设备数据。

目录由 catalog.txt 维护。开发工作区内运行 python3 sync.py 从同级 plugins 目录导出已构建的包、SHA-256 和客户端。GitHub Pages 从 main 的 docs 目录发布。引用 Olafi、F4HWN 及社区项目的许可和说明见 docs/licenses。接收应用仅经过模拟测试。

## 8.01.53 数字直输版

[预选数字直输版](https://guanzi008.github.io/k10pro-nor-web/?layout=direct)。主屏在频率模式直接输入六位频率，在存储模式直接输入三位信道号。按 # 再按数字调用快捷键，长按 8 打开应用。与标准版共用 OVK2 协议和插件目录，正常连接显示 8.01.53。请在目标固件和刷写确认框中核对按键版本。已安装本项目的 8.01.53 资源时可直接复用。

## 双向切换

在安装页或已连接页面选“目标固件”。从 8.01.49 选 8.01.53，或从 8.01.53 选 8.01.49，点击“切换到”对应版本。网页会释放普通串口，按弹窗指引进入升级模式后再选升级串口。无需先恢复原厂。刷写后正常开机，重新连接，按本版需要安装资源与插件。

## 固件安装

[首页在线安装](https://guanzi008.github.io/k10pro-nor-web/#firmware)。仅用于已核对型号的中文 UV-K10 Pro，BL 8.01.10。此功能经过浏览器模拟串口回放，未在实机上验收。升级会擦除 APP，先备份并确保电源、USB 连接稳定。BL 版本号本身无法识别全部机型。

1. 首次安装点“在线刷写主固件”。关机后按住 PTT 开机进入升级模式，松开 PTT，连接机身 USB-C。先选择固件版本，浏览器下载并校验对应主固件包。确认目标后选择升级串口，等待全部程序块确认。
2. 正常开机回主屏，再点“连接并写入 NOR 图标和运行库”。新版校验 2056 字节资源并写到 0x304000。历史版校验 514 字节图标并写到 0x300000。升级后首次需要安装对应资源与插件。回退到旧版可继续使用旧槽，不会覆盖新版插件。
3. 手台保持连接，直接选装应用。主屏长按 8 打开应用列表。旧版主固件需要先升级才能使用网页图标接口。仅支持 JEDEC 68 40 16，目标扇区存在未知数据时停止写入。
4. 如果需要回退，展开“本地刷写与恢复原厂”，选择相应版本的中文原厂发布包。该步骤不会恢复外置 NOR。升级中断时检查电源和连接，重新进入升级模式，从头写入。网页显示的是逐块回执，未执行设备整片读回。

## 发布与测试

历史版固定在 legacy49.json、docs/catalog.mjs、docs/examples 和 docs/lcd。新版由 sync.py 写到 docs/8.01.53。安装器依据设备协议 4 或 6 匹配插件 ABI 1 或 2。未识别的设备拒绝写入。不同版本在线刷写和本地恢复使用各自的版本、长度及 SHA-256。

在私有固件仓库完成构建和 BL 回放后，在本仓库使用 `python3 release.py /path/to/K10PRO中文_v8.01.53_publish.bin` 更新发布清单和在线安装包。提交 docs/release.mjs、docs/firmware 下的主固件包和 docs/resources 下的图标资源。原厂包、整机备份和校准数据不入库。

运行本地站点后执行 `node test-flash.cjs 新版原厂包 http://127.0.0.1:18194/ 旧版原厂包`，覆盖两版在线固件、本地恢复、断线及拒绝写入。

[查看屏幕对比](https://guanzi008.github.io/k10pro-nor-web/#lcd)。每个插件的“预览与用法”包含来自 128×64 模拟 LCD 的最近一次刷新。屏幕截图使用合成测试数据，未连接真实设备。同步前在固件目录运行 verify.sh，sync.py 会复制 build/after 中的图像。历史版本对照保留于 docs/lcd/old-*.png。

## 新增接收与发送应用

[LBJ RX](https://guanzi008.github.io/k10pro-nor-web/#lbj-rx) 支持中文连续监听。按 MENU 开始或暂停，EXIT 返回原信道。30 秒无更新只标记旧报。使用插件仓库的 `build.py`、`build_ais49.py` 构建两个安装包，在固件仓库用 `test_lbj.py` 分别回放 main 和 main49 后，运行 `python3 sync_ais.py lbj-rx` 同步预览和目录。未验证实际空中接收。不能用于安全预警。[传呼发送](https://guanzi008.github.io/k10pro-nor-web/#pocsagtx) 与 [传呼接收](https://guanzi008.github.io/k10pro-nor-web/#pocsagrx) 是两个独立插件。手台使用 1200 波特。中文为 SO/SI 切换的去高位 GB2312，需对端支持。

在“传呼发送 → 预览与用法”内可离线导出 512、1200、2400 波特的单声道基带 WAV。文件仅供解码测试，网页不会控制无线发射。执行 node test-pager.mjs 可与同级插件仓库的独立 Python 参考编码器对照码字和波形。

传呼发送与接收的“预览与用法”可切换查看地址、正文、确认及结果画面。[BP 屏幕总览](https://guanzi008.github.io/k10pro-nor-web/lcd/bp.png) 由仿真 LCD 抓取，号码和频率为模拟数据。

[BP 授权页信号遮挡修复对比](https://guanzi008.github.io/k10pro-nor-web/lcd/rssi-compare.png) 使用同一组模拟信号和 LCD 局部刷新记录。左侧为旧版，右侧为修复版。从 8.01.49 升级到 8.01.53 时要重新安装新版系统资源和插件。

## 奥维地图

[更新 Ovital 插件](https://guanzi008.github.io/k10pro-nor-web/#ovital)。连接后使用当前目录的配套版本。正常开机长按 8，进入 Ovital，蓝牙连接后自动运行。断线时保留模式与计数，重连自动恢复。按 1 切换 KISS 和 GPS，按 2 只收测试，按 1 返回 KISS。MENU 暂停或继续，暂停仅本次连接有效。EXIT 退出。

- 接收远端台站时，手台信道需开启 APRS 接收。奥维选择 BLE、APRS 终端、通用 APRS 设备、KISS，服务 FF12，读 FFF1、写 FFF2、通知 FFF3。保存前核对子类型。选择“好友”中的具体呼号，再点“定位好友”。
- 查看本机位置时，打开手台 GPS，选择 GPS / NMEA，手机选择标准 GPS 定位设备。重连会自动恢复位置共享，仅连接可信设备。
- RX 是手台收包数，OUT 是送往蓝牙模块的完整帧数。仅有 BLE OK 不能证明手机已订阅。奥维 10.7.5.37197 曾在手机端重新启用 FFF3 通知后才开始收包。插件自动启动无法代替手机订阅。


## 蓝牙上报

[安装蓝牙上报](https://guanzi008.github.io/k10pro-nor-web/#ble-report)。这是新增的通用数据源插件，与原有“奥维地图”插件分开安装和运行，可在任意槽位保存设置。长按 8 进入，按 1 选原厂 APRS、按 2 选 APRS KISS、按 3 选 GPS 直通，MENU 保存，EXIT 返回主屏。退出页面后由主固件在后台运行，蓝牙断开停止，重连自动恢复。

- 原厂 APRS 完全交还原厂 0x02E1 蓝牙上报，也是新安装和删除插件后的默认模式。
- APRS KISS 输出原厂已解码的 AX.25 UI 位置帧，适合同样支持通用 KISS 的终端和奥维。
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
