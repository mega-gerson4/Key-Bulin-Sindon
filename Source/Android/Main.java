package app.kbs;

import android.app.Activity;
import android.content.*;
import android.database.Cursor;
import android.net.Uri;
import android.net.ConnectivityManager;
import android.net.Network;
import android.content.res.Configuration;
import android.os.Bundle;
import android.provider.OpenableColumns;
import android.view.*;
import android.webkit.*;
import org.json.JSONObject;
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.Executors;
import java.util.concurrent.ExecutorService;

public final class Main extends Activity {
    private static final int OPEN=11, SAVE=12;
    private static final String PAGE="https://kbs.invalid/index.html";
    private WebView web;
    private String pending;
    private ConnectivityManager network;
    private final ConnectivityManager.NetworkCallback monitor=new ConnectivityManager.NetworkCallback(){
        @Override public void onAvailable(Network n){js("window.kbsNetwork && kbsNetwork()");}
        @Override public void onLost(Network n){js("window.kbsNetwork && kbsNetwork()");}
    };
    @Override public void onConfigurationChanged(Configuration c){
        super.onConfigurationChanged(c);
        js("window.kbsRefresh && kbsRefresh()");
    }
    private final ExecutorService io=Executors.newSingleThreadExecutor();

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        if(state!=null)pending=state.getString("pending");
        web=new WebView(this);
        setContentView(web);
        if(getPackageName().endsWith(".activate")){
            network=getSystemService(ConnectivityManager.class);
            try{network.registerDefaultNetworkCallback(monitor);}catch(RuntimeException ex){network=null;}
        }
        if(android.os.Build.VERSION.SDK_INT>=35){
            web.setOnApplyWindowInsetsListener((v,insets)->{
                android.graphics.Insets pad=insets.getInsets(WindowInsets.Type.systemBars()|WindowInsets.Type.displayCutout()|WindowInsets.Type.ime());
                v.setPadding(pad.left,pad.top,pad.right,pad.bottom);
                return WindowInsets.CONSUMED;
            });
        }
        WebSettings s=web.getSettings();
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setBlockNetworkLoads(true);
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        web.setWebViewClient(new WebViewClient(){
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r){return true;}
        });
        web.addJavascriptInterface(new Documents(),"KBS");
        try(InputStream in=getAssets().open("index.html")){
            web.loadDataWithBaseURL(PAGE,read(in,1048576),"text/html","UTF-8",null);
        }catch(IOException ex){finish();}
    }
    private static String read(InputStream in,int limit)throws IOException{
        if(in==null)throw new IOException();
        ByteArrayOutputStream b=new ByteArrayOutputStream();
        byte[] part=new byte[4096];int n;
        while((n=in.read(part))!=-1){
            if(b.size()+n>limit)throw new IOException();
            b.write(part,0,n);
        }
        return new String(b.toByteArray(),StandardCharsets.UTF_8);
    }
    private void js(String cmd){
        runOnUiThread(()->{if(!isDestroyed())web.evaluateJavascript(cmd,null);});
    }
    private void notice(String code){js("kbsNotice("+JSONObject.quote(code)+")");}
    private void choose(int code,String name){
        Intent i=new Intent(code==OPEN?Intent.ACTION_OPEN_DOCUMENT:Intent.ACTION_CREATE_DOCUMENT);
        i.addCategory(Intent.CATEGORY_OPENABLE);
        i.setType(code==OPEN?"*/*":"application/octet-stream");
        if(code==SAVE)i.putExtra(Intent.EXTRA_TITLE,name);
        try{startActivityForResult(i,code);}
        catch(ActivityNotFoundException e){notice(code==OPEN?"file":"write");}
    }
    public final class Documents {
        @JavascriptInterface public boolean dark(){
            return (getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK)==Configuration.UI_MODE_NIGHT_YES;
        }
        @JavascriptInterface public boolean connected(){
            return network!=null && network.getActiveNetwork()!=null;
        }
        @JavascriptInterface public void open(){runOnUiThread(()->choose(OPEN,null));}
        @JavascriptInterface public void save(String name,String data){
            if(!name.matches("(KBS-Activate|Demo0[1-4])\\.key")||data.length()>8192){notice("write");return;}
            runOnUiThread(()->{pending=data;choose(SAVE,name);});
        }
        @JavascriptInterface public void copy(String key){
            runOnUiThread(()->{
                try{
                    ClipboardManager cm=(ClipboardManager)getSystemService(CLIPBOARD_SERVICE);
                    cm.setPrimaryClip(ClipData.newPlainText("KBS",key));
                    notice("copied");
                }catch(RuntimeException ex){notice("copyFail");}
            });
        }
    }
    private String display(Uri u){
        try(Cursor c=getContentResolver().query(u,new String[]{OpenableColumns.DISPLAY_NAME},null,null,null)){
            if(c!=null&&c.moveToFirst())return c.getString(0);
        }
        return "";
    }
    @Override protected void onSaveInstanceState(Bundle out){
        super.onSaveInstanceState(out);out.putString("pending",pending);
    }
    @Override protected void onActivityResult(int code,int status,Intent data){
        super.onActivityResult(code,status,data);
        String body=pending;pending=null;
        if(status!=RESULT_OK||data==null||data.getData()==null)return;
        Uri u=data.getData();
        if(!"content".equals(u.getScheme())){notice(code==OPEN?"file":"write");return;}
        io.execute(()->{
            String name="";
            try{
                name=display(u);
                if(code==OPEN){
                    try(InputStream in=getContentResolver().openInputStream(u)){
                        String content=read(in,8192);
                        js("kbsImport("+JSONObject.quote(name)+","+JSONObject.quote(content)+")");
                    }
                }else if(code==SAVE){
                    if(body==null||!name.toLowerCase(java.util.Locale.ROOT).endsWith(".key"))throw new IOException();
                    try(OutputStream out=getContentResolver().openOutputStream(u,"wt")){
                        if(out==null)throw new IOException();
                        out.write(body.getBytes(StandardCharsets.UTF_8));
                    }
                    notice("saved");
                }
            }catch(Exception e){
                if(code==OPEN)js("kbsImport("+JSONObject.quote(name)+",'')");
                else notice("write");
            }
        });
    }
    @Override public void onBackPressed(){
        web.evaluateJavascript("window.kbsBack && kbsBack()",v->{if(!"true".equals(v))finish();});
    }
    @Override protected void onDestroy(){
        if(network!=null)network.unregisterNetworkCallback(monitor);
        io.shutdown();web.destroy();super.onDestroy();
    }
}
