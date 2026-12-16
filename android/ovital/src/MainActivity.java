package io.github.guanzi008.k10ovital;

import android.Manifest;
import android.app.Activity;
import android.bluetooth.*;
import android.content.pm.PackageManager;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.os.*;
import android.view.*;
import android.widget.*;
import java.util.*;

public final class MainActivity extends Activity {
    private static final UUID SERVICE = uuid("ff12"), RX = uuid("fff3"), CCCD = uuid("2902");
    private static UUID uuid(String shortId) {
        return UUID.fromString("0000" + shortId + "-0000-1000-8000-00805f9b34fb");
    }
    private static final int INK = 0xff143c37, GREEN = 0xff006b55, MUTED = 0xff506962;
    private final Handler main = new Handler(Looper.getMainLooper());
    private BluetoothManager manager;
    private LinearLayout devices;
    private EditText address;
    private TextView status, note;
    private Button refresh, action;
    private Link link;
    private int dp(int v) { return Math.round(v * getResources().getDisplayMetrics().density); }
    private GradientDrawable surface(int color, int radius) {
        GradientDrawable d = new GradientDrawable();
        d.setColor(color);
        d.setCornerRadius(dp(radius));
        return d;
    }
    private <T extends View> T add(LinearLayout box, T view, int gap) {
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(-1,-2);
        lp.topMargin = dp(gap);
        box.addView(view,lp);
        return view;
    }
    private LinearLayout box(LinearLayout root, int color) {
        LinearLayout b = add(root,new LinearLayout(this),14);
        b.setOrientation(LinearLayout.VERTICAL);
        b.setBackground(surface(color,18));
        b.setPadding(dp(18),dp(17),dp(18),dp(17));
        return b;
    }
    private TextView label(LinearLayout parent,String value,int size,int color,int gap) {
        TextView t = add(parent,new TextView(this),gap);
        t.setText(value);
        t.setTextSize(size);
        t.setTextColor(color);
        t.setLineSpacing(0,1.12f);
        if (size >= 17) t.setTypeface(Typeface.DEFAULT_BOLD);
        return t;
    }
    private Button button(LinearLayout parent,String value,boolean primary,View.OnClickListener click) {
        Button b = add(parent,new Button(this),10);
        b.setAllCaps(false);
        b.setText(value);
        b.setTextSize(15);
        b.setTextColor(primary ? 0xffffffff : GREEN);
        b.setMinHeight(dp(48));
        b.setPadding(dp(8),dp(9),dp(8),dp(9));
        b.setBackground(surface(primary ? GREEN : 0xffe2f3ed,12));
        b.setOnClickListener(click);
        return b;
    }

    @Override public void onCreate(Bundle bundle) {
        super.onCreate(bundle);
        manager = getSystemService(BluetoothManager.class);
        ScrollView scroll = new ScrollView(this);
        scroll.setOnApplyWindowInsetsListener((v,w)->{
            if (Build.VERSION.SDK_INT >= 30) {
                android.graphics.Insets i = w.getInsets(WindowInsets.Type.systemBars()
                        | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                v.setPadding(i.left,i.top,i.right,i.bottom);
            }
            return w;
        });
        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setPadding(dp(16),dp(8),dp(16),dp(24));
        scroll.addView(root);
        LinearLayout top = box(root,INK);
        label(top,"UV-K10 PRO     /     BLE",13,0xff98edc9,0);
        label(top,"奥维蓝牙助手",24,0xffffffff,6);
        label(top,"先在奥维互动地图连接手台，再到这里重新开启数据通知。",14,0xffd1e9e0,6);
        LinearLayout card = box(root,0xffffffff);
        label(card,"选择手台",18,INK,0);
        refresh = button(card,"读取已连接的设备",false,v->load());
        devices = add(card,new LinearLayout(this),0);
        devices.setOrientation(LinearLayout.VERTICAL);
        label(card,"也可填写奥维外围设备页的蓝牙地址",13,MUTED,12);
        address = add(card,new EditText(this),4);
        address.setHint("XX:XX:XX:XX:XX:XX");
        address.setTextSize(17);
        address.setTextColor(INK);
        address.setSingleLine(true);
        address.setSaveEnabled(false);
        address.setImportantForAutofill(View.IMPORTANT_FOR_AUTOFILL_NO);
        address.setTypeface(Typeface.MONOSPACE);
        address.setInputType(android.text.InputType.TYPE_CLASS_TEXT
                | android.text.InputType.TYPE_TEXT_FLAG_CAP_CHARACTERS
                | android.text.InputType.TYPE_TEXT_FLAG_NO_SUGGESTIONS);
        action = button(card,"开启蓝牙通知",true,v->startOrStop());
        status = label(card,"请选择奥维当前连接的手台",16,GREEN,14);
        status.setAccessibilityLiveRegion(View.ACCESSIBILITY_LIVE_REGION_POLITE);
        note = label(card,"只访问 FF12 服务的 FFF3 通知开关，不保存坐标。",13,MUTED,6);
        label(root,"使用提示",17,INK,22);
        label(root,"查看手台位置选 GPS / NMEA，奥维选标准 GPS 定位设备。接收台站选 APRS / KISS，奥维选通用 APRS 设备和 KISS。两种模式均选 FF12 服务。",14,MUTED,6);
        label(root,"返回奥维后，点“定位”看手台位置，或在“好友”中选择台站。蓝牙重连后如又收不到，请再次运行助手。",14,MUTED,8);
        setContentView(scroll);
        if (bundle!=null) address.setText(bundle.getString("selected",""));
        if (allowed()) load();
    }
    @Override protected void onSaveInstanceState(Bundle out) {
        super.onSaveInstanceState(out);
        out.putString("selected",address.getText().toString());
    }
    private boolean allowed() {
        return Build.VERSION.SDK_INT < 31 ||
            checkSelfPermission(Manifest.permission.BLUETOOTH_CONNECT)==PackageManager.PERMISSION_GRANTED;
    }
    private boolean requestFor(int code) {
        if (allowed()) return true;
        requestPermissions(new String[]{Manifest.permission.BLUETOOTH_CONNECT},code);
        return false;
    }
    @Override public void onRequestPermissionsResult(int code,String[] names,int[] results) {
        super.onRequestPermissionsResult(code,names,results);
        if(!allowed()) error("请在系统设置中允许“附近的设备”权限");
        else if (link==null) { if(code==2) startOrStop(); else load(); }
    }
    private boolean available() {
        if (manager==null || manager.getAdapter()==null || !manager.getAdapter().isEnabled()) {
            error("请开启手机蓝牙并在奥维连接手台");
            return false;
        }
        return true;
    }
    private void load() {
        if (!requestFor(1)) return;
        devices.removeAllViews();
        try {
            if (!available()) return;
            for (BluetoothDevice dev:manager.getConnectedDevices(BluetoothProfile.GATT)) {
                String name=dev.getName();
                String mac=dev.getAddress();
                button(devices,(name==null?"蓝牙设备":name)+"\n"+mac,false,v->{
                    address.setText(mac);
                    message("已选择手台，请核对地址后开启通知");
                });
            }
            message(devices.getChildCount()==0?"未找到已连接的设备，可手动输入地址":"点选与奥维地址相同的设备");
        } catch (SecurityException e) { error("无法读取设备，请检查蓝牙权限"); }
    }
    private void message(String text) { status.setTextColor(GREEN); status.setText(text); }
    private void error(String text) { status.setTextColor(0xffa33425); status.setText(text); }
    private void lock(boolean busy) {
        address.setEnabled(!busy);
        refresh.setEnabled(!busy);
        devices.setVisibility(busy?View.GONE:View.VISIBLE);
        action.setText(busy?"取消连接":"开启蓝牙通知");
    }
    private void startOrStop() {
        if (link!=null) {
            boolean done=link.session.phase==Session.Phase.READY;
            closeLink();
            message(done?"通知已开启，监测已结束":"已取消");
            return;
        }
        String mac=address.getText().toString().trim().toUpperCase(Locale.ROOT).replace('-',':');
        if(!BluetoothAdapter.checkBluetoothAddress(mac)) {
            error("请先选择设备，或输入完整的蓝牙地址");
            return;
        }
        if (!requestFor(2)) return;
        try {
            if (!available()) return;
            BluetoothDevice device=manager.getAdapter().getRemoteDevice(mac);
            lock(true);
            note.setText("只操作所选手台的通知开关。");
            message("正在连接手台…");
            link=new Link();
            link.gatt=device.connectGatt(this,false,link,BluetoothDevice.TRANSPORT_LE);
            if (link.gatt==null) link.session.fail("无法建立连接");
            else main.postDelayed(link.timeout,20000);
        } catch (RuntimeException ex) { closeLink(); error("连接失败，请检查蓝牙权限及设备地址"); }
    }
    private void closeLink() {
        Link old=link;
        link=null;
        if(old==null)return;
        main.removeCallbacks(old.timeout);
        main.removeCallbacks(old.mtuTimeout);
        old.session.phase=Session.Phase.STOPPED;
        // Release only this client. Do not disable notifications used by Ovital.
        try { if(old.gatt!=null)old.gatt.close(); } catch (SecurityException ignored) {}
        lock(false);
    }
    @Override protected void onDestroy() { closeLink(); super.onDestroy(); }

    private final class Link extends BluetoothGattCallback implements Session.Port {
        final Session session=new Session(this);
        BluetoothGatt gatt;
        BluetoothGattDescriptor cccd;
        final Runnable timeout=()->{
            if(link!=this)return;
            if(session.phase==Session.Phase.READY) {
                closeLink();
                message("通知已开启，监测结束，共收到 "+session.bytes+" 字节");
            } else session.fail("操作超时，请保持奥维已连接并重试");
        };
        public void status(String s) {
            message(s);
            if(session.phase==Session.Phase.READY) {
                action.setText("结束监测");
                note.setText((session.mtu>0?"MTU "+session.mtu:"MTU 未确认")
                        +(session.mtu<=23?" · GPS 长报文可能不完整。":" · 可返回奥维。")
                        +"两分钟后结束监测。");
                if(!watching) {
                    watching=true;
                    main.removeCallbacks(timeout);
                    main.postDelayed(timeout,120000);
                }
            }
        }
        boolean watching;
        public void fail(String reason) {
            closeLink();
            error(reason);
            note.setText("请确认奥维仍连接同一台手台。");
        }
        public boolean discover() { return gatt.discoverServices(); }
        final Runnable mtuTimeout=()->post(gatt,()->session.mtuReady(0));
        public boolean requestMtu() {
            BluetoothGattService service=gatt.getService(SERVICE);
            if(service==null || service.getCharacteristic(RX)==null)return false;
            if(!gatt.requestMtu(253))return false;
            main.postDelayed(mtuTimeout,2000);
            return true;
        }
        @Override public void onMtuChanged(BluetoothGatt g,int mtu,int result) {
            post(g,()->{
                main.removeCallbacks(mtuTimeout);
                session.mtuReady(result==BluetoothGatt.GATT_SUCCESS?mtu:0);
            });
        }
        public boolean subscribeAndRead() {
            BluetoothGattService service=gatt.getService(SERVICE);
            BluetoothGattCharacteristic c=service==null?null:service.getCharacteristic(RX);
            if(c==null || (c.getProperties() & BluetoothGattCharacteristic.PROPERTY_NOTIFY)==0)return false;
            cccd=c.getDescriptor(CCCD);
            return cccd!=null && gatt.setCharacteristicNotification(c,true) && gatt.readDescriptor(cccd);
        }
        @SuppressWarnings("deprecation")
        public boolean enable() {
            byte[] value=BluetoothGattDescriptor.ENABLE_NOTIFICATION_VALUE;
            if(Build.VERSION.SDK_INT>=33)return gatt.writeDescriptor(cccd,value)==BluetoothStatusCodes.SUCCESS;
            return cccd.setValue(value) && gatt.writeDescriptor(cccd);
        }
        public boolean verify() { return gatt.readDescriptor(cccd); }
        void post(BluetoothGatt g, Runnable event) {
            main.post(()->{
                if(link!=this || g!=gatt)return;
                try { event.run(); } catch (RuntimeException e) { session.fail("蓝牙操作失败，请检查权限后重试"); }
            });
        }
        @Override public void onConnectionStateChange(BluetoothGatt g,int result,int state) {
            post(g,()->{
                if(result!=0 || state==BluetoothProfile.STATE_DISCONNECTED) session.fail("连接已断开，请在奥维重连手台");
                else if(state==BluetoothProfile.STATE_CONNECTED)session.connected();
            });
        }
        @Override public void onServicesDiscovered(BluetoothGatt g,int result) {
            post(g,()->session.discovered(result));
        }
        @Override public void onDescriptorRead(BluetoothGatt g,BluetoothGattDescriptor d,int result,byte[] value) {
            post(g,()->{if(d==cccd)session.read(result,value);});
        }
        @Override @SuppressWarnings("deprecation")
        public void onDescriptorRead(BluetoothGatt g,BluetoothGattDescriptor d,int result) {
            byte[] v=d.getValue();
            onDescriptorRead(g,d,result,v==null?null:v.clone());
        }
        @Override public void onDescriptorWrite(BluetoothGatt g,BluetoothGattDescriptor d,int result) {
            post(g,()->{if(d==cccd)session.written(result);});
        }
        @Override public void onCharacteristicChanged(BluetoothGatt g,BluetoothGattCharacteristic c,byte[] value) {
            int size=value==null?0:value.length;
            if(RX.equals(c.getUuid()))post(g,()->session.received(size));
        }
        @Override @SuppressWarnings("deprecation")
        public void onCharacteristicChanged(BluetoothGatt g,BluetoothGattCharacteristic c) {
            onCharacteristicChanged(g,c,c.getValue());
        }
    }
}
