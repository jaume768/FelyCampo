// lookCita.js
//
// «Pedir cita para este look» (ficha de un look de Atelier → formulario de
// cita): el look viaja en la URL como ?look=<seccion>/<slug>
// (p. ej. ?look=fiesta/look-1-26-opaline) y se resuelve SIEMPRE en el
// servidor contra el catálogo publicado — en la página del formulario
// (para enseñarlo) y otra vez en /api/cita (para el email al equipo). Así
// nadie puede inventarse un look por la URL, y el equipo sabe qué look
// interesa a quién también cuando la clienta pide cita directamente (no
// solo con «Contacta con nosotros», ver ModalSolicitudAtelier.jsx).
// Solo servidor: lee los catálogos completos.

import { buscarProductoFiesta } from '@/lib/catalogoFiesta';
import { buscarProductoNovia } from '@/lib/catalogoNovias';
import { sinNumeroColeccion } from '@/lib/nombreColeccion';
import { slugify } from '@/lib/slugify';

const BUSCAR = { fiesta: buscarProductoFiesta, novias: buscarProductoNovia };

// "fiesta/look-1-26-opaline" → { seccion, slug, nombre, imagen, ruta } o
// null si no es un look publicado y visible. Un look renombrado (slug
// antiguo) se resuelve al actual.
export function lookParaCita(valor) {
  const [seccion, slug, ...resto] = String(valor || '').trim().split('/');
  if (!BUSCAR[seccion] || !slug || resto.length) return null;
  const { producto, oculto } = BUSCAR[seccion](slug);
  if (!producto || oculto) return null;
  const slugActual = slugify(producto.nombre);
  return {
    seccion,
    slug: slugActual,
    nombre: sinNumeroColeccion(producto.nombre),
    imagen: producto.imagen || producto.imagenes?.[0] || '',
    ruta: `/atelier/${seccion}/${slugActual}`,
  };
}
