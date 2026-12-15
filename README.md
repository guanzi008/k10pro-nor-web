# K10 Pro NOR 插件中心

[打开插件中心](https://guanzi008.github.io/k10pro-nor-web/)

仅适配中文 8.01.49 NOR 扩展固件的 8 KiB 插件槽。当前为实验版本。普通原厂系统无法安装插件。只安装来源可信的原生代码。

用支持 Web Serial 的桌面 Chrome 或 Edge 访问。正常开机回主屏，连接 USB-C 数据线并选择串口。选中应用，核对槽位，确认安装，等回读成功再断开。长按 8 打开列表，MENU 运行，EXIT 直接退出。文件处理和串口操作均在浏览器内完成，不上传固件和设备数据。

目录由 catalog.txt 维护。开发工作区内运行 python3 sync.py 从同级 plugins 目录导出已构建的包、SHA-256 和客户端。GitHub Pages 从 main 的 docs 目录发布。引用 Olafi、F4HWN 及社区项目的许可和说明见 docs/licenses。接收应用仅经过模拟测试。

## 固件安装

[打开固件安装页面](https://guanzi008.github.io/k10pro-nor-web/firmware.html)。仅用于已核对型号的中文 UV-K10 Pro，BL 8.01.10。此功能经过浏览器模拟串口回放，未在实机上验收。升级会擦除 APP，先备份并确保电源、USB 连接稳定。BL 版本号本身无法识别全部机型。

1. 选择原厂中文 `K10PRO_CHI_v8.01.49_publish.bin`。浏览器校验来源文件，按当前步骤在本机应用差分并校验目标 SHA-256。也可以分别选择本版 `01-install-CPS.bin` 和 `02-main-CPS.bin`。只支持本版清单匹配的文件。
2. 首次写入选择图标资源工具。关机后按住 PTT 开机进入升级模式，松开 PTT，连接机身 USB-C。确认目标并在浏览器选择升级串口。全部程序块获确认后等待设备启动，回到未锁键主屏长按 8，确认显示 ICONS OK。
3. 选择 NOR 主固件，重新按上述步骤进入升级模式并完成写入。已有相同图标资源的设备可直接更新这一步。
4. 如果需要回退，选择原厂中文发布包，切换到恢复原厂 APP。该步骤不会恢复外置 NOR。升级中断时检查电源和连接，重新进入升级模式，从头写入。网页显示的是逐块回执，未执行设备整片读回。

## 发布与测试

在私有固件仓库完成构建和 BL 回放后，在本仓库使用 `python3 release.py /path/to/K10PRO_CHI_v8.01.49_publish.bin` 更新目标镜像校验值和差分。只提交 docs/release.mjs，不提交任何原厂包、整机备份或校准数据。

用 `python3 -m http.server 18194 --bind 127.0.0.1 --directory docs` 启动预览。安装 Playwright 和 Chromium 后执行 `node test-flash.cjs /path/to/K10PRO_CHI_v8.01.49_publish.bin`。第二个参数可指定 Pages 根地址。此测试使用同级 firmware/build 的参考镜像，通过模拟 Web Serial 验证帧、CRC、顺序、数据、错误版本、拒写和断线。
