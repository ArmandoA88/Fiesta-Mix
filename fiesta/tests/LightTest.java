package mx.fiesta.sala;

// Run on the desktop JDK against the compiled classes and the Android SDK stubs.
public final class LightTest {
    public static void main(String[] args){
        String[] price = {"$1,899.00", "1,899 pesos", "MIL OCHOCIENTOS NOVENTA Y NUEVE PESOS", "noventa y dos", "Cuesta cien pesos", "trescientos dos", "dieciséis", "algo"};
        int[] expected = {1899,1899,1899,92,100,302,16,-1};
        for(int i=0;i<price.length;i++){
            int result = Ligero.pesos(price[i]);
            if(result!=expected[i])throw new AssertionError(price[i]+" = "+result);
        }
        if(!Ligero.norm("¡La respuesta es México!").equals("mexico"))throw new AssertionError();
        if(!Ligero.norm("Opción C").equals("c"))throw new AssertionError();
        System.out.println("Ligero: respuestas normalizadas y precios en español verificados.");
    }
}
