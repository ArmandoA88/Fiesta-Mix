package mx.fiesta.sala;

// Run on the desktop JDK against the compiled classes and the Android SDK stubs.
public final class LightTest {
    static void testBoards(){
        for(int n=1;n<=12;n++){
            Ligero.Survey full=new Ligero.Survey();
            for(int i=0;i<4;i++){
                full.answer(i,false,n);
                if(full.count!=i+1||!full.found[i]||full.offset!=0)throw new AssertionError("Casilla");
                if(i<3&&!full.result.isEmpty())throw new AssertionError("Premio anticipado");
                full.answer(i,false,n);
                if(full.strikes!=0||full.count!=i+1)throw new AssertionError("Repetida");
            }
            if(!full.result.equals("complete"))throw new AssertionError("Tablero completo");
            for(int winner=0;winner<n;winner++){
                Ligero.Survey board=new Ligero.Survey();
                board.answer(2,false,n);board.answer(-1,false,n);
                board.answer(1,false,n);board.answer(-1,false,n);
                if(board.offset!=0||board.count!=2||board.strikes!=2)throw new AssertionError("Dos strikes");
                board.answer(-1,false,n);
                for(int pos=1;pos<n;pos++){
                    if(board.strikes!=3||board.offset!=pos||!board.result.isEmpty())throw new AssertionError("Turno de robo");
                    if(winner==pos){board.answer(3,false,n);break;}
                    board.answer(pos%3==1?1:-1,pos%3==2,n);
                }
                String outcome=winner>0?"stolen":n==1?"lost":"held";
                board.answer(0,false,n);
                if(board.offset!=winner||!board.result.equals(outcome)||board.count!=(winner>0?3:2))
                    throw new AssertionError("Cierre del tablero");
            }
            Ligero.Survey pass=new Ligero.Survey();
            for(int j=0;j<n;j++)pass.answer(-1,true,n);
            if(pass.strikes!=0||pass.offset!=0||!pass.result.equals(n==1?"lost":"held"))throw new AssertionError("Pasar");
        }
    }
    static void testFamily(){
        java.util.List<String> names=java.util.Arrays.asList("Armando","Arlette","César","Leonor","Gaby","Diana","Jesús","Angélica","Rubén","Jesse");
        String[] roster=new String[12];
        for(int i=0;i<12;i++)roster[i]="Jugador "+(i+1);
        if(Ligero.populate(roster,names,4)!=10||!java.util.Arrays.asList(roster).subList(0,10).equals(names))throw new AssertionError("Nombres");
        roster[0]="Luz";roster[2]="Cesar";
        if(Ligero.populate(roster,names,10)!=11||!"Luz".equals(roster[0])||!"Armando".equals(roster[10]))throw new AssertionError("Perfiles guardados");
        java.util.Map<String,java.util.Set<String>> synonyms=new java.util.HashMap<>();
        Ligero.addSynonyms(synonyms,"bonita linda hermosa");
        String phrase="una bonita estrella sobre mí";
        if(!Ligero.songMatch("una linda estrelIa sobre ti",phrase,"",synonyms)
          ||!Ligero.songMatch("mira una bonita estrella sobre",phrase,"mira",synonyms)
          ||!Ligero.songMatch("a b c d e f g h", "a b c d e f g h i j","",synonyms)
          ||Ligero.songMatch("una bonita estrella junto al",phrase,"",synonyms)
          ||Ligero.songMatch("","a b c d e","",synonyms))throw new AssertionError("Canciones al 80%");
    }
    public static void main(String[] args){
        testFamily();
        testBoards();
        String[] price = {"$1,899.00", "1,899 pesos", "MIL OCHOCIENTOS NOVENTA Y NUEVE PESOS", "noventa y dos", "Cuesta cien pesos", "trescientos dos", "dieciséis", "algo", "one thousand eight hundred and ninety-nine pesos", "forty six Mexican pesos"};
        int[] expected = {1899,1899,1899,92,100,302,16,-1,1899,46};
        for(int i=0;i<price.length;i++){
            int result = Ligero.pesos(price[i]);
            if(result!=expected[i])throw new AssertionError(price[i]+" = "+result);
        }
        if(!Ligero.norm("¡La respuesta es México!").equals("mexico"))throw new AssertionError();
        if(!Ligero.norm("Opción C").equals("c"))throw new AssertionError();
        if(Ligero.priceTolerance(100)!=15 || Ligero.priceTolerance(199)!=29 ||
                Ligero.priceTolerance(3)!=0)throw new AssertionError("Margen de precios");
        if(!Ligero.retryMovie(4,false,0,"A") || !Ligero.retryMovie(4,false,1,"B") ||
                Ligero.retryMovie(4,false,2,"C") || Ligero.retryMovie(4,false,0,"") ||
                Ligero.retryMovie(4,true,0,"D") || Ligero.retryMovie(6,false,0,"E"))
            throw new AssertionError("Intentos de cine");
        if(!Ligero.norm("The answer is Mexico").equals("mexico") || !Ligero.norm("Option D").equals("d"))throw new AssertionError();
        for(boolean steal:new boolean[]{false,true})for(boolean last:new boolean[]{false,true}){
            int base=(steal?5:10)*(last?2:1);
            if(Ligero.award(steal,last,true)!=base||Ligero.award(steal,last,false)!=base*2)throw new AssertionError();
        }
        if(Ligero.GAME.length!=15||Ligero.EN_GAME.length!=15||Ligero.COLOR.length!=15)throw new AssertionError("Catálogo");
        if(!Ligero.mask("Árbol, niño","AN").equals("Á＿＿＿＿,    N＿＿＿"))throw new AssertionError("Letras");
        if(!Ligero.mask("Año","Ñ").equals("＿Ñ＿"))throw new AssertionError("Eñe");
        if(!Ligero.sharedRound(12)||Ligero.sharedRound(13)||Ligero.sharedRound(14))throw new AssertionError("Rondas");
        for(int i=1;i<=12;i++)for(int b=0;b<=i;b++){
            if(Ligero.majority(0,b,i)!=(b<=i-b)||Ligero.majority(1,b,i)!=(b>=i-b))throw new AssertionError("Votos");
        }
        if(Ligero.DEFAULT.length!=12)throw new AssertionError();
        System.out.println("Ligero: tableros, robos de 1 a 12 perfiles, puntos y respuestas verificados.");
    }
}
