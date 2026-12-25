package mx.fiesta.sala;

import android.Manifest;
import android.app.Activity;
import android.app.AlertDialog;
import android.content.*;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.net.Uri;
import android.os.*;
import android.speech.*;
import android.view.*;
import android.view.inputmethod.EditorInfo;
import android.webkit.*;
import android.widget.*;
import org.json.JSONObject;
import java.io.*;
import java.util.*;

public final class Fiesta extends Activity {
    private static final String SITE = "https://appassets.androidplatform.net/";
    private static final int REQUEST = 401, PERMISSION = 402;
    private WebView web;
    private FrameLayout container;
    private LinearLayout cover;
    private TextView message;
    private boolean attempted, ready;
    private Ligero ligero;
    private SharedPreferences startup;
    private SpeechRecognizer recognizer;
    private final Handler clock = new Handler(Looper.getMainLooper());
    private int token;
    private boolean dialog, useDirect;

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        container=new FrameLayout(this);
        cover=new LinearLayout(this);
        cover.setOrientation(LinearLayout.VERTICAL);
        cover.setBackgroundColor(Color.rgb(24,11,70));
        cover.setGravity(Gravity.CENTER);
        ImageView logo=new ImageView(this);
        logo.setImageDrawable(getApplicationInfo().loadBanner(getPackageManager()));
        logo.setAdjustViewBounds(true);
        int width=(int)(getResources().getDisplayMetrics().widthPixels*.37);
        cover.addView(logo,width,width*9/16);
        message=new TextView(this);
        message.setGravity(Gravity.CENTER);
        message.setTextColor(Color.WHITE);
        message.setTextSize(21);
        message.setPadding(36,30,36,0);
        message.setText("Preparando los juegos…");
        cover.addView(message);
        container.addView(cover);
        setContentView(container);
        startup=getSharedPreferences("app", MODE_PRIVATE);
        if (startup.getBoolean("light",false) || startup.getBoolean("pending",false)
                || !getPackageManager().hasSystemFeature(PackageManager.FEATURE_WEBVIEW)) {
            container.post(this::startLight);
        } else {
            container.postDelayed(()->{
                if (!ready && ligero==null) message.setText("Preparando los juegos…\nOK para jugar en modo ligero");
            },1800);
            container.postDelayed(this::openGame,80);
        }
    }
    private void openGame() {
        if (isFinishing() || isDestroyed() || ligero!=null) return;
        attempted=true;
        startup.edit().putBoolean("pending",true).apply();
        ready=false;
        cover.setVisibility(View.VISIBLE);
        try { web = new WebView(this); }
        catch (RuntimeException ex) { startLight(); return; }
        web.setBackgroundColor(Color.rgb(24,11,70));
        WebSettings cfg = web.getSettings();
        cfg.setJavaScriptEnabled(true);
        cfg.setDomStorageEnabled(true);
        cfg.setAllowFileAccess(false);
        cfg.setAllowContentAccess(false);
        cfg.setMediaPlaybackRequiresUserGesture(false);
        cfg.setTextZoom(100);
        web.setWebViewClient(new WebViewClient() {
            @Override public void onPageFinished(WebView v,String url) {
                if (v!=web || !url.equals(SITE+"index.html")) return;
                v.evaluateJavascript("!!(window.pad && document.querySelector('button'))", result->{
                    if (web!=v) return;
                    if ("true".equals(result)) {
                        ready=true;
                        startup.edit().putBoolean("pending",false).apply();
                        cover.setVisibility(View.GONE);
                        v.requestFocus();
                    } else recover(v);
                });
            }
            @Override public boolean onRenderProcessGone(WebView v,RenderProcessGoneDetail reason) {
                if (v==web) recover(v);
                return true;
            }
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest req) {
                return true;
            }
            @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest req) {
                Uri uri = req.getUrl();
                String path = uri.getPath();
                if (uri.toString().startsWith(SITE) && path != null && path.matches("/[A-Za-z0-9_./-]+") && !path.contains("..")) {
                    try {
                        String ext = path.substring(path.lastIndexOf('.') + 1);
                        String type = MimeTypeMap.getSingleton().getMimeTypeFromExtension(ext);
                        if ("js".equals(ext)) type = "application/javascript";
                        if ("svg".equals(ext)) type = "image/svg+xml";
                        if ("woff2".equals(ext)) type = "font/woff2";
                        if ("webp".equals(ext)) type = "image/webp";
                        return new WebResourceResponse(type, ext.matches("html|js|css|svg")?"UTF-8":null,
                            getAssets().open(path.substring(1)));
                    } catch (IOException ignored) {}
                }
                return new WebResourceResponse("text/plain","UTF-8",404,"Missing",null,new ByteArrayInputStream(new byte[0]));
            }
        });
        web.addJavascriptInterface(new Bridge(),"SalaTV");
        container.addView(web,0);
        web.loadUrl(SITE+"index.html");
    }
    private void recover(WebView v) {
        if (v!=web) return;
        ready=false;
        reset();
        container.removeView(v);
        web=null;
        v.destroy();
        cover.setVisibility(View.VISIBLE);
        message.setText("Abriendo en modo ligero…");
        container.post(this::startLight);
    }
    private void startLight() {
        if (isFinishing() || isDestroyed() || ligero!=null) return;
        if (web!=null) { recover(web); return; }
        startup.edit().putBoolean("pending",false).putBoolean("light",true).apply();
        ligero=new Ligero(this);
        ligero.start();
    }
    void tryFull() {
        startup.edit().putBoolean("light",false).putBoolean("pending",false).apply();
        recreate();
    }
    private boolean inputEnglish;
    void lightInput(boolean mic, boolean english) {
        inputEnglish=english;
        if (mic) listen(13); else keyboardInput(13);
    }
    void stopInput(){reset();}
    private void js(String code) {
        if (web != null) web.evaluateJavascript(code,null);
    }
    @Override public void onWindowFocusChanged(boolean focus) {
        super.onWindowFocusChanged(focus);
        if (focus) getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_FULLSCREEN |
            View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION);
    }
    @Override public boolean dispatchKeyEvent(KeyEvent e) {
        if (ligero!=null) {
            if (e.getKeyCode()==KeyEvent.KEYCODE_BACK || e.getKeyCode()==KeyEvent.KEYCODE_ESCAPE || e.getKeyCode()==KeyEvent.KEYCODE_BUTTON_B) {
                if(e.getAction()==KeyEvent.ACTION_DOWN && e.getRepeatCount()==0) ligero.back();
                return true;
            }
            return super.dispatchKeyEvent(e);
        }
        String key;
        switch (e.getKeyCode()) {
            case KeyEvent.KEYCODE_DPAD_DOWN: key="ArrowDown"; break;
            case KeyEvent.KEYCODE_DPAD_UP: key="ArrowUp"; break;
            case KeyEvent.KEYCODE_DPAD_LEFT: key="ArrowLeft"; break;
            case KeyEvent.KEYCODE_DPAD_RIGHT: key="ArrowRight"; break;
            case KeyEvent.KEYCODE_BUTTON_A:
            case KeyEvent.KEYCODE_ENTER:
            case KeyEvent.KEYCODE_NUMPAD_ENTER:
            case KeyEvent.KEYCODE_DPAD_CENTER: key="Enter"; break;
            case KeyEvent.KEYCODE_BUTTON_B:
            case KeyEvent.KEYCODE_BACK:
            case KeyEvent.KEYCODE_ESCAPE: key="Escape"; break;
            default: return super.dispatchKeyEvent(e);
        }
        int repeat = e.getRepeatCount();
        if (!ready) {
            if (e.getAction()==KeyEvent.ACTION_DOWN && repeat==0) {
                if (key.equals("Escape")) finish();
                else if (key.equals("Enter")) startLight();
            }
            return true;
        }
        if (e.getAction()==KeyEvent.ACTION_DOWN && (repeat==0 || (key.startsWith("Arrow") && repeat%3==0)))
            js("window.pad && pad('"+key+"')");
        return true;
    }
    @Override public void onBackPressed() { if(ligero!=null) ligero.back(); else if(ready) js("window.pad && pad('Escape')"); else finish(); }
    private final class Bridge {
        @JavascriptInterface public void speak(final int id, final String lang) { runOnUiThread(()->{inputEnglish="en-US".equals(lang);listen(id);}); }
        @JavascriptInterface public void keyboard(final int id, final String lang) { runOnUiThread(()->{inputEnglish="en-US".equals(lang);keyboardInput(id);}); }
        @JavascriptInterface public void cancel() { runOnUiThread(()->reset()); }
        @JavascriptInterface public void exit() { runOnUiThread(()->finish()); }
    }
    // Some remotes route audio only to the system keyboard's own dictation UI.
    private void keyboardInput(int id) {
        if (isFinishing() || dialog) return;
        reset();
        token=id;
        EditText entry=new EditText(this);
        entry.setSingleLine();
        entry.setHint(inputEnglish?"Type or use the keyboard microphone":"Escribe o usa el micrófono del teclado");
        entry.setImeOptions(EditorInfo.IME_ACTION_DONE | EditorInfo.IME_FLAG_NO_EXTRACT_UI);
        AlertDialog input=new AlertDialog.Builder(this)
            .setTitle(inputEnglish?"Fiesta Mix · TV keyboard":"Fiesta Mix · Teclado de la TV").setView(entry)
            .setPositiveButton(inputEnglish?"Review":"Revisar", (d,w)->{
                String value=entry.getText().toString().trim();
                done(value,value.isEmpty()?"cancel":"");
            })
            .setNegativeButton(inputEnglish?"Cancel":"Cancelar",(d,w)->done("","cancel"))
            .setOnCancelListener(d->done("","cancel")).create();
        entry.setOnEditorActionListener((v,action,event)->{
            if (action!=EditorInfo.IME_ACTION_DONE) return false;
            input.getButton(DialogInterface.BUTTON_POSITIVE).performClick();
            return true;
        });
        input.getWindow().setSoftInputMode(WindowManager.LayoutParams.SOFT_INPUT_STATE_ALWAYS_VISIBLE);
        input.show();
        entry.requestFocus();
    }
    private Intent request() {
        return new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH)
            .putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
            .putExtra(RecognizerIntent.EXTRA_LANGUAGE,inputEnglish?"en-US":"es-MX")
            .putExtra(RecognizerIntent.EXTRA_PROMPT,inputEnglish?"Fiesta Mix · Say your answer":"Fiesta Mix · Di tu respuesta")
            .putExtra(RecognizerIntent.EXTRA_MAX_RESULTS,1)
            .putExtra(RecognizerIntent.EXTRA_CALLING_PACKAGE,getPackageName());
    }
    // The system dialog owns the mic, including Bluetooth remote routing on compatible TVs.
    private void listen(int id) {
        if (dialog) return;
        reset();
        token=id;
        if (!useDirect) {
            try {
                dialog=true;
                startActivityForResult(request(),REQUEST);
                return;
            } catch (RuntimeException ex) { dialog=false; useDirect=true; }
        }
        direct();
    }
    @Override protected void onActivityResult(int code,int result,Intent data) {
        super.onActivityResult(code,result,data);
        if (code!=REQUEST) return;
        dialog=false;
        if (token==0) return;
        if (result==RESULT_OK && data!=null) {
            deliver(data.getStringArrayListExtra(RecognizerIntent.EXTRA_RESULTS));
        } else {
            if (result!=RESULT_CANCELED) useDirect=true;
            if (result==RESULT_CANCELED && SpeechRecognizer.isRecognitionAvailable(this)) useDirect=true;
            done("",result==RESULT_CANCELED?"cancel":"error");
        }
    }
    private void direct() {
        if (!SpeechRecognizer.isRecognitionAvailable(this)) { done("","unavailable"); return; }
        if (checkSelfPermission(Manifest.permission.RECORD_AUDIO)!=PackageManager.PERMISSION_GRANTED) {
            requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO},PERMISSION);
            return;
        }
        final int id=token;
        try {
            recognizer=SpeechRecognizer.createSpeechRecognizer(this);
            recognizer.setRecognitionListener(new RecognitionListener() {
                public void onReadyForSpeech(Bundle b) {}
                public void onBeginningOfSpeech() {}
                public void onRmsChanged(float volume) {}
                public void onBufferReceived(byte[] bytes) {}
                public void onEndOfSpeech() {}
                public void onPartialResults(Bundle b) {}
                public void onEvent(int event, Bundle b) {}
                public void onResults(Bundle b) {
                    if (id==token) deliver(b.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION));
                }
                public void onError(int e) {
                    if (id!=token) return;
                    useDirect=false;
                    done("", e==SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS?"permission":
                        (e==SpeechRecognizer.ERROR_NETWORK||e==SpeechRecognizer.ERROR_NETWORK_TIMEOUT)?"network":"error");
                }
            });
            recognizer.startListening(request());
            clock.postDelayed(()->{if (id==token) done("","error");},14000);
        } catch (RuntimeException e) { useDirect=false; done("","unavailable"); }
    }
    @Override public void onRequestPermissionsResult(int code,String[] permissions,int[] grants) {
        super.onRequestPermissionsResult(code,permissions,grants);
        if (code!=PERMISSION || token==0) return;
        if (grants.length>0 && grants[0]==PackageManager.PERMISSION_GRANTED) direct();
        else { useDirect=false; done("","permission"); }
    }
    private void deliver(ArrayList<String> results) {
        if (results==null || results.isEmpty()) done("","error");
        else done(results.get(0),"");
    }
    private void done(String value,String err) {
        int id=token;
        reset();
        if(ligero!=null){ligero.heard(value,err);return;}
        js("window.heard && heard("+id+","+JSONObject.quote(value)+","+JSONObject.quote(err)+")");
    }
    private void reset() {
        token=0;
        clock.removeCallbacksAndMessages(null);
        if (recognizer!=null) { recognizer.destroy(); recognizer=null; }
    }
    @Override protected void onDestroy() {
        reset();
        if (web!=null) { container.removeView(web); web.removeJavascriptInterface("SalaTV"); web.destroy(); web=null; }
        if(attempted && !ready && isFinishing()) startup.edit().putBoolean("pending",false).apply();
        super.onDestroy();
    }
}
