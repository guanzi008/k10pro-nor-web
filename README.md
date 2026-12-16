# K10 Pro NOR 插件中心

[打开插件中心](https://guanzi008.github.io/k10pro-nor-web/)

仅适配中文 8.01.49 NOR 扩展固件的 8 KiB 插件槽。当前为实验版本。普通原厂系统无法安装插件。只安装来源可信的原生代码。

用支持 Web Serial 的桌面 Chrome 或 Edge 访问。首页向导依次显示安装固件、连接手台、安装应用。已刷入 NOR 扩展固件的用户可以点“已刷过，去连接”，已经写入图标时选“已装图标，直接连接”。选中应用并确认槽位后，屏幕中央会显示下载、校验、已确认块数及回读结果。看到成功提示后再断开连接。长按 8 打开列表，MENU 运行，EXIT 直接退出。文件处理和串口操作均在浏览器内完成，不上传固件和设备数据。

目录由 catalog.txt 维护。开发工作区内运行 python3 sync.py 从同级 plugins 目录导出已构建的包、SHA-256 和客户端。GitHub Pages 从 main 的 docs 目录发布。引用 Olafi、F4HWN 及社区项目的许可和说明见 docs/licenses。接收应用仅经过模拟测试。

## 固件安装

[首页在线安装](https://guanzi008.github.io/k10pro-nor-web/#firmware)。仅用于已核对型号的中文 UV-K10 Pro，BL 8.01.10。此功能经过浏览器模拟串口回放，未在实机上验收。升级会擦除 APP，先备份并确保电源、USB 连接稳定。BL 版本号本身无法识别全部机型。

1. 首次安装点“在线刷写主固件”。关机后按住 PTT 开机进入升级模式，松开 PTT，连接机身 USB-C。浏览器自动下载并校验唯一的主固件包。确认目标后选择升级串口，等待全部程序块确认。
2. 正常开机并回到主屏，点击“连接并写入 NOR 图标”。选择正常开机的串口，网页自动下载 514 字节资源并校验 SHA-256。主程序通过普通 USB 接口将图标写入外置 NOR 0x300000，回读后显示结果。此步无需 PTT、长按 8 或再次刷机。重复操作会跳过已匹配的图标。
3. 手台保持连接，直接选装应用。主屏长按 8 打开应用列表。旧版主固件需要先升级才能使用网页图标接口。仅支持 JEDEC 68 40 16，目标扇区存在未知数据时停止写入。
4. 如果需要回退，展开“本地刷写与恢复原厂”，选择原厂中文 K10PRO_CHI_v8.01.49_publish.bin。该步骤不会恢复外置 NOR。升级中断时检查电源和连接，重新进入升级模式，从头写入。网页显示的是逐块回执，未执行设备整片读回。

## 发布与测试

在私有固件仓库完成构建和 BL 回放后，在本仓库使用 `python3 release.py /path/to/K10PRO_CHI_v8.01.49_publish.bin` 更新发布清单和在线安装包。提交 docs/release.mjs、docs/firmware 下的主固件包和 docs/resources 下的图标资源。原厂包、整机备份和校准数据不入库。

用 `python3 -m http.server 18194 --bind 127.0.0.1 --directory docs` 启动预览。安装 Playwright 和 Chromium 后执行 `node test-flash.cjs /path/to/K10PRO_CHI_v8.01.49_publish.bin`。第二个参数可指定 Pages 根地址。此测试使用同级 firmware/build 的参考镜像，通过模拟 Web Serial 验证帧、CRC、顺序、数据、错误版本、拒写和断线。

[查看屏幕对比](https://guanzi008.github.io/k10pro-nor-web/#lcd)。每个插件的“预览与用法”包含来自 128×64 模拟 LCD 的最近一次刷新。屏幕截图使用合成测试数据，未连接真实设备。同步前在固件目录运行 verify.sh，sync.py 会复制 build/after 中的图像。历史版本对照保留于 docs/lcd/old-*.png。

## 新增接收与发送应用

[LBJ RX](https://guanzi008.github.io/k10pro-nor-web/#lbj-rx) 提供录波码字回放的屏幕示例，未验证实际空中接收。不能用于安全预警。[传呼发送](https://guanzi008.github.io/k10pro-nor-web/#pocsagtx) 与 [传呼接收](https://guanzi008.github.io/k10pro-nor-web/#pocsagrx) 是两个独立插件。手台使用 1200 波特。中文为 SO/SI 切换的去高位 GB2312，需对端支持。

在“传呼发送 → 预览与用法”内可离线导出 512、1200、2400 波特的单声道基带 WAV。文件仅供解码测试，网页不会控制无线发射。执行 node test-pager.mjs 可与同级插件仓库的独立 Python 参考编码器对照码字和波形。

传呼发送与接收的“预览与用法”可切换查看地址、正文、确认及结果画面。[BP 屏幕总览](https://guanzi008.github.io/k10pro-nor-web/lcd/bp.png) 由仿真 LCD 抓取，号码和频率为模拟数据。

[BP 授权页信号遮挡修复对比](https://guanzi008.github.io/k10pro-nor-web/lcd/rssi-compare.png) 使用同一组模拟信号和 LCD 局部刷新记录。左侧为旧版，右侧为修复版。此前已经写过 NOR 图标的用户只需更新主固件。

## 奥维地图实验支持

[Ovital 插件](https://guanzi008.github.io/k10pro-nor-web/#ovital) 需要先更新 OVK1 主固件。正常开机安装插件，打开蓝牙，在奥维外围设备中选择 APRS 终端或标准 GPS。插件暂停时按 1 选 APRS/KISS 或 GPS/NMEA，MENU 开始或暂停，EXIT 返回。GPS 模式会向已连接设备输出本机定位，仅连接可信设备。仅经过串口级模拟验证，手机端 BLE 服务兼容性待确认。

若 APRS 收包时蓝牙断开，在 Ovital 暂停时按 2，再按 MENU，进入只收测试。用另一台设备发送位置包，观察 RX 计数和 BLE 状态。只收测试的 OUT 应保持 0。MENU 暂停后按 1 可返回 KISS。已使用 OVK1 的手台只需更新 Ovital 插件。

KISS 分段间隔调整为约 100 ms，降低连续分段在蓝牙串口桥中丢失的风险。若手机已显示接收计数但位置未解析，在数据包页查看原文，核对经纬度是否连续。已验证模拟缓冲受限时的四段报文，仍需在实机上复测。
