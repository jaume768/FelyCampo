// atelierEditorial.js
//
// La parte editorial (fotos y textos) de /atelier/novias, /atelier/fiesta y
// /pret-a-porter: lo comparten la web (NoviasContenido.jsx,
// FiestaContenido.jsx, PretAPorterCabecera.jsx) y el admin (pestaña «Página
// de la web» de Colección Novias, Colección Fiesta y Prêt-à-porter).
//
// PARA EL PROGRAMADOR: al conectar la base de datos, solo hay que cambiar
// obtenerEditorialNovias() / obtenerEditorialFiesta() /
// obtenerEditorialPretAPorter(). Ver
// docs/ADMIN.md.

import { contenido } from './contenido';

// Ids de página (Paginas.jsx) y de vista previa (?previa=<id>).
export const ID_PAGINA_NOVIAS = 'atelier-novias';
export const ID_PAGINA_FIESTA = 'atelier-fiesta';
export const ID_PAGINA_PRET_A_PORTER = 'pret-a-porter-pagina';

// Botón de cita opcional bajo un bloque de foto + texto (CtaCita.jsx):
// "texto" (la frase) y "boton" { es, en }. Vacío = no sale. Los bloques
// que no lo traen se completan vacíos, para que el admin pueda editarlo.
const ctaVacio = () => ({ texto: { es: '', en: '' }, boton: { es: '', en: '' } });

const completarCta = (cta) => ({
  texto: { ...ctaVacio().texto, ...cta?.texto },
  boton: { ...ctaVacio().boton, ...cta?.boton },
});

// Igual para "ctaGaleria": el botón de cita bajo la galería final.
function conCtaEnBloques(datos) {
  return {
    ...datos,
    ctaGaleria: completarCta(datos.ctaGaleria),
    bloques: datos.bloques.map((bloque) => ({
      ...bloque,
      cta: completarCta(bloque.cta),
    })),
  };
}

export function obtenerEditorialNovias() {
  return conCtaEnBloques(contenido('editorial-novias'));
}

export function obtenerEditorialFiesta() {
  return conCtaEnBloques(contenido('editorial-fiesta'));
}

// Lo que puede quedar vacío (para la vista previa, ver lib/previa.js
// completarCon): el botón de cita de cada bloque y el de la galería.
export function opcionalesEditorial(datos) {
  const rutasCta = (base) => ['texto', 'boton'].flatMap((campo) => (
    ['es', 'en'].map((idioma) => `${base}.${campo}.${idioma}`)
  ));
  return [
    ...datos.bloques.flatMap((_, indice) => rutasCta(`bloques.${indice}.cta`)),
    ...rutasCta('ctaGaleria'),
    // Una pregunta sin respuesta no sale en la web (ni en el JSON-LD).
    ...(datos.preguntas?.lista || []).flatMap((_, indice) => (
      ['es', 'en'].map((idioma) => `preguntas.lista.${indice}.respuesta.${idioma}`)
    )),
  ];
}

// Las preguntas en un idioma, como las piden PreguntasFrecuentes.jsx y
// preguntasFrecuentes() (JSON-LD): { id, pregunta, respuesta }. Sin caer
// al español en la respuesta: una pregunta sin respuesta en inglés no
// sale en inglés (mejor que una respuesta en otro idioma en el FAQPage).
export function preguntasEn(lista = [], locale = 'es') {
  return lista.map((item) => ({
    id: item.id,
    pregunta: (item.pregunta?.[locale] || '').trim(),
    respuesta: (item.respuesta?.[locale] || '').trim(),
  }));
}

// Una pregunta nueva, vacía (lista de Preguntas frecuentes).
export function nuevaPregunta() {
  return { id: `pregunta-${Date.now().toString(36)}`, pregunta: { es: '', en: '' }, respuesta: { es: '', en: '' } };
}

export function obtenerEditorialPretAPorter() {
  return contenido('editorial-pret-a-porter');
}

// /pret-a-porter: el carrusel de la portada y la descripción.
export function camposEditorialPretAPorter(datos) {
  return [
    {
      bloque: 'portada', nombre: 'las fotos de la portada', tipo: 'lista', valor: datos.portada, minimo: 1, mensaje: 'Añade al menos una foto a la portada.',
    },
    {
      bloque: 'descripcion', nombre: 'la descripción', tipo: 'texto', valor: datos.descripcion, requerido: true,
    },
  ];
}

// Un bloque de foto + texto nuevo, vacío (el id no cambia al moverlo).
export function nuevoBloqueEditorial() {
  return {
    id: `bloque-${Date.now().toString(36)}`, tipo: 'imagen', src: '', titulo: { es: '', en: '' }, texto: { es: '', en: '' }, cta: ctaVacio(),
  };
}

export const esVideoEditorial = (src) => /\.(mp4|webm|mov)(\?|#|$)/i.test(src || '') || /#video$/.test(src || '');

// Galería final → lo que espera RunwayBackstage: una foto es su ruta y un
// vídeo, { tipo: 'video', src }.
export function galeriaParaWeb(lista = []) {
  return lista.map((src) => (esVideoEditorial(src) ? { tipo: 'video', src } : src));
}

// Campos de la página (ver lib/camposPagina.js). Bloques del editor:
// portada, introduccion, [pestanas], cada bloque (por su id) y galeria.
export function camposEditorial(datos) {
  const campos = [
    {
      bloque: 'portada', nombre: 'la foto de portada', tipo: 'medio', valor: datos.hero.imagen, requerido: true,
    },
    {
      bloque: 'portada', nombre: 'la frase de la portada', tipo: 'texto', valor: datos.hero.subtitulo, requerido: true,
    },
    {
      bloque: 'introduccion', nombre: 'la introducción', tipo: 'texto', valor: datos.descripcion, requerido: true,
    },
  ];
  if (datos.pestanas) {
    campos.push(
      {
        bloque: 'pestanas', nombre: 'el nombre de la 1.ª pestaña', tipo: 'texto', valor: datos.pestanas.atelier, requerido: true,
      },
      {
        bloque: 'pestanas', nombre: 'el nombre de la 2.ª pestaña', tipo: 'texto', valor: datos.pestanas.colecciones, requerido: true,
      },
    );
  }
  datos.bloques.forEach((bloque, indice) => {
    const de = `del bloque ${indice + 1}`;
    campos.push(
      {
        bloque: bloque.id, nombre: `la foto o el vídeo ${de}`, tipo: 'medio', valor: bloque.src, requerido: true,
      },
      {
        bloque: bloque.id, nombre: `el título ${de}`, tipo: 'texto', valor: bloque.titulo, requerido: true,
      },
      {
        bloque: bloque.id, nombre: `el texto ${de}`, tipo: 'texto', valor: bloque.texto, requerido: true,
      },
      // Opcionales: solo avisan si falta la traducción de uno ya escrito.
      {
        bloque: bloque.id, nombre: `la frase del botón de cita ${de}`, tipo: 'texto', valor: bloque.cta?.texto, requerido: false,
      },
      {
        bloque: bloque.id, nombre: `el botón de cita ${de}`, tipo: 'texto', valor: bloque.cta?.boton, requerido: false,
      },
    );
  });
  if (datos.proceso) {
    campos.push({
      bloque: 'proceso', nombre: 'el título del proceso', tipo: 'texto', valor: datos.proceso.titulo, requerido: true,
    });
    datos.proceso.pasos.forEach((paso, indice) => {
      campos.push(
        {
          bloque: 'proceso', nombre: `el nombre del paso ${indice + 1}`, tipo: 'texto', valor: paso.titulo, requerido: true,
        },
        {
          bloque: 'proceso', nombre: `la frase del paso ${indice + 1}`, tipo: 'texto', valor: paso.texto, requerido: true,
        },
      );
    });
  }
  if (datos.preguntas) {
    campos.push({
      bloque: 'preguntas', nombre: 'el título de las preguntas frecuentes', tipo: 'texto', valor: datos.preguntas.titulo, requerido: true,
    });
    datos.preguntas.lista.forEach((pregunta, indice) => {
      campos.push(
        {
          bloque: 'preguntas', nombre: `la pregunta ${indice + 1}`, tipo: 'texto', valor: pregunta.pregunta, requerido: true,
        },
        // Opcional: sin respuesta, la pregunta no sale en la web.
        {
          bloque: 'preguntas', nombre: `la respuesta ${indice + 1}`, tipo: 'texto', valor: pregunta.respuesta, requerido: false,
        },
      );
    });
  }
  campos.push(
    {
      bloque: 'galeria', nombre: 'la frase del botón de cita de la galería', tipo: 'texto', valor: datos.ctaGaleria?.texto, requerido: false,
    },
    {
      bloque: 'galeria', nombre: 'el botón de cita de la galería', tipo: 'texto', valor: datos.ctaGaleria?.boton, requerido: false,
    },
  );
  return campos;
}
