// Acceso al contenido editable desde el panel (/admin). Cada bloque de texto del
// sitio vive en un YAML de src/content/config/ y cada obra en src/content/obras/.
import { getEntry } from "astro:content";

/**
 * Lee un archivo de configuración. El nombre de la colección es también la key
 * de nivel superior del YAML (ver src/content.config.ts), por eso se repite.
 */
export async function cfg<T = any>(nombre: string): Promise<T> {
  const entrada = await getEntry(nombre as any, nombre as any);
  if (!entrada) throw new Error(`Falta el contenido "${nombre}" en src/content/config/`);
  return entrada.data as T;
}

/**
 * Reparte un texto en `n` renglones lo más parejos posible (por cantidad de
 * letras), cortando solo entre palabras. Lo usan las preguntas frecuentes, que se
 * muestran siempre en 3 renglones dentro del marco de paréntesis.
 */
export function repartir(texto: string, n = 3): string[] {
  const palabras = texto.trim().split(/\s+/).filter(Boolean);
  if (palabras.length <= n) return palabras.length ? palabras : [""];
  const largo = (a: number, b: number) => palabras.slice(a, b).join(" ").length;
  // dp[k][i]: menor "renglón más largo" al repartir las primeras i palabras en k renglones
  const INF = Infinity;
  const dp = Array.from({ length: n + 1 }, () => Array<number>(palabras.length + 1).fill(INF));
  const corte = Array.from({ length: n + 1 }, () => Array<number>(palabras.length + 1).fill(0));
  dp[0][0] = 0;
  for (let k = 1; k <= n; k++) {
    for (let i = k; i <= palabras.length; i++) {
      for (let j = k - 1; j < i; j++) {
        const v = Math.max(dp[k - 1][j], largo(j, i));
        // a igual máximo se prefiere el corte más tardío: renglones de arriba más largos
        if (v < dp[k][i] || (v === dp[k][i] && j > corte[k][i])) {
          dp[k][i] = v;
          corte[k][i] = j;
        }
      }
    }
  }
  const renglones: string[] = [];
  let fin = palabras.length;
  for (let k = n; k >= 1; k--) {
    const ini = corte[k][fin];
    renglones.unshift(palabras.slice(ini, fin).join(" "));
    fin = ini;
  }
  return renglones;
}
