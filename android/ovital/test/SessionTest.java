package io.github.guanzi008.k10ovital;

public class SessionTest implements Session.Port {
    final Session s=new Session(this);
    String trace="";
    boolean failed, busy;
    public void fail(String reason){ failed=true; }
    public void status(String text){}
    public boolean discover(){ trace+="D"; return true; }
    public boolean subscribeAndRead(){ trace+="R"; return true; }
    public boolean enable(){ trace+="W"; return !busy; }
    public boolean verify(){ trace+="V"; return true; }
    SessionTest(){ s.connected(); s.discovered(0); assert trace.equals("DR"); }

    public static void main(String[] args) {
        byte[] on={1,0},off={0,0};
        for(byte[] initial:new byte[][]{on,off}) {
            SessionTest t=new SessionTest();
            t.s.read(0,initial);
            assert t.trace.equals("DRW");
            t.s.read(0,initial);
            t.s.written(0);
            assert t.trace.equals("DRWV");
            t.s.read(0,on);
            assert t.s.phase==Session.Phase.READY && t.s.bytes==0;
            for(int n:new int[]{20,20,20,18})t.s.received(n);
            assert t.s.bytes==78 && t.s.packets==4 && !t.failed;
        }
        SessionTest t=new SessionTest();
        t.s.read(0,on); t.s.written(0); t.s.read(0,off);
        assert t.failed;
        t=new SessionTest();t.s.read(0,off);t.s.written(133);
        assert t.failed && t.trace.equals("DRW");
        t=new SessionTest();t.s.read(0,new byte[]{2,0});
        assert t.failed && t.trace.equals("DR");
        t=new SessionTest();t.busy=true;t.s.read(0,on);
        assert t.failed;
        System.out.println("BLE session tests passed");
    }
}
