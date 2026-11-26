import * as Crypto from "expo-crypto";
import * as SecureStore from "expo-secure-store";

const CLAVE = "carmenu.dispositivo";
let enMemoria: string | null = null;

/**
 * Identificador anónimo y aleatorio de esta instalación. Se genera la primera vez que se abre
 * la app y se guarda de forma segura en el teléfono. La API solo guarda un hash.
 */
export async function idDispositivo(): Promise<string> {
  if (enMemoria) return enMemoria;
  let id = await SecureStore.getItemAsync(CLAVE);
  if (!id) {
    id = Crypto.randomUUID();
    await SecureStore.setItemAsync(CLAVE, id);
  }
  enMemoria = id;
  return id;
}
