package mx.fiesta.sala;

import android.content.*;
import android.graphics.*;
import android.graphics.drawable.GradientDrawable;
import android.util.TypedValue;
import android.view.*;
import android.widget.*;
import org.json.*;
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.text.Normalizer;
import java.util.*;
import java.util.function.Consumer;

/** Self-contained TV interface for devices without a working WebView. */
final class Ligero {
    static final int GOLD=0xffffdc40, MINT=0xff64ffcc, WHITE=0xffffffff, INK=0xff1e0b49,
        PALE=0xffdfd5ff, PURPLE=0xff6036cc, BASE=0xff452579, PINK=0xffc41d72;
    static final String[] GAME={"México\ndice","¿Cuánto\ncuesta?","Cultura\ngeneral","Completa\nel refrán",
        "Cine con\nemojis","Adivina\nel país","Adivina al\nfamoso","Acertijos de\ndetectives","Trivia\nnavideña","Modo mixto"};
    static final int[] COLOR={0xfff34743,0xff009d70,0xff7c3be5,0xfff08100,0xffdc237c,0xff1379e0,0xffa22fd0,0xff00899c,0xffe9203f,PURPLE};
    static final String[] DEFAULT={"Tigres","Ajolotes","Dragones","Pandas","Zorros","Ranas"};
    static final String[] MODE={"Equipos","Individual","Cooperativo"};
    static final int[][] TURNS={{2,3,5,8,10},{2,3,5,8,10},{5,10,15,20}};
    static final String[] HATS={"","1f451","1f9e2","1f380","1f389","1f3a9"};
    final Fiesta a;
    final SharedPreferences prefs;
    final Typeface display,text;
    final float scale;
    final int offsetX,offsetY;
    final Map<String,Bitmap> cache=new HashMap<>();
    JSONArray bank;
    FrameLayout root;
    Runnable goBack;
    Consumer<String> input;
    boolean motion,voice;
    int mode,game,n,rounds;
    String[] names;
    int[] avatars,colors,hats,scores;
    int turn,cat,index;
    boolean steal;
    JSONObject q;
    ArrayList<String> choices=new ArrayList<>();
    String digits="";
    final Map<Integer,Set<Integer>> history=new HashMap<>();
    Ligero(Fiesta activity){
        a=activity;
        prefs=a.getSharedPreferences("modoLigero",Context.MODE_PRIVATE);
        motion=prefs.getBoolean("motion",true);
        voice=prefs.getBoolean("voice",true);
        mode=prefs.getInt("mode",0);
        android.util.DisplayMetrics d=a.getResources().getDisplayMetrics();
        scale=Math.min(d.widthPixels/1280f,d.heightPixels/720f);
        offsetX=(d.widthPixels-px(1280))/2;
        offsetY=(d.heightPixels-px(720))/2;
        display=Typeface.createFromAsset(a.getAssets(),"lilita-one400.ttf");
        text=Typeface.createFromAsset(a.getAssets(),"nunito900.ttf");
    }
    void start(){
        new Thread(()->{
            try (InputStream stream=a.getAssets().open("bank.js");
                 ByteArrayOutputStream out=new ByteArrayOutputStream()){
                byte[] buf=new byte[16384];int read;
                while((read=stream.read(buf))>0)out.write(buf,0,read);
                String js=new String(out.toByteArray(), StandardCharsets.UTF_8);
                bank=new JSONArray(js.substring(js.indexOf('['),js.lastIndexOf(']')+1));
                a.runOnUiThread(()->{if(!a.isFinishing()&&!a.isDestroyed())home();});
            }catch(Exception e){
                a.runOnUiThread(()->{
                    if(a.isFinishing()||a.isDestroyed())return;
                    page(a::finish);title("No se pudo leer el banco de preguntas");
                    button("Abrir versión completa",395,344,490,84,PURPLE,a::tryFull,true);
                });
            }
        },"Preguntas").start();
    }
    int px(int units){return Math.round(units*scale);}
    void at(View view,int x,int y,int w,int h){
        FrameLayout.LayoutParams lp=new FrameLayout.LayoutParams(px(w),px(h));
        lp.leftMargin=offsetX+px(x);lp.topMargin=offsetY+px(y);
        root.addView(view,lp);
    }
    void page(Runnable back){
        goBack=back;
        root=new FrameLayout(a);
        root.setBackground(new GradientDrawable(GradientDrawable.Orientation.TL_BR,
            new int[]{0xff49219c,0xff260e64,0xff180b45}));
        a.setContentView(root);
        if(motion){root.setAlpha(.68f);root.setTranslationY(px(6));root.animate().alpha(1).translationY(0).setDuration(155).start();}
        label("Flechas para mover     ·     OK para elegir     ·     Atrás para volver",58,653,880,44,22,PALE,false);
        TextView t=label("Fiesta Mix   /   Modo ligero",877,653,345,44,21,PALE,false);
        t.setGravity(Gravity.END|Gravity.CENTER_VERTICAL);
    }
    void back(){if(input!=null){input=null;a.stopInput();}if(goBack!=null)goBack.run();else a.finish();}
    GradientDrawable tile(int color,boolean focus){
        int end=Color.rgb(Math.min(255,Color.red(color)+31),Math.min(255,Color.green(color)+35),Math.min(255,Color.blue(color)+23));
        GradientDrawable bg=new GradientDrawable(GradientDrawable.Orientation.LEFT_RIGHT,new int[]{color,end});
        bg.setCornerRadius(px(24));bg.setStroke(px(focus?6:2),focus?GOLD:0x35ffffff);
        return bg;
    }
    TextView label(String str,int x,int y,int w,int h,int size,int color,boolean center){
        TextView t=new TextView(a);
        t.setText(str);t.setTextColor(color);t.setTypeface(size>=31?display:text);
        t.setGravity(center?Gravity.CENTER:Gravity.START|Gravity.CENTER_VERTICAL);
        t.setIncludeFontPadding(false);t.setTextSize(TypedValue.COMPLEX_UNIT_PX,px(size));
        if(size>22)t.setAutoSizeTextTypeUniformWithConfiguration(Math.max(1,px(17)),px(size),1,TypedValue.COMPLEX_UNIT_PX);
        at(t,x,y,w,h);
        return t;
    }
    TextView button(String s,int x,int y,int w,int h,int color,Runnable action,boolean focus){
        TextView t=label(s,x,y,w,h,h>=100?37:26,WHITE,true);
        t.setPadding(px(12),px(3),px(12),px(3));t.setBackground(tile(color,false));
        t.setFocusable(true);t.setFocusableInTouchMode(true);
        t.setOnClickListener(v->{if(v.getParent()==root)action.run();});
        t.setOnFocusChangeListener((v,on)->{
            v.setBackground(tile(color,on));
            if(motion)v.animate().scaleX(on?1.025f:1f).scaleY(on?1.025f:1f).setDuration(115).start();
        });
        if(focus)t.requestFocus();
        return t;
    }
    void img(String name,int x,int y,int w,int h){
        Bitmap bm=cache.get(name);
        if(bm==null){
            try(InputStream f=a.getAssets().open(name+".webp")){
                bm=BitmapFactory.decodeStream(f);
                if(!name.startsWith("tiles/"))cache.put(name,bm);
            }catch(IOException e){return;}
        }
        ImageView image=new ImageView(a);
        image.setImageBitmap(bm);image.setScaleType(ImageView.ScaleType.FIT_CENTER);at(image,x,y,w,h);
    }
    void title(String str){label(str,58,29,1164,76,52,WHITE,false);}
    String titleOf(int g){return GAME[g].replace('\n',' ');}
    void home(){
        loadPlayers();page(a::finish);
        label("Fiesta Mix",57,19,270,81,53,GOLD,false).setRotation(-4);
        button("Jugadores",434,39,198,65,BASE,()->players(this::home,0),false);
        button("Ranking",652,39,166,65,BASE,()->board(mode),false);
        button("Ajustes",838,39,160,65,BASE,this::settings,false);
        button("Modo mixto",1018,39,202,65,PINK,()->setup(9),game==9);
        label("Elige un juego",58,106,700,60,39,WHITE,false);
        TextView info=label(count(),864,108,350,56,26,MINT,false);info.setGravity(Gravity.END|Gravity.CENTER_VERTICAL);
        for(int i=0;i<9;i++){
            int id=i,x=58+(i%3)*395,y=181+(i/3)*155;
            TextView t=button(GAME[i],x,y,374,137,COLOR[i],()->setup(id),game==i);
            t.setPadding(px(24),0,px(145),0);t.setGravity(Gravity.CENTER_VERTICAL|Gravity.START);
            t.setShadowLayer(px(4),0,px(3),0x5a000000);
            img("art/g"+i,x+214,y+2,154,133);
        }
    }
    String count(){return mode==2?"Todos juntos":n+(mode==0?" equipos":" jugadores");}
    void loadPlayers(){
        n=mode==2?1:prefs.getInt("n"+mode,mode==0?3:6);
        rounds=prefs.getInt("r"+mode,mode==2?10:3);
        names=new String[n];avatars=new int[n];colors=new int[n];hats=new int[n];
        for(int i=0;i<n;i++){
            String k=mode+"."+i;
            names[i]=prefs.getString("name"+k,mode==0?DEFAULT[i]:mode==1?"Jugador "+(i+1):"Familia");
            avatars[i]=prefs.getInt("art"+k,i);colors[i]=prefs.getInt("color"+k,i);hats[i]=prefs.getInt("hat"+k,0);
        }
    }
    void modes(int current,int y,java.util.function.IntConsumer change){
        for(int i=0;i<3;i++){
            int j=i;button(MODE[i],58+395*i,y,374,68,i==current?0xff078979:BASE,()->change.accept(j),false);
        }
    }
    void selectMode(int i){mode=i;prefs.edit().putInt("mode",i).apply();loadPlayers();}
    void setup(int g){
        game=g;page(this::home);title(titleOf(g));
        String tip=g==0?"Adivina una respuesta del tablero familiar. Las listas son propuestas para jugar.":
            g==1?"Calcula un precio de referencia en pesos mexicanos. Tienes un margen del 10 %.":
            mode==2?"Alcancen juntos el 60 % de los puntos. La última pregunta vale el doble.":
            "Cada acierto vale 10 puntos. Un robo vale 5. La última ronda vale el doble.";
        label(tip,60,105,1160,66,27,PALE,false);
        modes(mode,187,i->{selectMode(i);setup(game);});
        if(mode!=2){
            label(mode==0?"Equipos":"Jugadores",62,282,258,72,32,WHITE,false);
            for(int i=2;i<=6;i++){
                int j=i;button(""+i,341+(i-2)*180,282,160,72,i==n?0xff078979:BASE,()->{
                    prefs.edit().putInt("n"+mode,j).apply();loadPlayers();setup(game);
                },false);
            }
        } else label("Meta de la familia   ·   "+goal()+" puntos",62,282,1156,72,33,MINT,true);
        label(mode==2?"Preguntas":"Rondas",62,379,258,72,32,WHITE,false);
        for(int i=0;i<TURNS[mode].length;i++){
            int r=TURNS[mode][i];
            button(""+r,341+i*180,379,160,72,r==rounds?0xff078979:BASE,()->{
                rounds=r;prefs.edit().putInt("r"+mode,r).apply();setup(game);
            },false);
        }
        button("Jugadores y avatares",58,520,442,92,BASE,()->players(()->setup(game),0),false);
        button("Jugar   ·   "+count(),523,520,697,92,PINK,this::startMatch,true);
    }
    void avatar(int i,int x,int y,int size){
        img("art/a"+avatars[i],x,y,size,size);
        if(hats[i]!=0)img("tiles/"+HATS[hats[i]],x+size*2/3,y-4,size/3,size/3);
    }
    void players(Runnable prev,int selected){
        page(prev);title("Jugadores y avatares");
        modes(mode,135,i->{selectMode(i);players(prev,0);});
        for(int i=0;i<n;i++){
            int id=i,x=58+(i%3)*395,y=241+i/3*171;
            TextView t=button(names[i],x,y,374,147,COLOR[colors[i]],()->edit(id,prev),selected==i);
            t.setPadding(px(144),px(8),px(13),px(8));avatar(i,x+9,y+11,126);
        }
        label("Elige un avatar para cambiar su nombre, personaje, color y accesorio.",60,576,1160,55,25,MINT,true);
    }
    void edit(int i,Runnable prev){
        Runnable leave=()->players(prev,i);
        String k=mode+"."+i;
        page(leave);title("Crea tu avatar");
        label("",70,156,428,395,30,WHITE,true).setBackground(tile(COLOR[colors[i]],false));
        avatar(i,137,192,291);label(names[i],81,482,406,62,36,WHITE,true);
        button("Cambiar nombre",544,141,661,76,BASE,()->ask(false,s->{
            if(!s.isEmpty() && s.length()<=16){
                for(int j=0;j<n;j++)if(j!=i && norm(s).equals(norm(names[j]))){note("Ese nombre ya está en uso.");return;}
                names[i]=s;prefs.edit().putString("name"+k,s).apply();edit(i,prev);
            }else note("Usa de 1 a 16 caracteres.");
        }),false);
        button("Cambiar personaje",544,238,661,76,PURPLE,()->{
            avatars[i]=(avatars[i]+1)%9;prefs.edit().putInt("art"+k,avatars[i]).apply();
            edit(i,prev);
        },true);
        button("Cambiar color",544,335,661,76,PURPLE,()->{
            colors[i]=(colors[i]+1)%9;prefs.edit().putInt("color"+k,colors[i]).apply();edit(i,prev);
            root.getChildAt(root.getChildCount()-3).requestFocus();
        },false);
        button("Cambiar accesorio",544,432,661,76,PURPLE,()->{
            hats[i]=(hats[i]+1)%HATS.length;prefs.edit().putInt("hat"+k,hats[i]).apply();edit(i,prev);
            root.getChildAt(root.getChildCount()-2).requestFocus();
        },false);
        button("Listo",544,529,661,80,0xff087f66,leave,false);
    }
    void note(String s){Toast.makeText(a,s,Toast.LENGTH_LONG).show();}
    void ask(boolean mic,Consumer<String> callback){
        if(input!=null)return;
        input=callback;
        if(mic)note("Di tu respuesta cerca del control");
        a.lightInput(mic);
    }
    void heard(String value,String error){
        Consumer<String> listener=input;input=null;
        if(listener==null)return;
        if(!error.isEmpty()||value.trim().isEmpty()){
            if(!error.equals("cancel"))note("No se pudo escuchar. Prueba el teclado de la TV o las opciones.");
            return;
        }
        listener.accept(value.trim());
    }
    void settings(){
        page(this::home);title("Ajustes");
        button("Probar voz",62,132,556,81,PURPLE,()->ask(true,s->note("Se escuchó «"+s+"»")),true);
        button("Teclado de la TV",650,132,566,81,BASE,()->ask(false,s->note("Recibí «"+s+"»")),false);
        button(voice?"Voz activada":"Voz desactivada",62,238,556,81,BASE,()->{
            voice=!voice;prefs.edit().putBoolean("voice",voice).apply();settings();
        },false);
        button(motion?"Animaciones activadas":"Animaciones desactivadas",650,238,566,81,BASE,()->{
            motion=!motion;prefs.edit().putBoolean("motion",motion).apply();settings();
        },false);
        label("En el modo ligero puedes jugar sin WebView. La versión completa ofrece más animaciones. Cada versión conserva su propio ranking e historial.",112,346,1056,122,26,PALE,true);
        button("Seguir en modo ligero",62,502,556,82,0xff068572,this::home,false);
        button("Abrir versión completa",650,502,566,82,BASE,a::tryFull,false);
    }
    // Draw without replacement across launches, with a per-match exclusion at cycle changes.
    int draw(int category,int size){
        String key="bag"+category;
        Set<String> visited=new HashSet<>(prefs.getStringSet(key,Collections.emptySet()));
        if(visited.size()>=size)visited.clear();
        Set<Integer> seen=history.get(category);
        if(seen==null){seen=new HashSet<>();history.put(category,seen);}
        int last=prefs.getInt("last"+category,-1);
        ArrayList<Integer> available=new ArrayList<>();
        for(int i=0;i<size;i++)
            if(i!=last && !visited.contains(""+i) && !seen.contains(i))available.add(i);
        if(available.isEmpty()){
            for(int i=0;i<size;i++)if(!visited.contains(""+i))available.add(i);
        }
        int id=available.get(new Random().nextInt(available.size()));
        seen.add(id);visited.add(""+id);
        prefs.edit().putStringSet(key,visited).putInt("last"+category,id).apply();
        return id;
    }
    int goal(){return (int)Math.ceil((rounds+1)*.6)*10;}
    int who(){return (turn+(steal?1:0))%n;}
    int pts(){return (steal?5:10)*(turn/n==rounds-1?2:1);}
    void startMatch(){history.clear();turn=0;scores=new int[n];next();}
    void next(){
        cat=game==9?draw(9,9):game;
        JSONArray cards=bank.optJSONArray(cat);
        index=draw(cat,cards.length());q=cards.optJSONObject(index);
        choices.clear();
        JSONArray list=q.optJSONArray(cat==0?"decoys":"choices");
        if(list!=null)for(int i=0;i<list.length();i++)choices.add(list.optString(i));
        if(cat==0)choices.add(q.optJSONArray("groups").optJSONArray(new Random().nextInt(4)).optString(0));
        Collections.shuffle(choices);steal=false;digits="";question();
    }
    void banner(){
        int j=who();
        img("art/g"+cat,55,26,84,82);
        label(titleOf(cat),154,23,686,88,44,WHITE,false);
        TextView t=label("Ronda "+(1+turn/n)+" de "+rounds+(turn/n==rounds-1?"   ·   Doble":""),807,31,414,72,30,GOLD,false);
        t.setGravity(Gravity.END|Gravity.CENTER_VERTICAL);
        avatar(j,65,112,67);
        label((steal?"Robo de ":"Turno de ")+names[j]+"    +"+pts()+" puntos",148,112,731,66,32,MINT,false);
        TextView score=label(scores[j]+(mode==2?" de "+goal():"")+" puntos",860,112,359,66,27,WHITE,false);
        score.setGravity(Gravity.END|Gravity.CENTER_VERTICAL);
    }
    void question(){
        page(()->pause(this::question));banner();
        if(q.has("emoji")||q.has("flag")){
            JSONArray clues=q.optJSONArray("emoji");
            if(clues==null)clues=new JSONArray().put(q.optString("flag"));
            label(q.optString("q"),60,178,1160,50,29,PALE,true);
            for(int i=0;i<clues.length();i++)img("tiles/"+clues.optString(i),640-clues.length()*60+i*120,230,107,107);
        }else {
            String prompt=(cat==0?"Elige una respuesta del tablero\n":cat==1?"¿Cuánto cuesta en pesos mexicanos?   ·   ±10 %\n":"")+q.optString("q");
            label(prompt,69,181,1142,147,cat==7?32:38,WHITE,true);
        }
        if(cat==1){
            TextView amount=label("$ "+(digits.isEmpty()?"—":digits)+" MXN",57,326,1166,65,38,GOLD,true);
            for(int i=0;i<10;i++){
                String digit=""+((i+1)%10);
                button(digit,60+i*117,409,103,69,BASE,()->{
                    if(digits.length()<5)digits+=digit;
                    amount.setText("$ "+digits+" MXN");
                },i==0);
            }
            button("Borrar",60,500,244,68,BASE,()->{
                if(!digits.isEmpty())digits=digits.substring(0,digits.length()-1);
                amount.setText("$ "+(digits.isEmpty()?"—":digits)+" MXN");
            },false);
            button("Confirmar precio",320,500,332,68,0xff058264,()->{
                if(!digits.isEmpty())answer(digits);else note("Elige un número.");
            },false);
            if(voice)button("Responder por voz",668,500,320,68,PURPLE,()->ask(true,this::confirm),false);
            button("Pasar",1004,500,216,68,BASE,()->answer(""),false);
            label("Precios de referencia del juego",139,583,1002,52,22,PALE,true);
        }else{
            for(int i=0;i<choices.size();i++){
                final String value=choices.get(i);
                int width=choices.size()==3 && i==2?1160:571;
                button("ABCD".charAt(i)+"    "+value,60+(i%2)*590,350+(i/2)*93,width,79,BASE,()->answer(value),i==0);
            }
            if(voice)button("Responder por voz",155,549,356,74,PURPLE,()->ask(true,this::confirm),false);
            button("Teclado de la TV",530,549,322,74,BASE,()->ask(false,this::confirm),false);
            button("Pasar",872,549,252,74,BASE,()->answer(""),false);
        }
    }
    void pause(Runnable resume){
        page(resume);title("Pausa");
        label("Si sales, se pierde esta partida del modo ligero.",89,188,1102,131,33,WHITE,true);
        button("Seguir jugando",155,388,461,90,PURPLE,resume,true);
        button("Salir al menú",649,388,461,90,BASE,this::home,false);
    }
    static String norm(String s){
        return Normalizer.normalize(s.toLowerCase(Locale.ROOT),Normalizer.Form.NFD)
            .replaceAll("\\p{M}","").replaceAll("[^a-z0-9 ]"," ").replaceAll(" +"," ").trim()
            .replaceFirst("^(?:es |la respuesta es |creo que es |opcion |letra |mi respuesta es )","")
            .replaceFirst("^(?:el |la |los |las |un |una )","");
    }
    static int pesos(String value){
        String s=norm(value.replaceAll("(?<=\\d)[,. ](?=\\d{3}(?:\\D|$))","").replaceFirst("[.,]00(?= pesos|$)",""))
            .replaceFirst("^(cuesta |son |vale |unos )","").replaceFirst(" (pesos?|mxn)( mexicanos)?$","");
        if(s.matches("[0-9]{1,6}"))return Integer.parseInt(s);
        List<String> units=Arrays.asList("cero uno dos tres cuatro cinco seis siete ocho nueve diez once doce trece catorce quince dieciseis diecisiete dieciocho diecinueve veinte veintiuno veintidos veintitres veinticuatro veinticinco veintiseis veintisiete veintiocho veintinueve".split(" "));
        List<String> tens=Arrays.asList("cero diez veinte treinta cuarenta cincuenta sesenta setenta ochenta noventa".split(" "));
        List<String> high=Arrays.asList("cero cien doscientos trescientos cuatrocientos quinientos seiscientos setecientos ochocientos novecientos".split(" "));
        int thousands=0,p=0;
        for(String w:s.split(" ")){
            if(w.equals("y"))continue;
            if(w.equals("mil")){thousands=Math.max(1,p)*1000;p=0;continue;}
            if(w.equals("ciento"))w="cien";
            if(w.equals("veintiun"))w="veintiuno";
            if(w.equals("un"))w="uno";
            if(units.contains(w))p+=units.indexOf(w);
            else if(tens.contains(w))p+=10*tens.indexOf(w);
            else if(high.contains(w))p+=100*high.indexOf(w);
            else return -1;
        }
        return thousands+p;
    }
    static boolean accepts(JSONArray items,String s){
        if(items==null)return false;
        for(int i=0;i<items.length();i++){
            String v=norm(items.optString(i));
            if(s.equals(v) || (v.length()>3 && (s.equals(v+"s")||v.equals(s+"s"))))return true;
        }
        return false;
    }
    boolean correct(String value){
        if(value.isEmpty())return false;
        if(cat==1)return Math.abs(pesos(value)-q.optInt("a"))<=q.optInt("a")*.1;
        String s=norm(value);
        if(cat==0){
            JSONArray groups=q.optJSONArray("groups");
            for(int i=0;i<groups.length();i++)if(accepts(groups.optJSONArray(i),s))return true;
            return false;
        }
        return norm(q.optString("a")).equals(s)||accepts(q.optJSONArray("alt"),s);
    }
    void confirm(String s){
        page(this::question);
        title("Revisa tu respuesta");
        String spoken=norm(s);
        String[] codes={"a ah primera","b be ve segunda","c ce se tercera","d de cuarta"};
        for(int i=0;i<choices.size();i++)if(Arrays.asList(codes[i].split(" ")).contains(spoken))s=choices.get(i);
        final String value=s;
        label(value,116,155,1048,191,49,GOLD,true);
        button("Confirmar",175,399,451,88,0xff008768,()->answer(value),true);
        button("Volver a la pregunta",652,399,451,88,BASE,this::question,false);
    }
    void answer(String value){
        boolean ok=correct(value);
        if(!ok && !steal && n>1){
            steal=true;digits="";
            page(()->pause(this::question));banner();
            label("¡Oportunidad de robo!",64,201,1152,112,55,GOLD,true);
            label("Pasa el control a "+names[who()],64,315,1152,90,38,WHITE,true);
            button("Intentar por "+pts()+" puntos",369,469,542,86,PURPLE,this::question,true);
            return;
        }
        if(ok)scores[who()]+=pts();
        reveal(ok);
    }
    void reveal(boolean ok){
        page(()->pause(()->reveal(ok)));
        banner();
        label(ok?"¡Respuesta correcta!":"La respuesta era",64,201,1152,90,54,ok?MINT:GOLD,true);
        String solution=q.optString("a");
        if(cat==1)solution="$ "+solution+" MXN";
        if(cat==0){
            ArrayList<String> labels=new ArrayList<>();
            JSONArray groups=q.optJSONArray("groups");
            for(int j=0;j<groups.length();j++)labels.add(groups.optJSONArray(j).optString(0));
            solution=String.join("    ·    ",labels);
        }
        label(solution,67,294,1146,100,43,WHITE,true);
        label(q.optString("why",""),92,403,1096,100,28,PALE,true);
        button(turn+1==rounds*n?"Ver resultados":"Siguiente",389,524,502,86,PURPLE,()->{
            if(++turn==rounds*n)finish();else next();
        },true);
    }
    void finish(){
        SharedPreferences.Editor edit=prefs.edit();
        int best=0;for(int v:scores)best=Math.max(v,best);
        ArrayList<String> winners=new ArrayList<>();
        for(int i=0;i<n;i++){
            String key="pts"+mode+"."+names[i];edit.putInt(key,prefs.getInt(key,0)+scores[i]);
            if(scores[i]==best)winners.add(names[i]);
        }
        edit.apply();
        page(this::home);
        title(mode==2?(best>=goal()?"¡Meta alcanzada!":"¡Buen intento!"):(best>0?"¡Felicidades, "+String.join(" y ",winners)+"!":"¡A practicar!"));
        for(int i=0;i<n;i++){
            int x=58+(i%3)*395,y=157+i/3*153;
            label(names[i]+"\n"+scores[i]+" puntos",x,y,372,132,31,WHITE,true).setBackground(tile(COLOR[colors[i]],false));
        }
        button("Otra partida",58,514,374,83,PURPLE,()->setup(game),true);
        button("Ranking",453,514,374,83,BASE,()->board(mode),false);
        button("Menú",848,514,374,83,BASE,this::home,false);
    }
    void board(int m){
        page(this::home);title("Ranking   ·   "+MODE[m]);
        modes(m,126,this::board);
        Map<String,?> all=prefs.getAll();
        String prefix="pts"+m+".";
        ArrayList<String> keys=new ArrayList<>();
        for(String key:all.keySet())if(key.startsWith(prefix))keys.add(key);
        keys.sort((x,y)->Integer.compare((Integer)all.get(y),(Integer)all.get(x)));
        if(keys.isEmpty())label("Terminen una partida para entrar al ranking.",60,264,1160,137,34,PALE,true);
        for(int i=0;i<Math.min(6,keys.size());i++){
            String key=keys.get(i);
            label((i+1)+"   ·   "+key.substring(prefix.length())+"       "+all.get(key)+" puntos",215,208+i*56,850,54,29,i==0?GOLD:WHITE,true);
        }
        button("Volver a los juegos",388,564,504,71,PURPLE,this::home,true);
    }
}
