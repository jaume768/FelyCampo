/* ============================================================
   RESERVAR CITA — ATELIER — Fely Campo. Ruta: /visita-fely-campo/cita
   El formulario es FormularioCita.jsx (cliente). Esta parte (servidor)
   solo resuelve ?look=<seccion>/<slug> — «Pedir cita para este look»
   desde la ficha de un look — contra el catálogo publicado (ver
   lib/lookCita.js), para que el formulario lo enseñe y lo envíe con la
   solicitud. Un ?look= que no es un look publicado se ignora.
   ============================================================ */

import { setRequestLocale } from 'next-intl/server';
import { cargarContenido } from '@/lib/contenidoServidor';
import { lookParaCita } from '@/lib/lookCita';
import FormularioCita from './FormularioCita';

// Lee ?look= en el servidor: sin esto, falla en producción con
// DYNAMIC_SERVER_USAGE (ver CLAUDE.md).
export const dynamic = 'force-dynamic';

export default async function Pagina({ params, searchParams }) {
  const { locale } = await params;
  setRequestLocale(locale);
  await cargarContenido();
  const { look } = await searchParams;
  return <FormularioCita look={lookParaCita(look)} />;
}
