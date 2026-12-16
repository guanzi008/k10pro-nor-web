# K10 奥维助手

Android 8.0+，包名 `io.github.guanzi008.k10ovital`。在奥维互动地图已经连接、手台 OUT 在增加但客户端调试页为空时使用。允许附近设备权限后选择奥维连接的手台，或手填其蓝牙地址。点“开启蓝牙通知”，确认成功后返回奥维。连接中断后若问题重现，需再执行一次。

只列出系统当前连接的 GATT 设备，不扫描，不联网。发现 FF12 服务后先请求 MTU 253。两秒未收到回调或协商失败，仍继续通知订阅。实际 MTU 由系统和外设协商，界面显示回调结果，未知时不推测。随后注册 FFF3、读取 2902 描述符、写入 01 00 并回读。即使初始值是 01 00 也重写一次。未确认回读前不显示成功。只统计通知长度和分段数，不记录位置或内容，不写入 FFF2。连接操作限时 20 秒，监测两分钟后释放本应用的 GATT 客户端。无需常驻服务。

### GPS 和 APRS

手台 GPS / NMEA 对应奥维的标准 GPS 定位设备，查看本机位置请点“定位”。APRS / KISS 对应通用 APRS 设备，查看远端台站请点“定位好友”。仅连接其中一个配置。两种模式均使用 FF12 / FFF3。MTU 23 时单次通知最多装 20 字节，若模块不拆分长语句，手机可能只能收到尾段。助手不改写 GPS 数据。

## 构建与测试

使用 JDK 17、Android SDK Platform 36 和 Build Tools 36.0.0。签名文件和密码文件保存在仓库外，使用相同签名可升级原安装。

```sh
cd android/ovital
javac --release 11 -d build/tests src/Session.java test/SessionTest.java
java -ea -cp build/tests io.github.guanzi008.k10ovital.SessionTest
K10_STORE=/path/to/release.p12 K10_PASSWORD_FILE=/path/to/password ./build.sh
```

发布时将签名包复制到 docs/downloads，更新 docs/app.mjs 内版本、文件大小与 SHA-256，并更新 index.html 中脚本版本。安装站入口为 `#ovital-android`。网页测试使用 Playwright，运行 `node test-helper.cjs <站点根地址>`。
