package io.github.guanzi008.k10ovital;

/** Exactly one GATT operation in flight. All events run on the main thread. */
final class Session {
    enum Phase { CONNECT, DISCOVER, MTU, READ, WRITE, VERIFY, READY, STOPPED }
    interface Port {
        boolean discover();
        boolean requestMtu();
        boolean subscribeAndRead();
        boolean enable();
        boolean verify();
        void status(String text);
        void fail(String text);
    }
    final Port port;
    Phase phase = Phase.CONNECT;
    int bytes, packets, mtu;
    Session(Port port) { this.port = port; }

    void fail(String reason) {
        if (phase == Phase.STOPPED) return;
        phase = Phase.STOPPED;
        port.fail(reason);
    }
    void connected() {
        if (phase != Phase.CONNECT) return;
        phase = Phase.DISCOVER;
        port.status("正在查找 FF12 服务…");
        if (!port.discover()) fail("无法读取服务，请检查手台连接");
    }
    void discovered(int result) {
        if (phase != Phase.DISCOVER) return;
        if (result != 0) { fail("服务发现失败，请重试"); return; }
        phase = Phase.MTU;
        port.status("正在协商蓝牙数据长度…");
        if (!port.requestMtu()) mtuReady(0);
    }
    void mtuReady(int size) {
        if (phase != Phase.MTU) return;
        mtu = size;
        phase = Phase.READ;
        port.status("正在读取 FFF3 通知状态…");
        if (!port.subscribeAndRead())
            fail("无法订阅 FF12 / FFF3，请核对手台和蓝牙地址");
    }
    void read(int result, byte[] value) {
        if (phase != Phase.READ && phase != Phase.VERIFY) return;
        if (result != 0 || value == null || value.length != 2 || value[1] != 0
                || (value[0] != 0 && value[0] != 1)) {
            fail("无法确认通知开关，请重新连接手台");
        } else if (phase == Phase.READ) {
            // Even a stale 01 00 needs a fresh write on K10 Pro.
            phase = Phase.WRITE;
            port.status("正在重新开启蓝牙通知…");
            if (!port.enable()) fail("写入未开始，请稍后重试");
        } else if (value[0] != 1) {
            fail("手台未开启通知，请重试");
        } else {
            phase = Phase.READY;
            report();
        }
    }
    void written(int result) {
        if (phase != Phase.WRITE) return;
        phase = Phase.VERIFY;
        port.status("正在回读确认…");
        if (result != 0 || !port.verify()) fail("无法确认写入，请重试");
    }
    void received(int size) {
        if (size <= 0 || phase == Phase.STOPPED) return;
        bytes += size;
        packets++;
        if (phase == Phase.READY) report();
    }
    void report() {
        port.status(bytes == 0 ? "已开启通知，等待手台数据"
                : "已收到 " + packets + " 个分段，共 " + bytes + " 字节");
    }
}
