// CtaCita.jsx

'use client';

/* ============================================================
   CTA DE CITA EN MITAD DE PÁGINA — Fely Campo
   Una frase y un enlace al formulario de cita, centrados, entre dos
   piezas de una página (p. ej. tras un bloque de /atelier/novias).
   Misma tipografía que la banda PedirCita (frase a --text-destacado,
   botón subrayado "texto" a --text-cta), pero en tinta sobre el fondo
   blanco de la página, sin foto. Aparece con scroll como el resto de
   bloques (EnVista).
   Uso:
     <CtaCita texto="Cada vestido empieza escuchándote."
              boton="Cuéntanos tu historia"
              href="/es/visita-fely-campo/cita" />
   ============================================================ */

import { Boton, EnVista } from '../ui';
import styles from './CtaCita.module.css';

function CtaCita({ texto, boton, href }) {
  if (!boton) return null;

  return (
    <EnVista as="section" className={styles.ctaCita}>
      {texto && <p className={styles.texto}>{texto}</p>}
      <Boton variante="texto" href={href} className={styles.boton}>{boton}</Boton>
    </EnVista>
  );
}

export default CtaCita;
