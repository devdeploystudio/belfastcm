// Las obras y las fotos de la secuencia del inicio salen de lo que se edita en el
// panel (/admin): src/content/obras/*.yaml y src/content/config/inicio-slogan.yaml.
// Este archivo mantiene la misma forma de siempre (obras, fotos, ESTADOS) para
// que las páginas no tengan que cambiar.
import { getCollection } from "astro:content";
import { degular } from "../lib/degular";
import { cfg } from "../lib/contenido";

const fichaCfg = await cfg("obrasFicha");
const slogan = await cfg("inicioSlogan");

export const ESTADOS = {
  finalizada: fichaCfg.estadoFinalizada,
  "en-proceso": fichaCfg.estadoEnProceso,
};

// "forma" recorta la foto en la página de la obra: "c" cuadrada, "m" apaisada
// suave (4:3). Sin forma, vertical 4:5 u horizontal 3:2 según la foto.
const FORMAS = { cuadrada: "c", apaisada: "m" };

// Las fotos de la secuencia que acompaña al slogan del inicio (verticales).
export const fotos = slogan.fotos.map((f) => ({
  src: f.foto,
  alt: f.alt || "Foto de una obra de Belfast",
  bn: f.bn,
}));

// Las obras, en el orden que se arrastra en el panel (campo "orden"). Una obra
// nueva queda con el número que le toque; el panel lo renumera al reordenar.
// `nombreHtml` es el nombre listo para Degular (la fuente demo no trae tildes: se
// dibujan aparte, ver src/lib/degular.ts); se usa con set:html en los títulos.
const entradas = await getCollection("obras");

export const obras = entradas
  .sort((a, b) => a.data.orden - b.data.orden)
  .map((e) => {
    const d = e.data;
    return {
      slug: e.id,
      nombre: d.nombre,
      descripcion: d.descripcion,
      ubicacion: d.ubicacion,
      anio: d.anio,
      estado: d.estado,
      estudio: d.estudio,
      trabajo: d.trabajo || fichaCfg.trabajoPorDefecto,
      nombreHtml: degular(d.nombre),
      src: d.principal,
      alt: d.principalAlt || `Foto principal de la obra ${d.nombre}`,
      bn: d.principalBn,
      bnFicha: d.principalBnFicha,
      galeria: d.galeria.map((f) =>
        f.tipo === "video"
          ? { video: f.video, alt: f.alt || `Video de la obra ${d.nombre}`, bn: f.bn }
          : {
              src: f.foto,
              alt: f.alt || `Foto de la obra ${d.nombre}`,
              forma: FORMAS[f.forma],
              bn: f.bn,
            },
      ),
    };
  });
