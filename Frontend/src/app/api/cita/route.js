// POST /api/cita — solicitud de cita en atelier (formulario de
// /visita-fely-campo/cita). Valida los datos y envía dos emails por el
// SMTP del backend (ver lib/emailFormularios.js):
//   1. Confirmación a la clienta, en su idioma.
//   2. Aviso al equipo (un único email, CITA_EMAIL_EQUIPO, para los tres
//      ateliers — el atelier elegido va en el asunto y en la tabla), con
//      "Responder" apuntando a la clienta.
// Si falla el aviso al equipo, responde error y el formulario lo enseña
// (no se registra la conversión) — ver el detalle al final de POST.
// Envío y variables de entorno: ver lib/emailFormularios.js
// (compartido con /api/consulta-vestido).
// "look" (opcional, ?look= de «Pedir cita para este look»): se vuelve a
// resolver aquí contra el catálogo (lib/lookCita.js) — el equipo recibe el
// nombre y el enlace a la ficha, y va también en el asunto.

import { ATELIERES_CITA, TIPOS_CITA } from '@/lib/citaAtelier';
import { lookParaCita } from '@/lib/lookCita';
import { cargarContenido } from '@/lib/contenidoServidor';
import { SITE_URL } from '@/lib/seo';
import {
  EMAIL_VALIDO, destinatariosEquipo, enviarEmail, escapar, tabla, texto,
} from '@/lib/emailFormularios';
import { guardarEnBackend } from '@/lib/backendInterno';

const ORIGEN = 'api/cita';

// Fecha del evento "AAAA-MM" (solo mes y año) válida y no pasada — el
// mes actual cuenta como válido.
function fechaValida(fecha) {
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(fecha)) return false;
  return fecha >= new Date().toISOString().slice(0, 7);
}

// "junio de 2027" / "June 2027".
function fechaLegible(fecha, locale) {
  return new Date(`${fecha}-15T12:00:00Z`).toLocaleDateString(locale === 'en' ? 'en-GB' : 'es-ES', {
    month: 'long', year: 'numeric', timeZone: 'UTC',
  });
}

const TEXTOS_CLIENTA = {
  es: {
    asunto: 'Hemos recibido tu solicitud de cita — Fely Campo',
    saludo: (nombre) => `Hola ${nombre},`,
    cuerpo: (tipo, atelier) => `Gracias por pedir tu cita${tipo ? ` de ${tipo === 'novia' ? 'novia' : 'invitada'}` : ''} en Fely Campo ${atelier}. Nuestro equipo te escribirá en breve para concretar el día y la hora.`,
    resumen: 'Estos son los datos que nos has enviado:',
    firma: 'Un abrazo,<br>El equipo de Fely Campo',
    etiquetas: { look: 'Look', tipo: 'Tipo de cita', atelier: 'Atelier', fecha: 'Fecha del evento', telefono: 'Teléfono', mensaje: 'Mensaje' },
    tipos: { novia: 'Novia', invitada: 'Invitada' },
  },
  en: {
    asunto: 'We have received your appointment request — Fely Campo',
    saludo: (nombre) => `Hello ${nombre},`,
    cuerpo: (tipo, atelier) => `Thank you for requesting ${tipo ? `a ${tipo === 'novia' ? 'bridal' : 'guest'} appointment` : 'an appointment'} at Fely Campo ${atelier}. Our team will be in touch shortly to arrange the day and time.`,
    resumen: 'These are the details you sent us:',
    firma: 'Warm regards,<br>The Fely Campo team',
    etiquetas: { look: 'Look', tipo: 'Appointment type', atelier: 'Atelier', fecha: 'Event date', telefono: 'Phone', mensaje: 'Message' },
    tipos: { novia: 'Bride', invitada: 'Guest' },
  },
};

// El look se busca en el catálogo publicado, que está en la base de datos:
// hace falta cargar el contenido antes. Si la API no responde, la cita se
// envía igual, sin el look (mejor eso que perder la solicitud).
async function lookDeLaCita(valor) {
  const look = texto(valor, 160);
  if (!look) return null;
  try {
    await cargarContenido();
    return lookParaCita(look);
  } catch {
    return null;
  }
}

export async function POST(request) {
  let datos;
  try {
    datos = await request.json();
  } catch {
    return Response.json({ ok: false, error: 'json' }, { status: 400 });
  }

  // Campo trampa para bots (oculto en el formulario): si viene relleno,
  // se responde OK sin enviar nada.
  if (texto(datos.web)) return Response.json({ ok: true });

  const locale = datos.locale === 'en' ? 'en' : 'es';
  const solicitud = {
    // Opcional: el formulario ya no pregunta si es de novia o invitada.
    tipo: TIPOS_CITA.includes(datos.tipo) ? datos.tipo : null,
    atelier: ATELIERES_CITA.find((atelier) => atelier.id === datos.ubicacion)?.nombre || '',
    fechaEvento: texto(datos.fechaEvento, 7),
    nombre: texto(datos.nombreCompleto, 120),
    email: texto(datos.email, 160),
    telefono: texto(datos.telefono, 40),
    mensaje: texto(datos.mensaje, 2000),
    // null si no llega o no es un look publicado.
    look: await lookDeLaCita(datos.look),
  };

  const valido = solicitud.atelier && fechaValida(solicitud.fechaEvento)
    && solicitud.nombre && EMAIL_VALIDO.test(solicitud.email) && solicitud.telefono && datos.aceptaLegal === true;
  if (!valido) return Response.json({ ok: false, error: 'datos' }, { status: 422 });

  // Se guarda para la bandeja del panel (/admin/consultas) ANTES de los
  // emails: si el backend dice que hay demasiados envíos desde esta IP,
  // no se manda nada.
  const guardado = await guardarEnBackend('citas', {
    nombre: solicitud.nombre,
    email: solicitud.email,
    telefono: solicitud.telefono,
    // La bandeja del panel no tiene campo de look: va delante del mensaje.
    mensaje: solicitud.look
      ? `Look: ${solicitud.look.nombre} (${SITE_URL}/es${solicitud.look.ruta})${solicitud.mensaje ? `

${solicitud.mensaje}` : ''}`
      : solicitud.mensaje,
    idioma: locale,
    acepta_legal: true,
    tipo: solicitud.tipo || '',
    atelier: datos.ubicacion,
    fecha_evento: solicitud.fechaEvento,
  }, request);
  if (guardado.status === 429) return Response.json({ ok: false, error: 'ritmo' }, { status: 429 });

  const t = TEXTOS_CLIENTA[locale];
  const filasResumen = [
    ...(solicitud.look ? [[t.etiquetas.look, solicitud.look.nombre]] : []),
    ...(solicitud.tipo ? [[t.etiquetas.tipo, t.tipos[solicitud.tipo]]] : []),
    [t.etiquetas.atelier, solicitud.atelier],
    [t.etiquetas.fecha, fechaLegible(solicitud.fechaEvento, locale)],
    [t.etiquetas.telefono, solicitud.telefono],
    ...(solicitud.mensaje ? [[t.etiquetas.mensaje, solicitud.mensaje]] : []),
  ];

  const emailClienta = {
    to: [solicitud.email],
    subject: t.asunto,
    html: `<div style="font-family:Arial,sans-serif;font-size:15px;color:#111;line-height:1.6">
<p>${escapar(t.saludo(solicitud.nombre))}</p>
<p>${escapar(t.cuerpo(solicitud.tipo, solicitud.atelier))}</p>
<p>${escapar(t.resumen)}</p>${tabla(filasResumen)}
<p>${t.firma}</p></div>`,
  };

  const tipoEs = solicitud.tipo ? (solicitud.tipo === 'novia' ? 'NOVIA' : 'INVITADA') : '';
  const emailEquipo = {
    to: destinatariosEquipo(),
    reply_to: solicitud.email,
    subject: `Nueva cita ${tipoEs ? `${tipoEs} ` : ''}${solicitud.atelier}${solicitud.look ? ` — ${solicitud.look.nombre}` : ''} — ${solicitud.nombre} (evento ${fechaLegible(solicitud.fechaEvento, 'es')})`,
    html: `<div style="font-family:Arial,sans-serif;font-size:15px;color:#111;line-height:1.6">
<p>Nueva solicitud de cita desde felycampo.com. Responde a este email para escribir directamente a la clienta.</p>${tabla([
      ...(solicitud.look ? [['Look', `${solicitud.look.nombre} — ${SITE_URL}/es${solicitud.look.ruta}`]] : []),
      ...(tipoEs ? [['Tipo', tipoEs]] : []),
      ['Atelier', solicitud.atelier],
      ['Fecha del evento', fechaLegible(solicitud.fechaEvento, 'es')],
      ['Nombre', solicitud.nombre],
      ['Email', solicitud.email],
      ['Teléfono', solicitud.telefono],
      ['Idioma', locale.toUpperCase()],
      ['Mensaje', solicitud.mensaje || '—'],
    ])}</div>`,
  };

  // Primero el aviso al equipo: es el que no se puede perder. Si falla,
  // error y la clienta puede reintentar. Si falla solo la confirmación a
  // la clienta, la solicitud ya está en manos del equipo — se da por
  // buena (reintentar duplicaría el aviso) y queda en el log.
  try {
    await enviarEmail(emailEquipo, ORIGEN);
  } catch (error) {
    console.error('[api/cita] Error enviando el aviso al equipo:', error);
    // Si está guardada, el equipo la verá en el panel: para la clienta,
    // enviada. Solo es un error si no ha llegado por ninguno de los dos.
    if (!guardado.ok) return Response.json({ ok: false, error: 'envio' }, { status: 502 });
  }

  try {
    await enviarEmail(emailClienta, ORIGEN);
  } catch (error) {
    console.error('[api/cita] Aviso al equipo enviado, pero falló la confirmación a la clienta:', error);
  }

  return Response.json({ ok: true });
}
