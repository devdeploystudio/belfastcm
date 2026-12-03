import { defineCollection, z } from "astro:content";
import { glob, file } from "astro/loaders";

// El panel (Sveltia) guarda un campo opcional vacío como "" (string vacío), no
// como ausente, y "" no es una imagen/número válido: rompería el build ENTERO.
// Este helper trata "" como "ausente" ANTES de validar. Usarlo en TODO campo
// que en public/admin/config.yml tenga `required: false`.
const sinVacios = <T extends z.ZodType>(schema: T) =>
  z.preprocess((val) => (val === "" ? undefined : val), schema.optional());

// Archivos de configuración (uno por bloque visible del sitio). Cada YAML de
// src/content/config/ tiene UNA key de nivel superior que es el id de la
// entrada y es igual al nombre de la colección: se lee con
// getEntry(nombre, nombre). Ver src/lib/contenido.ts.
const unico = <S extends z.ZodType>(archivo: string, schema: S | ((c: { image: any }) => S)) =>
  defineCollection({
    loader: file(`./src/content/config/${archivo}.yaml`),
    schema: schema as any,
  });

const texto = z.string();
const cta = { titulo: texto, texto, boton: texto };

// ---------- Obras (una entrada por obra, se agregan/borran/ordenan desde el panel) ----------

const obras = defineCollection({
  loader: glob({ pattern: "*.yaml", base: "./src/content/obras" }),
  schema: ({ image }) =>
    z.object({
      nombre: texto,
      descripcion: texto,
      ubicacion: texto,
      anio: z.coerce.string(),
      estado: z.enum(["finalizada", "en-proceso"]),
      estudio: texto,
      trabajo: sinVacios(texto),
      principal: image(),
      principalAlt: sinVacios(texto),
      // "blanco y negro" de la foto principal: en las listas y en la página de la obra
      principalBn: z.boolean().default(true),
      principalBnFicha: z.boolean().default(false),
      galeria: z.array(
        z.discriminatedUnion("tipo", [
          z.object({
            tipo: z.literal("foto"),
            foto: image(),
            alt: sinVacios(texto),
            bn: z.boolean().default(false),
            forma: sinVacios(z.enum(["auto", "cuadrada", "apaisada"])),
          }),
          z.object({
            tipo: z.literal("video"),
            video: texto,
            alt: sinVacios(texto),
            bn: z.boolean().default(false),
          }),
        ]),
      ),
      orden: z.number(),
    }),
});

// ---------- Inicio ----------

// El video de fondo: uno horizontal (computadora) y, opcional, uno vertical (celular);
// cada uno con su foto fija (se ve mientras carga y si el video no se reproduce).
const inicioPortada = unico("inicio-portada", ({ image }) =>
  z.object({
    videoH: texto,
    videoV: sinVacios(texto),
    posterH: image(),
    posterV: sinVacios(image()),
    filtro: z.boolean().default(true),
    scroll: texto,
    tituloPagina: texto,
    descripcion: texto,
  }),
);

const inicioSlogan = unico("inicio-slogan", ({ image }) =>
  z.object({
    linea1: texto,
    linea2: texto,
    enlace: texto,
    fotos: z.array(z.object({ foto: image(), alt: sinVacios(texto), bn: z.boolean().default(true) })),
  }),
);

const inicioPresentacion = unico("inicio-presentacion", z.object({ titulo: texto, texto, boton: texto }));
// obrasInicio: las obras que se ven en la lista del inicio (siempre 6), en el orden
// guardado. Vacío o con menos de 6: se completa con las primeras obras de la lista.
const inicioObras = unico("inicio-obras", z.object({ titulo: texto, obrasInicio: z.array(z.string()).default([]) }));

// ---------- Obras (textos de las páginas) ----------

const obrasPagina = unico(
  "obras-pagina",
  z.object({
    tituloPagina: texto,
    descripcion: texto,
    titulo: texto,
    subtitulo: texto,
    texto,
    filtroTodas: texto,
    filtroFinalizadas: texto,
    filtroEnProceso: texto,
    vacio: texto,
    verObra: texto,
  }),
);

const obrasFicha = unico(
  "obras-ficha",
  z.object({
    volver: texto,
    etiquetaUbicacion: texto,
    etiquetaAnio: texto,
    etiquetaEstado: texto,
    etiquetaEstudio: texto,
    etiquetaTrabajo: texto,
    estadoFinalizada: texto,
    estadoEnProceso: texto,
    trabajoPorDefecto: texto,
    anterior: texto,
    siguiente: texto,
  }),
);

// ---------- Qué hacemos ----------

const queHacemosPresentacion = unico(
  "que-hacemos-presentacion",
  z.object({ tituloPagina: texto, descripcion: texto, titulo: texto, bajada: texto, intro: texto, introFin: texto }),
);
const queHacemosServicios = unico(
  "que-hacemos-servicios",
  z.object({
    servicios: z.array(
      z.object({
        titulo: texto,
        texto,
        etiquetas: sinVacios(z.array(z.object({ texto }))),
      }),
    ),
  }),
);
// Incluye el aviso para seguir las redes: aparece al llegar a este bloque.
const queHacemosFinal = unico("que-hacemos-final", z.object({ ...cta, popupEtiqueta: texto, popupTexto: texto, popupPie: texto }));

// ---------- Cómo trabajamos ----------

const comoPresentacion = unico(
  "como-presentacion",
  z.object({ tituloPagina: texto, descripcion: texto, titulo: texto, bajada: texto }),
);
const comoPasos = unico("como-pasos", z.object({ pasos: z.array(z.object({ titulo: texto, texto })) }));

// ---------- Nosotros ----------

const nosotrosPortada = unico(
  "nosotros-portada",
  z.object({ tituloPagina: texto, descripcion: texto, titulo: texto, boton: texto }),
);
const nosotrosSomos = unico(
  "nosotros-somos",
  z.object({ nombre: texto, bajada: texto, cifra: texto, parrafos: z.array(z.object({ texto })) }),
);
const nosotrosPilares = unico(
  "nosotros-pilares",
  z.object({
    titulo: texto,
    pilares: z.array(z.object({ nombre: texto, texto })),
    enlace: texto,
  }),
);

// ---------- Preguntas frecuentes ----------

const faqTextos = unico("faq-textos", z.object({ tituloPagina: texto, descripcion: texto, titulo: texto, aviso: texto, mapa: texto, elegirOtra: texto }));
const faqPreguntas = unico(
  "faq-preguntas",
  z.object({
    preguntas: z.array(z.object({ pregunta: texto, respuesta: texto, mostrarMapa: sinVacios(z.boolean()) })),
  }),
);

// ---------- Contacto ----------

const contactoPortada = unico(
  "contacto-portada",
  z.object({ tituloPagina: texto, descripcion: texto, linea1: texto, linea2: texto, bajada: texto, intro: texto, introFin: texto }),
);
const contactoFormulario = unico("contacto-formulario", ({ image }) =>
  z.object({
    foto: image(),
    fotoAlt: sinVacios(texto),
    fotoBn: z.boolean().default(false),
    boton: texto,
    enviadoTitulo: texto,
    enviadoTexto: texto,
    etiquetaWhatsapp: texto,
    etiquetaCorreo: texto,
  }),
);

// ---------- General ----------

const generalContacto = unico(
  "general-contacto",
  z.object({
    telefono: texto,
    whatsapp: texto,
    correo: texto,
    calle: texto,
    localidad: texto,
    provincia: texto,
    mapaBusqueda: texto,
    instagram: texto,
    linkedin: texto,
    facebook: texto,
  }),
);
const generalMenu = unico(
  "general-menu",
  z.object({
    inicio: texto,
    obras: texto,
    queHacemos: texto,
    comoTrabajamos: texto,
    nosotros: texto,
    preguntas: texto,
    contacto: texto,
    abrir: texto,
    cerrar: texto,
  }),
);
const inicioFinal = unico("inicio-final", z.object(cta));
const obrasFinal = unico("obras-final", z.object(cta));
const obrasFichaFinal = unico("obras-ficha-final", z.object(cta));
const comoFinal = unico("como-final", z.object(cta));
const faqFinal = unico("faq-final", z.object(cta));
const general404 = unico("general-404", z.object({ tituloPagina: texto, descripcion: texto, titulo: texto, boton: texto }));

export const collections = {
  obras,
  inicioPortada,
  inicioSlogan,
  inicioPresentacion,
  inicioObras,
  obrasPagina,
  obrasFicha,
  queHacemosPresentacion,
  queHacemosServicios,
  queHacemosFinal,
  comoPresentacion,
  comoPasos,
  nosotrosPortada,
  nosotrosSomos,
  nosotrosPilares,
  faqTextos,
  faqPreguntas,
  contactoPortada,
  contactoFormulario,
  generalContacto,
  generalMenu,
  inicioFinal,
  obrasFinal,
  obrasFichaFinal,
  comoFinal,
  faqFinal,
  general404,
};
