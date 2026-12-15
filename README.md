# K10 Pro NOR 插件中心

[打开插件中心](https://guanzi008.github.io/k10pro-nor-web/)

仅适配中文 8.01.49 NOR 扩展固件的 8 KiB 插件槽。当前为实验版本。普通原厂系统无法安装插件。只安装来源可信的原生代码。

用支持 Web Serial 的桌面 Chrome 或 Edge 访问。正常开机回主屏，连接 USB-C 数据线并选择串口。选中应用，核对槽位，确认安装，等回读成功再断开。长按 8 打开列表，MENU 运行，EXIT 直接退出。网页不提供固件刷写，也不上传设备数据。

目录由 catalog.txt 维护。开发工作区内运行 python3 sync.py 从同级 plugins 目录导出已构建的包、SHA-256 和客户端。GitHub Pages 从 main 的 docs 目录发布。引用 Olafi、F4HWN 及社区项目的许可和说明见 docs/licenses。接收应用仅经过模拟测试。
