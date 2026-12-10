// ClientasVosotras.jsx

/* ============================================================
   TIRA DE CLIENTAS — Fely Campo
   Prueba social con fotos reales de /atelier/vosotras, sin reseñas:
   un título ("Vosotras"), una tira de fotos y «Ver todas». Cada foto y
   el enlace llevan a Vosotras ya abierta en su pestaña
   (?categoria=invitadas|novias, ver GaleriaVosotras.jsx).
   Se usa al final de las fichas de look (Fiesta → invitadas, Novias →
   novias; ver FichaAtelierCuerpo.jsx) y en /atelier/novias.
   Las fotos salen solas de Vosotras (las portadas de las clientas
   publicadas, editables en Admin › Vosotras): nada que editar aquí.
   Llegan hechas en "portadas" (portadasClientas() de lib/vosotras.js,
   en el servidor): este componente también se pinta en el navegador,
   donde el documento «vosotras» no está cargado.
   Selección: hasta "cuantas", mezcladas con una semilla (el look o la
   página) — cada ficha enseña una mezcla distinta, pero siempre la
   misma para esa ficha: no cambia al recargar ni entre servidor y
   navegador.
   Aspecto: la tira de clientas de la home (CarruselClientas: fotos
   pegadas, 4 enteras + 1/4 de la 5.ª asomando; en mobile, 1 + un trozo).
   Uso:
     <ClientasVosotras categoria="invitadas" portadas={portadasClientas('invitadas')}
       semilla="look-1-26-opaline" locale="es"
       textos={{ titulo: 'Vosotras', verTodas: 'Ver todas', alt: '…' }} />
   ============================================================ */

import { Boton } from '../ui';
import { RUTA_WEB_VOSOTRAS } from '@/lib/vosotras';
import { atributosImagen } from '@/lib/imagenes';
import styles from './ClientasVosotras.module.css';

// Número pseudoaleatorio estable a partir de un texto (mulberry32 sobre un
// hash simple): la misma semilla da siempre la misma mezcla.
function generador(semilla) {
  let h = 2166136261;
  for (let i = 0; i < semilla.length; i += 1) h = Math.imul(h ^ semilla.charCodeAt(i), 16777619);
  return () => {
    h += 0x6D2B79F5;
    let t = h;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function mezclar(lista, semilla) {
  const azar = generador(semilla);
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i -= 1) {
    const j = Math.floor(azar() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

function ClientasVosotras({
  categoria, portadas = [], semilla = '', locale, textos, cuantas = 8,
}) {
  const fotos = mezclar(portadas, `${categoria}-${semilla}`).slice(0, cuantas);
  if (fotos.length === 0) return null;

  const href = `/${locale}${RUTA_WEB_VOSOTRAS}?categoria=${categoria}`;

  return (
    <section className={styles.clientas}>
      <h2 className={styles.titulo}>{textos.titulo}</h2>
      <div className={styles.pista}>
        {fotos.map((src) => (
          <a key={src} href={href} className={styles.item}>
            <img {...atributosImagen(src, { sizes: '(max-width: 768px) 80vw, 25vw' })} alt={textos.alt} className={styles.imagen} />
          </a>
        ))}
      </div>
      <div className={styles.verTodas}>
        <Boton variante="texto" href={href}>{textos.verTodas}</Boton>
      </div>
    </section>
  );
}

export default ClientasVosotras;
