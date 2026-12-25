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
    static final int PRICE_MARGIN=15, MOVIE_HINT_AFTER=2;
    static final int GOLD=0xffffdc40, MINT=0xff64ffcc, WHITE=0xffffffff, INK=0xff1e0b49,
        PALE=0xffdfd5ff, PURPLE=0xff6036cc, BASE=0xff452579, PINK=0xffc41d72;
    static final String[] GAME={"México\ndice","¿Cuánto\ncuesta?","Cultura\ngeneral","Completa\nel refrán",
        "Cine con\nemojis","Adivina\nel país","Adivina al\nfamoso","Ruleta de\nfrases","Trivia\nnavideña",
        "Completa\nla canción","¿Quién es más\nprobable?","Excusas\nridículas","¿Qué\nprefieres?","Confesiones\nfamiliares","Modo mixto"};
    static final int[] COLOR={0xfff34743,0xff009d70,0xff7c3be5,0xfff08100,0xffdc237c,0xff1379e0,0xffa22fd0,0xff00899c,0xffe9203f,0xffce2771,0xff2f4ac9,0xffcd4917,0xff7332c5,0xff02806b,PURPLE};
    static final String[] DEFAULT={"Tigres","Ajolotes","Dragones","Pandas","Zorros","Ranas","Gatos","Pollitos","Monos","Leones","Lobos","Águilas"};
    static final String[] EN_GAME={"Mexico Says","Guess the Price","General Knowledge","Finish the Saying","Emoji Movies","Guess the Country","Guess the Celebrity","Phrase Spinner","Christmas Trivia","Finish the Song","Who Is Most Likely?","Ridiculous Excuses","Would You Rather?","Family Confessions","Mixed Mode"};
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
    boolean motion,voice,playing,usedChoices,showChoices;
    boolean[] languages;
    final List<Integer> order=new ArrayList<>();
    int group;
    boolean english(){return playing && languages[who()];}
    String tr(String es,String en){return english()?en:es;}
    static final String[] BOOKS={"Todas","Populares","Navideñas","Coros"};
    int mode,game,n,rounds,book;
    String[] names;
    int[] avatars,colors,hats,scores;
    int turn,cat,index,movieMisses;
    boolean steal;
    Survey survey;
    JSONObject q;
    ArrayList<String> choices=new ArrayList<>();
    String digits="";
    final Map<Integer,Set<Integer>> history=new HashMap<>();
    Ligero(Fiesta activity){
        a=activity;
        prefs=a.getSharedPreferences("modoLigero",Context.MODE_PRIVATE);
        motion=prefs.getBoolean("motion",true);
        voice=prefs.getBoolean("voice",true);
        mode=prefs.getInt("mode",1);book=prefs.getInt("book",0);
        android.util.DisplayMetrics d=a.getResources().getDisplayMetrics();
        scale=Math.min(d.widthPixels/1280f,d.heightPixels/720f);
        offsetX=(d.widthPixels-px(1280))/2;
        offsetY=(d.heightPixels-px(720))/2;
        display=Typeface.createFromAsset(a.getAssets(),"lilita-one400.ttf");
        text=Typeface.createFromAsset(a.getAssets(),"nunito900.ttf");
    }
    final List<String> family=new ArrayList<>();
    final Map<String,Set<String>> related=new HashMap<>();
    void loadFamily() throws Exception{
        String js;
        try(InputStream in=a.getAssets().open("family.js");ByteArrayOutputStream out=new ByteArrayOutputStream()){
            byte[] bytes=new byte[4096];int read;
            while((read=in.read(bytes))>0)out.write(bytes,0,read);
            js=new String(out.toByteArray(),StandardCharsets.UTF_8);
        }
        JSONObject rules=new JSONObject(js.substring(js.indexOf('{'),js.lastIndexOf('}')+1));
        JSONArray players=rules.getJSONArray("players"),synonyms=rules.getJSONArray("synonyms");
        for(int i=0;i<players.length();i++)family.add(players.getString(i));
        for(int i=0;i<synonyms.length();i++)addSynonyms(related,synonyms.getString(i));
        if(prefs.getBoolean("family16",false))return;
        String[] roster=new String[DEFAULT.length];
        for(int i=0;i<roster.length;i++)roster[i]=prefs.getString("name1."+i,"Jugador "+(i+1));
        int count=populate(roster,family,prefs.getInt("n1",family.size()));
        SharedPreferences.Editor edit=prefs.edit().putBoolean("family16",true).putInt("n1",count);
        for(int i=0;i<roster.length;i++)edit.putString("name1."+i,roster[i]);
        edit.apply();
    }
    static int populate(String[] roster,List<String> defaults,int count){
        Set<String> taken=new HashSet<>();
        List<Integer> open=new ArrayList<>();
        for(int i=0;i<roster.length;i++){
            if(roster[i].equals("Jugador "+(i+1)))open.add(i);
            else taken.add(fold(roster[i]));
        }
        for(String name:defaults){
            if(open.isEmpty())break;
            if(taken.contains(fold(name)))continue;
            int i=open.remove(0);roster[i]=name;count=Math.max(count,i+1);
        }
        return Math.min(count,roster.length);
    }
    static void addSynonyms(Map<String,Set<String>> table,String words){
        List<String> group=Arrays.asList(words.split(" "));
        for(String w:group)table.computeIfAbsent(w,k->new HashSet<>()).addAll(group);
    }
    static boolean similarWord(String a,String b,Map<String,Set<String>> synonyms){
        if(a.equals(b)||synonyms.containsKey(a)&&synonyms.get(a).contains(b))return true;
        int size=Math.max(a.length(),b.length());
        if(size<5||Math.abs(a.length()-b.length())*5>size)return false;
        return edits(a.split(""),b.split(""),null)*5<=size;
    }
    static int edits(String[] a,String[] b,Map<String,Set<String>> synonyms){
        int[] prev=new int[b.length+1];
        for(int j=0;j<prev.length;j++)prev[j]=j;
        for(int i=1;i<=a.length;i++){
            int[] row=new int[b.length+1];row[0]=i;
            for(int j=1;j<=b.length;j++){
                boolean same=synonyms==null?a[i-1].equals(b[j-1]):similarWord(a[i-1],b[j-1],synonyms);
                row[j]=Math.min(Math.min(row[j-1],prev[j])+1,prev[j-1]+(same?0:1));
            }
            prev=row;
        }
        return prev[b.length];
    }
    static boolean songMatch(String value,String answer,String cue,Map<String,Set<String>> synonyms){
        String guess=fold(value),expected=fold(answer),start=fold(cue);
        if(guess.isEmpty()||expected.isEmpty())return false;
        if(guess.equals(expected))return true;
        if(!start.isEmpty()&&guess.startsWith(start+" "))guess=guess.substring(start.length()+1);
        guess=guess.replaceFirst("^(?:la respuesta es|mi respuesta es|the answer is|my answer is) ","");
        String[] a=guess.split(" "),b=expected.split(" ");
        int size=Math.max(a.length,b.length);
        return Math.abs(a.length-b.length)*5<=size&&edits(a,b,synonyms)*5<=size;
    }
    void start(){
        new Thread(()->{
            try (InputStream stream=a.getAssets().open("bank.js");
                 ByteArrayOutputStream out=new ByteArrayOutputStream()){
                byte[] buf=new byte[16384];int read;
                while((read=stream.read(buf))>0)out.write(buf,0,read);
                String js=new String(out.toByteArray(), StandardCharsets.UTF_8);
                loadFamily();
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
        label(tr("Flechas para mover     ·     OK para elegir     ·     Atrás para volver","Arrows to move     ·     OK to select     ·     Back to return"),58,653,880,44,22,PALE,false);
        TextView t=label(tr("Fiesta Mix   /   Modo ligero","Fiesta Mix   /   Lite mode"),877,653,345,44,21,PALE,false);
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
        playing=false;loadPlayers();page(a::finish);
        label("Fiesta Mix",57,19,270,81,53,GOLD,false).setRotation(-4);
        button("Jugadores",592,39,212,65,BASE,()->players(this::home,0),false);
        button("Ranking",824,39,186,65,BASE,()->board(mode),false);
        button("Ajustes",1030,39,190,65,BASE,this::settings,false);
        label("Elige un juego",58,106,700,60,39,WHITE,false);
        TextView info=label(count(),864,108,350,56,26,MINT,false);info.setGravity(Gravity.END|Gravity.CENTER_VERTICAL);
        for(int i=0;i<GAME.length;i++){
            int id=i,x=58+(i%5)*235,y=181+(i/5)*155;
            TextView t=button(GAME[i],x,y,221,137,COLOR[i],()->setup(id),game==i);
            t.setAutoSizeTextTypeUniformWithConfiguration(px(17),px(i==10||i==13?24:27),1,TypedValue.COMPLEX_UNIT_PX);
            t.setPadding(px(15),px(12),px(10),px(6));t.setGravity(Gravity.TOP|Gravity.START);
            t.setShadowLayer(px(4),0,px(3),0x5a000000);
            if(i<14)img("art/g"+i,x+129,y+53,86,80);
            else label("↝",x+107,y+40,103,82,68,GOLD,true);
        }
    }
    String count(){return mode==2?"Todos juntos":n+(mode==0?" equipos":" jugadores");}
    void loadPlayers(){
        n=mode==2?1:prefs.getInt("n"+mode,mode==0?3:family.size());
        rounds=prefs.getInt("r"+mode,mode==2?10:3);
        languages=new boolean[n];names=new String[n];avatars=new int[n];colors=new int[n];hats=new int[n];
        for(int i=0;i<n;i++){
            String k=mode+"."+i;
            names[i]=prefs.getString("name"+k,mode==0?DEFAULT[i]:mode==1?"Jugador "+(i+1):"Familia");
            languages[i]=prefs.getBoolean("english"+k,false);
            avatars[i]=prefs.getInt("art"+k,i%9);colors[i]=prefs.getInt("color"+k,i%9);hats[i]=prefs.getInt("hat"+k,0);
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
        if(g==9)button("Canciones  ·  "+BOOKS[book],785,35,430,62,BASE,this::books,false);
        String tip=g==0?"Descubre las cuatro respuestas antes de tres strikes."+(mode==2?"":" Cada rival puede robar todo con un acierto."):
            g==1?"Calcula el precio en pesos mexicanos con un margen de ±"+PRICE_MARGIN+" %.":
            g==4?"Adivina un éxito de taquilla premiado. Dos fallos revelan el género.":
            g==6?"Identifica al famoso. Las opciones son de la misma especialidad.":
            g==7?"Gira dos veces, descubre de una a tres letras por giro y resuelve la frase.":
            g==9?"Canta o escribe de 5 a 10 palabras. Basta con un 80 % de coincidencia.":
            g==10?"Señalen a la vez y marquen a quienes reciban más votos.":
            g==11?"Inventen excusas en voz alta y voten por la más divertida. No voten por la propia.":
            g==12?"Voten por turnos. La mayoría suma puntos. En un empate, todos ganan.":
            g==13?"Adivina quién lo hizo antes de que se levanten las manos. Pueden pasar.":
            "Di o escribe tu respuesta. El idioma se elige en Jugadores.";
        label(tip,60,101,1160,50,26,PALE,false);
        modes(mode,165,i->{selectMode(i);setup(game);});
        int playersY=251,roundsY=342;
        if(mode!=2){
            label(mode==0?"Equipos":"Jugadores",62,playersY,258,72,32,WHITE,false);
            for(int i=2;i<=12;i++){
                int j=i;button(""+i,341+(i-2)*81,playersY,70,72,i==n?0xff078979:BASE,()->{
                    prefs.edit().putInt("n"+mode,j).apply();loadPlayers();setup(game);
                },false);
            }
        } else label("Meta de la familia   ·   "+goal()+" puntos",62,playersY,1156,72,33,MINT,true);
        label(mode==2?"Preguntas":"Rondas",62,roundsY,258,72,32,WHITE,false);
        for(int i=0;i<TURNS[mode].length;i++){
            int r=TURNS[mode][i];
            button(""+r,341+i*180,roundsY,160,72,r==rounds?0xff078979:BASE,()->{
                rounds=r;prefs.edit().putInt("r"+mode,r).apply();setup(game);
            },false);
        }
        String rule=g>=10&&g<=13?"Cada ganador suma 20 puntos":"Sin opciones +20   ·   Al verlas +10";
        if(g==0)rule+=mode==2?"   ·   Sin robos":"   ·   Si nadie roba, gana quien empezó";
        else if(g<10&&mode!=2)rule+="   ·   Robo a la mitad";
        label(rule+"   ·   Última ronda al doble",60,431,1160,61,26,GOLD,true);
        button("Jugadores e idioma",58,520,442,92,BASE,()->players(()->setup(game),0),false);
        button("Jugar   ·   "+count(),523,520,697,92,PINK,this::startMatch,true);
    }
    void avatar(int i,int x,int y,int size){
        img("art/a"+avatars[i],x,y,size,size);
        if(hats[i]!=0)img("tiles/"+HATS[hats[i]],x+size*2/3,y-4,size/3,size/3);
    }
    void players(Runnable prev,int selected){
        page(prev);title("Jugadores  ·  Personalizar");
        modes(mode,111,i->{selectMode(i);players(prev,0);});
        if(mode!=2)for(int j=2;j<=12;j++){
            int total=j;
            button(""+j,58+(j-2)*106,195,96,55,j==n?0xff078979:BASE,()->{
                prefs.edit().putInt("n"+mode,total).apply();loadPlayers();players(prev,0);
            },false);
        }
        int cols=n>6?4:3,w=n>6?278:374,h=n>6?111:161;
        for(int i=0;i<n;i++){
            int id=i,x=58+(i%cols)*(w+17),y=268+i/cols*(h+13);
            TextView t=button(names[i]+"\n"+(languages[i]?"English":"Español"),x,y,w,h,COLOR[colors[i]],()->edit(id,prev),selected==i);
            t.setAutoSizeTextTypeUniformWithConfiguration(px(17),px(n>6?27:32),1,TypedValue.COMPLEX_UNIT_PX);
            t.setPadding(px(n>6?91:135),px(5),px(9),px(5));avatar(i,x+6,y+(n>6?12:18),n>6?82:123);
        }
    }
    void edit(int i,Runnable prev){
        Runnable leave=()->players(prev,i);
        String k=mode+"."+i;
        page(leave);title("Personalizar jugador");
        label("",70,156,428,395,30,WHITE,true).setBackground(tile(COLOR[colors[i]],false));
        avatar(i,137,192,291);label(names[i],81,482,406,62,36,WHITE,true);
        label("Idioma / Language",544,105,250,66,24,PALE,false);
        for(int l=0;l<2;l++){
            boolean en=l==1;
            button(en?"English":"Español",804+l*209,105,193,66,languages[i]==en?0xff078979:BASE,()->{
                languages[i]=en;prefs.edit().putBoolean("english"+k,en).apply();edit(i,prev);
            },languages[i]==en);
        }
        button("Cambiar nombre",544,190,661,70,BASE,()->ask(false,s->{
            if(!s.isEmpty() && s.length()<=16){
                for(int j=0;j<(mode==2?1:12);j++)if(j!=i && fold(s).equals(fold(prefs.getString("name"+mode+"."+j,mode==1?"Jugador "+(j+1):DEFAULT[j])))){note("Ese nombre ya está en uso.");return;}
                names[i]=s;prefs.edit().putString("name"+k,s).apply();edit(i,prev);
            }else note("Usa de 1 a 16 caracteres.");
        }),false);
        button("Cambiar personaje",544,278,661,70,PURPLE,()->{
            avatars[i]=(avatars[i]+1)%9;prefs.edit().putInt("art"+k,avatars[i]).apply();
            edit(i,prev);
            root.getChildAt(root.getChildCount()-4).requestFocus();
        },false);
        button("Cambiar color",544,366,661,70,PURPLE,()->{
            colors[i]=(colors[i]+1)%9;prefs.edit().putInt("color"+k,colors[i]).apply();edit(i,prev);
            root.getChildAt(root.getChildCount()-3).requestFocus();
        },false);
        button("Cambiar accesorio",544,454,661,70,PURPLE,()->{
            hats[i]=(hats[i]+1)%HATS.length;prefs.edit().putInt("hat"+k,hats[i]).apply();edit(i,prev);
            root.getChildAt(root.getChildCount()-2).requestFocus();
        },false);
        button("Listo",544,542,661,76,0xff087f66,leave,false);
    }
    void note(String s){Toast.makeText(a,s,Toast.LENGTH_LONG).show();}
    void ask(boolean mic,Consumer<String> callback){
        if(input!=null)return;
        input=callback;
        if(mic)note(tr("Di tu respuesta cerca del control","Speak close to the remote"));
        a.lightInput(mic,english());
    }
    void heard(String value,String error){
        Consumer<String> listener=input;input=null;
        if(listener==null)return;
        if(!error.isEmpty()||value.trim().isEmpty()){
            if(!error.equals("cancel"))note(tr("No se pudo escuchar. Prueba el teclado de la TV.","Please try the TV keyboard."));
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
        String key=(category==4||category==10||category==11||category==13?"v16.bag":category==7||category==9?"v14.bag":"bag")+category;
        Set<String> visited=new HashSet<>(prefs.getStringSet(key,Collections.emptySet()));
        if(visited.size()>=size)visited.clear();
        Set<Integer> seen=history.get(category);
        if(seen==null){seen=new HashSet<>();history.put(category,seen);}
        if(seen.size()>=size)seen.clear();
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
    int who(){
        int offset=survey!=null?survey.offset:steal?1:0;
        return (turn+offset+(cat==12?ballots:0))%n;
    }
    static int award(boolean steal,boolean last,boolean used){return (steal?5:10)*(last?2:1)*(used?1:2);}
    int pts(){return award(steal&&cat!=0,turn/perRound()==rounds-1,usedChoices);}
    void startMatch(){playing=true;history.clear();turn=0;scores=new int[n];next();}
    void localize(){
        q=bank.optJSONArray(cat).optJSONObject(index);
        if(english())q=q.optJSONObject("en");
        choices.clear();
        if(!showChoices)return;
        for(int id:order){
            if(cat==0)choices.add(id==0?q.optJSONArray("groups").optJSONArray(group).optString(0):q.optJSONArray("decoys").optString(id-1));
            else choices.add(q.optJSONArray("choices").optString(id));
        }
    }
    List<Integer> songList(int slot){
        List<Integer> ids=new ArrayList<>();
        JSONArray rows=bank.optJSONArray(9);
        for(int i=0;i<rows.length();i++){
            JSONObject row=rows.optJSONObject(i);
            if(slot==0||(slot==3?row.optBoolean("chorus"):row.optString("kind").equals(slot==1?"M":"N")))ids.add(i);
        }
        return ids;
    }
    void books(){
        page(()->setup(9));title("Elige el cancionero");
        for(int i=0;i<BOOKS.length;i++){
            final int slot=i;
            button(BOOKS[i]+"   ·   "+songList(i).size()+" retos",312,148+117*i,656,95,i==book?PINK:BASE,()->{
                book=slot;prefs.edit().putInt("book",book).apply();setup(9);
            },i==book);
        }
    }
    void next(){
        cat=game==14?draw(14,bank.length()):game;
        survey=cat==0?new Survey():null;
        picked="";spins=2;picks=0;justSpun=false;
        marked.clear();marking=false;guess=-2;ballots=0;votes=new int[n];
        if(game==9&&book!=0){
            List<Integer> ids=songList(book);
            index=ids.get(draw(20+book,ids.size()));
        }else index=draw(cat,bank.optJSONArray(cat).length());
        usedChoices=showChoices=steal=false;digits="";movieMisses=0;
        order.clear();for(int i=0;i<4;i++)order.add(i);
        Collections.shuffle(order);group=new Random().nextInt(4);
        localize();question();
    }
    void banner(){
        int j=who();
        img("art/g"+cat,55,26,84,82);
        label(tr(titleOf(cat),EN_GAME[cat]),154,23,640,88,44,WHITE,false);
        TextView t=label(tr("Ronda ","Round ")+(1+turn/perRound())+tr(" de "," of ")+rounds+(turn/perRound()==rounds-1?tr("   ·   Doble","   ·   Double"):""),807,31,414,72,30,GOLD,false);
        t.setGravity(Gravity.END|Gravity.CENTER_VERTICAL);
        avatar(j,65,112,67);
        label((steal?tr("Robo de ","Steal by "):tr("Turno de ","Up now · "))+names[j]+(survey!=null&&!survey.result.isEmpty()?"":"    +"+pts()+tr(" puntos"," points")),148,112,711,66,32,MINT,false);
        TextView score=label(scores[j]+(mode==2?tr(" de "," of ")+goal():"")+tr(" puntos"," points"),860,112,359,66,27,WHITE,false);
        score.setGravity(Gravity.END|Gravity.CENTER_VERTICAL);
    }
    void question(){
        page(()->pause(this::question));banner();
        if(cat>=10){social();return;}
        if(cat==0)surveyPrompt();
        else if(cat==7)spinner();
        else if(cat==9)song();
        else if(cat==4){
            JSONArray clues=q.optJSONArray("emoji");
            int step=showChoices?104:Math.min(190,1120/clues.length()),size=step-21;
            if(!showChoices)label(q.optString("q"),60,187,1160,50,29,PALE,true);
            for(int i=0;i<clues.length();i++)img("tiles/"+clues.optString(i),640-clues.length()*step/2+i*step+10,showChoices?189:248,size,size);
            int hintY=showChoices?282:434;
            if(movieMisses>=MOVIE_HINT_AFTER){
                label(tr("Género · ","Genre · ")+q.optString("genre")+(steal?"":tr("    ·    Último intento","    ·    Last try")),60,hintY,1160,54,30,GOLD,true);
            }else if(movieMisses>0 && !steal)label(tr("No acertaste. Inténtalo de nuevo.","Try again."),60,hintY,1160,55,29,PALE,true);
        }else if(q.has("flag")){
            label(q.optString("q"),60,182,1160,45,27,PALE,true);
            int size=showChoices?105:215;
            img("tiles/"+q.optString("flag"),640-size/2,232,size,size);
        }else{
            String prompt=(cat==1?tr("¿Cuánto cuesta en pesos mexicanos?","How much in Mexican pesos?")+"   ·   ±"+PRICE_MARGIN+" %\n":"")+q.optString("q");
            label(prompt,69,182,1142,showChoices||cat==1?150:317,40,WHITE,true);
        }
        if(cat==1&&!showChoices){
            TextView amount=label("$ "+(digits.isEmpty()?"—":digits)+" MXN",57,326,1166,60,38,GOLD,true);
            for(int i=0;i<10;i++){
                String digit=""+((i+1)%10);
                button(digit,60+i*117,390,103,61,BASE,()->{
                    if(digits.length()<6)digits+=digit;
                    amount.setText("$ "+digits+" MXN");
                },i==0);
            }
            button(tr("Borrar","Delete"),60,465,571,63,BASE,()->{
                if(!digits.isEmpty())digits=digits.substring(0,digits.length()-1);
                amount.setText("$ "+(digits.isEmpty()?"—":digits)+" MXN");
            },false);
            button(tr("Confirmar precio","Submit price"),650,465,570,63,0xff058264,()->{
                if(pesos(digits)>0)answer(digits);else note(tr("Elige un número.","Enter a positive price."));
            },false);
        }else{
            for(int i=0;i<choices.size();i++){
                final String value=choices.get(i);
                int width=choices.size()==3 && i==2?1160:571;
                button("ABCD".charAt(i)+"    "+(cat==1?"$"+value+" MXN":value),60+(i%2)*590,350+(i/2)*93,width,79,BASE,()->answer(value),i==0);
            }
        }
        boolean manual=!showChoices&&cat!=1&&cat!=9&&!(cat==7&&(spins>0||picks>0)&&puzzle().contains("＿"));
        if(voice)button(tr("Responder por voz","Speak answer"),60,549,285,74,PURPLE,()->ask(true,this::confirm),manual);
        button(tr("Teclado de la TV","TV keyboard"),voice?358:60,549,voice?263:561,74,BASE,()->ask(false,this::confirm),!voice&&manual);
        String toggle=showChoices?tr("Ocultar opciones","Hide choices"):tr("Ver opciones","Show choices")+(usedChoices?"":" · "+pts()/2+" pts");
        TextView switchButton=button(toggle,634,549,371,74,showChoices?0xff078979:BASE,()->{
            showChoices=!showChoices;usedChoices|=showChoices;localize();question();
        },false);
        switchButton.setSelected(showChoices);
        button(tr("Pasar","Pass"),1018,549,202,74,BASE,()->answer(""),false);
    }
    void pause(Runnable resume){
        page(resume);title(tr("Pausa","Paused"));
        label(tr("Si sales, se pierde esta partida del modo ligero.","Leaving ends this game in lite mode."),89,188,1102,131,33,WHITE,true);
        button(tr("Seguir jugando","Keep playing"),155,388,461,90,PURPLE,resume,true);
        button(tr("Salir al menú","Exit to menu"),649,388,461,90,BASE,this::home,false);
    }
    static String fold(String s){
        return Normalizer.normalize(s.toLowerCase(Locale.ROOT),Normalizer.Form.NFD)
            .replaceAll("\\p{M}","").replaceAll("[^a-z0-9 ]"," ").replaceAll(" +"," ").trim();
    }
    static String norm(String s){
        return fold(s).replaceFirst("^(?:es |la respuesta es |creo que es |opcion |letra |mi respuesta es |the answer is |my answer is |it is |letter |option |answer )","")
            .replaceFirst("^(?:el |la |los |las |un |una |the |an |a )","");
    }
    static int pesos(String value){
        String s=norm(value.replaceAll("(?<=\\d)[,. ](?=\\d{3}(?:\\D|$))","").replaceFirst("[.,]00(?= pesos|$)",""))
            .replaceFirst("^(cuesta |son |vale |unos |it costs |about )","").replaceFirst(" (?:mexican )?(pesos?|mxn)( mexicanos)?$","");
        if(s.matches("[0-9]{1,6}"))return Integer.parseInt(s);
        List<String> units=Arrays.asList("cero uno dos tres cuatro cinco seis siete ocho nueve diez once doce trece catorce quince dieciseis diecisiete dieciocho diecinueve veinte veintiuno veintidos veintitres veinticuatro veinticinco veintiseis veintisiete veintiocho veintinueve".split(" "));
        List<String> tens=Arrays.asList("cero diez veinte treinta cuarenta cincuenta sesenta setenta ochenta noventa".split(" "));
        List<String> high=Arrays.asList("cero cien doscientos trescientos cuatrocientos quinientos seiscientos setecientos ochocientos novecientos".split(" "));
        List<String> enUnits=Arrays.asList("zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split(" "));
        List<String> enTens=Arrays.asList("zero ten twenty thirty forty fifty sixty seventy eighty ninety".split(" "));
        int thousands=0,p=0;
        for(String w:s.split(" ")){
            if(w.equals("y")||w.equals("and"))continue;
            if(w.equals("hundred")){p=Math.max(1,p)*100;continue;}
            if(w.equals("mil")||w.equals("thousand")){thousands=Math.max(1,p)*1000;p=0;continue;}
            if(w.equals("ciento"))w="cien";
            if(w.equals("veintiun"))w="veintiuno";
            if(w.equals("un"))w="uno";
            if(enUnits.contains(w))p+=enUnits.indexOf(w);
            else if(enTens.contains(w))p+=10*enTens.indexOf(w);
            else if(units.contains(w))p+=units.indexOf(w);
            else if(tens.contains(w))p+=10*tens.indexOf(w);
            else if(high.contains(w))p+=100*high.indexOf(w);
            else return -1;
        }
        return thousands+p;
    }
    static boolean matches(String v,String s){
        return !s.isEmpty() && (s.replace(" ","").equals(v.replace(" ","")) || (v.length()>3 && (s.equals(v+"s")||v.equals(s+"s"))));
    }
    static boolean accepts(JSONArray items,String s){
        if(items==null)return false;
        for(int i=0;i<items.length();i++){
            String v=norm(items.optString(i));
            if(matches(v,s))return true;
        }
        return false;
    }
    static int priceTolerance(int price){return price*PRICE_MARGIN/100;}
    static boolean retryMovie(int category,boolean stealing,int misses,String value){
        return category==4 && !stealing && !value.trim().isEmpty() && misses<MOVIE_HINT_AFTER;
    }
    boolean correct(String value){
        if(value.isEmpty())return false;
        if(cat==9)return songMatch(value,q.optString("a"),q.optString("q"),related);
        if(cat==1)return Math.abs(pesos(value)-q.optInt("a"))<=priceTolerance(q.optInt("a"));
        String s=norm(value);
        return matches(norm(q.optString("a")),s)||accepts(q.optJSONArray("alt"),s);
    }
    void confirm(String s){
        page(this::question);
        title(tr("Revisa tu respuesta","Review your answer"));
        String spoken=norm(s);
        String[] codes={"a ah primera first ay","b be ve segunda second bee","c ce se tercera third see","d de cuarta fourth dee"};
        boolean explicit=spoken.length()==1||!choices.stream().anyMatch(v->norm(v).equals(spoken));
        if(explicit)for(int i=0;i<choices.size();i++)if(Arrays.asList(codes[i].split(" ")).contains(spoken))s=choices.get(i);
        final String value=s;
        label(value,116,155,1048,191,49,GOLD,true);
        button(tr("Confirmar","Confirm"),175,399,451,88,0xff008768,()->answer(value),true);
        button(tr("Volver a la pregunta","Back to question"),652,399,451,88,BASE,this::question,false);
    }
    void answer(String value){
        if(cat==0){surveyAnswer(value);return;}
        boolean ok=correct(value);
        if(!ok && retryMovie(cat,steal,movieMisses,value)){
            movieMisses++;question();return;
        }
        if(!ok && !steal && n>1){
            steal=true;digits="";localize();
            page(()->pause(this::question));banner();
            label(tr("¡Oportunidad de robo!","Chance to steal!"),64,201,1152,112,55,GOLD,true);
            label(tr("Pasa el control a ","Pass the remote to ")+names[who()],64,315,1152,90,38,WHITE,true);
            button(tr("Intentar por ","Play for ")+pts()+tr(" puntos"," points"),369,469,542,86,PURPLE,this::question,true);
            return;
        }
        if(ok)scores[who()]+=pts();
        reveal(ok);
    }
    void reveal(boolean ok){
        page(()->pause(()->reveal(ok)));
        banner();
        label(ok?tr("¡Respuesta correcta!","Correct answer!"):tr("La respuesta era","The answer was"),64,201,1152,90,54,ok?MINT:GOLD,true);
        String solution=q.optString("a");
        if(cat==1)solution="$ "+solution+" MXN";
        label(solution,67,294,1146,100,43,WHITE,true);
        String explanation=q.optString("why","");
        if(cat==1){
            int price=q.optInt("a"),delta=priceTolerance(price);
            explanation="±"+PRICE_MARGIN+" % · "+tr("Se acepta de $","Accepted range $")+(price-delta)+tr(" a $"," to $")+(price+delta)+" MXN.";
        }
        label(explanation,92,403,1096,100,28,PALE,true);
        nextButton();
    }
    // Positions stay the same across translations. Offset 0 is the board owner.
    static final class Survey {
        final boolean[] found=new boolean[4];
        int count,strikes,offset;
        int lastHit=-1;
        String feedback="",result="";
        void answer(int id,boolean passed,int players){
            if(!result.isEmpty())return;
            if(id>=0 && !found[id]){
                found[id]=true;
                lastHit=id;count++;feedback="hit";
                if(offset>0)result="stolen";
                else if(count==found.length)result="complete";
                return;
            }
            feedback=passed?"passed":id>=0?"repeat":"miss";
            if(offset==0 && !passed){
                if(id>=0)return;
                if(++strikes<3)return;
            }
            if(++offset<players)return;
            offset=0;
            result=players==1?"lost":"held";
        }
    }
    int surveyIndex(String value){
        String s=norm(value);
        JSONArray groups=q.optJSONArray("groups");
        for(int i=0;i<groups.length();i++)if(accepts(groups.optJSONArray(i),s))return i;
        return -1;
    }
    void surveyAnswer(String value){
        if(!survey.result.isEmpty())return;
        int previous=survey.offset;
        survey.answer(surveyIndex(value),value.trim().isEmpty(),n);
        steal=survey.offset>0;
        if(!survey.result.isEmpty()){
            localize();
            if(!survey.result.equals("lost"))scores[who()]+=pts();
            surveyReveal();return;
        }
        if(previous!=survey.offset){
            localize();surveyPass();return;
        }
        if(survey.feedback.equals("hit")){
            List<Integer> remaining=new ArrayList<>();
            for(int i=0;i<4;i++)if(!survey.found[i])remaining.add(i);
            group=remaining.get(new Random().nextInt(remaining.size()));
            Collections.shuffle(order);localize();
        }
        question();
    }
    void surveySlots(boolean reveal){
        boolean compact=showChoices&&!reveal;
        JSONArray groups=q.optJSONArray("groups");
        for(int i=0;i<4;i++){
            int x=60+(compact?i*293:i%2*590);
            int y=compact?282:(reveal?303:304)+i/2*103;
            boolean found=survey.found[i];
            boolean stolen=survey.result.equals("stolen")&&i==survey.lastHit;
            String value=found||reveal?groups.optJSONArray(i).optString(0):"•  •  •  •  •";
            TextView t=label((i+1)+"   ·   "+value,x,y,compact?281:570,compact?56:90,compact?25:34,found||reveal?WHITE:PALE,true);
            t.setPadding(px(8),px(2),px(8),px(2));
            t.setBackground(tile(found?0xff006c69:0xff352065,stolen));
        }
    }
    void surveyPrompt(){
        label(q.optString("q"),60,181,1160,showChoices?61:72,37,WHITE,true);
        String info=steal?tr("Un intento para robar todo","One guess to steal it all"):
            "Strikes "+survey.strikes+" / 3";
        if(!steal){
            if(survey.feedback.equals("repeat"))info+=tr("     ·     Ya está en el tablero","     ·     Already on the board");
            else if(survey.feedback.equals("miss"))info+=tr("     ·     ¡Strike! Sigue intentando","     ·     Strike! Try again");
            else if(survey.feedback.equals("hit"))info+=tr("     ·     ¡Bien! Sigue jugando","     ·     Correct! Keep going");
            else info+=tr("     ·     Descubre las cuatro respuestas","     ·     Find all four answers");
        }
        label(survey.count+" / 4     ·     "+info,60,showChoices?239:251,1160,42,26,GOLD,true);
        surveySlots(false);
    }
    void surveyPass(){
        page(()->pause(this::surveyPass));banner();
        String previous=names[(who()+n-1)%n];
        String reason=survey.feedback.equals("passed")?previous+tr(" pasó."," passed."):
            survey.offset==1?tr("Tres strikes para ","Three strikes for ")+previous+".":
            previous+tr(" no logró robar."," missed the steal.");
        label(tr("¡Turno de robo!","Chance to steal!"),64,201,1152,92,54,GOLD,true);
        label(reason+tr(" Pasa el control a "," Pass the remote to ")+names[who()]+".",64,295,1152,81,34,WHITE,true);
        label(tr("Robo ","Steal ")+survey.offset+" / "+(n-1)+tr("    ·    Un intento para acertar una respuesta oculta.","    ·    One guess to find a hidden answer."),60,382,1160,61,28,PALE,true);
        button(tr("Robar ","Steal ")+pts()+" pts",369,469,542,86,PURPLE,this::question,true);
    }
    void surveyReveal(){
        page(()->pause(this::surveyReveal));banner();
        String result=survey.result;
        String heading=result.equals("complete")?tr("¡Tablero completo!","Board complete!"):
            result.equals("stolen")?tr("¡Robo total!","You stole it all!"):
            result.equals("held")?tr("¡Nadie logró robar!","No one stole the board!"):tr("¡Buen intento!","Good try!");
        String message=result.equals("lost")?tr("Tablero incompleto. Sin puntos.","Incomplete board. No points."):
            (result.equals("held")?tr("Los puntos se quedan con ","The points stay with "):"")+names[who()]+"   +"+pts()+" pts";
        label(heading,60,182,1160,65,44,GOLD,true);
        label(message,60,247,1160,49,28,WHITE,true);
        surveySlots(true);nextButton();
    }
    static final String ABC="ABCDEFGHIJKLMNÑOPQRSTUVWXYZ";
    int spins,picks,guess,ballots;
    int[] votes;
    boolean marking,justSpun;
    final Set<Integer> marked=new LinkedHashSet<>();
    String picked="";
    static boolean sharedRound(int g){return g>=10&&g<=12;}
    int perRound(){return sharedRound(game)?1:n;}
    int total(){return rounds*perRound();}
    static char baseLetter(char c){
        return c=='Ñ'?c:Normalizer.normalize(""+c,Normalizer.Form.NFD).charAt(0);
    }
    static String mask(String text,String picked){
        StringBuilder out=new StringBuilder();
        for(char c:text.toUpperCase(Locale.ROOT).toCharArray()){
            char k=baseLetter(c);
            if(c==' ')out.append("    ");
            else out.append(ABC.indexOf(k)<0||picked.indexOf(k)>=0?c:'＿');
        }
        return out.toString();
    }
    String puzzle(){return mask(q.optString("a"),picked);}
    void spinner(){
        String phrase=puzzle();
        if(!showChoices){
            img("art/g7",83,225,220,220);
            if(justSpun&&motion)root.getChildAt(root.getChildCount()-1).animate().rotation(1080).setDuration(950).start();
            justSpun=false;
        }
        int x=showChoices?60:330,w=showChoices?1160:880;
        label(q.optString("q")+"    ·    "+tr("Giros","Spins")+" "+spins+(picked.isEmpty()?"":"    ·    "+picked),x,185,w,42,27,GOLD,true);
        label(phrase,x,228,w,showChoices?103:158,43,WHITE,true).setLetterSpacing(.065f);
        if(!showChoices&&phrase.contains("＿")&&(picks>0||spins>0)){
            String caption=picks>0?tr("Elegir letra","Choose letter")+"   ·   "+picks:tr("Girar la ruleta","Spin the wheel");
            button(caption,505,414,530,84,PINK,()->{
                if(picks>0){chooseLetter("");return;}
                spins--;picks=1+new Random().nextInt(3);justSpun=true;question();
            },true);
        }
    }
    void chooseLetter(String note){
        page(this::question);banner();
        label(puzzle(),69,186,1142,122,39,WHITE,true).setLetterSpacing(.06f);
        label(note+"   "+tr("Letras por elegir · ","Letters left · ")+picks,60,309,1160,54,29,GOLD,true);
        boolean first=true;
        for(int i=0;i<ABC.length();i++){
            String c=ABC.substring(i,i+1);
            int x=72+(i%9)*128,y=375+(i/9)*83;
            if(picked.contains(c)){label(c,x,y,112,71,29,0x77ffffff,true);continue;}
            button(c,x,y,112,71,BASE,()->{
                picked+=c;picks--;
                int count=0;
                for(char ch:q.optString("a").toUpperCase(Locale.ROOT).toCharArray())if(baseLetter(ch)==c.charAt(0))count++;
                String result=c+"  ·  "+count+tr(" en el tablero"," on the board");
                if(picks>0&&puzzle().contains("＿"))chooseLetter(result);
                else {question();note(result);}
            },first);
            first=false;
        }
    }
    void song(){
        label(q.optString("title")+"   ·   "+tr("Completa ","Add ")+q.optString("a").split(" ").length+tr(" palabras   ·   Basta con 80 %"," words   ·   80% is enough"),59,188,1160,58,30,GOLD,true);
        label(q.optString("q"),60,247,1160,showChoices?92:149,42,WHITE,true);
        if(!showChoices)button(tr("Ya canté · revisar","I sang it · check"),370,426,540,80,PINK,this::judgeSong,true);
    }
    void judgeSong(){
        page(()->pause(this::judgeSong));banner();
        label(q.optString("q"),72,188,1136,93,33,PALE,true);
        label(q.optString("a"),72,284,1136,130,46,GOLD,true);
        label(tr("Acepten una versión parecida al 80 % o más.","Accept versions that match at least 80%."),60,422,1160,58,25,PALE,true);
        button(tr("Acertó","Correct"),150,505,473,81,0xff008768,()->{scores[who()]+=pts();reveal(true);},true);
        button(tr("Falló","Missed"),650,505,473,81,BASE,()->reveal(false),false);
    }
    void countdown(){
        page(this::question);
        final FrameLayout screen=root;
        label(q.optString("q"),70,90,1140,160,45,WHITE,true);
        TextView count=label("3",100,255,1080,201,114,GOLD,true);
        button(tr("Cancelar","Cancel"),440,515,400,77,BASE,this::question,true);
        for(int i=1;i<=4;i++){
            final int left=3-i;
            screen.postDelayed(()->{
                if(root!=screen||a.isFinishing()||a.isDestroyed())return;
                if(left>=0)count.setText(left==0?tr("¡Señalen!","Point!"):""+left);
                else {marking=true;question();}
            },1000L*i);
        }
    }
    static boolean majority(int vote,int b,int total){
        return vote==0?total-b>=b:b>=total-b;
    }
    void castVote(int vote){
        votes[who()]=vote;
        if(++ballots<n){localize();question();return;}
        int b=0;
        for(int v:votes)b+=v;
        for(int i=0;i<n;i++)if(majority(votes[i],b,n))marked.add(i);
        ballots=0;localize();
        socialEnd("A · "+(n-b)+"     "+q.optString("q")+"\nB · "+b+"     "+q.optString("b"),false);
    }
    void choosePerson(int id){
        if(cat==13&&!marking){guess=id;marking=true;question();return;}
        if(!marked.add(id))marked.remove(id);
        question();
    }
    void social(){
        if(cat==12){
            label(tr("Elige y pasa el control","Choose and pass the remote")+"   ·   "+(ballots+1)+" / "+n,60,207,1160,63,31,PALE,true);
            button("A\n"+q.optString("q"),60,281,565,202,0xff1657a8,()->castVote(0),true);
            button("B\n"+q.optString("b"),655,281,565,202,PINK,()->castVote(1),false);
        }else{
            label(q.optString("q"),66,182,1148,112,38,WHITE,true);
            if(cat!=13&&!marking){
                label(cat==10?tr("Al terminar la cuenta señalen a alguien a la vez.","When time is up, point at the same time."):
                    tr("Por turnos, inventen la mejor excusa en voz alta.","Take turns making up your best excuse out loud."),65,306,1150,85,31,PALE,true);
                button(cat==10?tr("Iniciar cuenta","Start countdown"):tr("Elegir ganadores","Pick winners"),350,417,580,86,PINK,()->{
                    if(cat==10)countdown();else{marking=true;question();}
                },true);
            }else{
                String tip=cat!=13?tr("Marquen a quienes recibieron más votos.","Select everyone who got the most votes."):
                    marking?tr("Marquen a quienes lo admitan. Pueden pasar.","Select everyone who admits it. You can pass."):
                    tr("Adivina quién lo hizo o elige Nadie.","Guess who did it or pick Nobody.");
                label(tip,60,295,1160,43,25,GOLD,true);
                for(int i=0;i<n;i++){
                    final int id=i;
                    boolean selected=marked.contains(i);
                    button((selected?"✓  ":"")+names[i],60+(i%4)*293,345+(i/4)*66,280,58,selected?0xff008477:BASE,()->choosePerson(id),i==0);
                }
                if(cat==13)button(tr("Nadie","Nobody"),60,555,325,64,BASE,()->{
                    if(marking){marked.clear();socialEnd("",false);}else choosePerson(-1);
                },false);
                if(marking)button(tr("Confirmar","Confirm"),418,555,430,64,PURPLE,()->{
                    if(marked.isEmpty())note(tr("Elige a alguien primero.","Pick someone first."));
                    else socialEnd("",false);
                },false);
            }
        }
        button(tr("Pasar","Pass"),880,555,340,64,BASE,()->socialEnd("",true),false);
    }
    void socialEnd(String tally,boolean skip){
        ballots=0;localize();
        if(skip)marked.clear();
        else if(cat==13){
            boolean yes=guess<0?marked.isEmpty():marked.contains(guess);
            marked.clear();guess=-2;if(yes)marked.add(who());
        }
        ArrayList<String> won=new ArrayList<>();
        for(int i:marked){scores[i]+=pts();won.add(names[i]);}
        marked.clear();
        String heading=skip?tr("Reto omitido","Skipped"):won.isEmpty()?tr("¡Buen intento!","Good try!"):
            cat==13?tr("¡Adivinaste!","You guessed it!"):tr("¡Puntos para la familia!","Points for the family!");
        socialResult(heading,tally,String.join("   ·   ",won));
    }
    void socialResult(String heading,String tally,String namesList){
        page(()->pause(()->socialResult(heading,tally,namesList)));banner();
        label(heading,60,188,1160,90,47,GOLD,true);
        label(tally,68,278,1144,102,28,PALE,true);
        if(!namesList.isEmpty())label(namesList+"   +"+pts()+" pts",68,381,1144,130,34,MINT,true);
        nextButton();
    }
    void nextButton(){
        button(turn+1==total()?tr("Ver resultados","View results"):cat==0?tr("Siguiente tablero","Next board"):tr("Siguiente","Next turn"),389,524,502,86,PURPLE,()->{
            if(++turn==total())finish();else next();
        },true);
    }
    void finish(){
        playing=false;
        SharedPreferences.Editor edit=prefs.edit();
        int best=0;for(int v:scores)best=Math.max(v,best);
        ArrayList<String> winners=new ArrayList<>();
        for(int i=0;i<n;i++){
            String key="pts"+mode+"."+names[i];edit.putInt(key,prefs.getInt(key,0)+scores[i]);
            if(scores[i]==best)winners.add(names[i]);
        }
        edit.apply();
        page(this::home);
        title(mode==2?(best>=goal()?"¡Meta alcanzada!":"¡Buen intento!"):(best>0?(winners.size()>2?"¡Empate con "+best+" puntos!":"¡Felicidades, "+String.join(" y ",winners)+"!"):"¡A practicar!"));
        for(int i=0;i<n;i++){
            int cols=n>6?4:3,x=58+(i%cols)*(n>6?294:395),y=123+i/cols*(n>6?122:174);
            label(names[i]+"\n"+scores[i]+" puntos",x,y,n>6?278:372,n>6?108:146,31,WHITE,true).setBackground(tile(COLOR[colors[i]],false));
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
        for(int i=0;i<Math.min(12,keys.size());i++){
            String key=keys.get(i);
            label((i+1)+"   ·   "+key.substring(prefix.length())+"       "+all.get(key)+" puntos",keys.size()>6?60+(i/6)*590:215,208+i%6*56,keys.size()>6?566:850,54,29,i==0?GOLD:WHITE,true);
        }
        button("Volver a los juegos",388,564,504,71,PURPLE,this::home,true);
    }
}
