// ProcesoPasos.jsx

'use client';

/* ============================================================
   PROCESO EN PASOS — Fely Campo
   Un título corto y los pasos numerados (01, 02…) de cómo se trabaja
   con la clienta, en columnas en escritorio y apilados en mobile. Sin
   fotos ni iconos: número pequeño, título de bloque y una frase. Se usa
   en /atelier/novias (datos en lib/atelierEditorial.js, editables en el
   admin). Aparece con scroll (EnVista).
   Uso:
     <ProcesoPasos titulo="Cómo trabajamos"
       pasos={[{ titulo: 'Cita en el atelier', texto: 'Te escuchamos.' }, …]} />
   ============================================================ */

import { EnVista } from '../ui';
import styles from './ProcesoPasos.module.css';

function ProcesoPasos({ titulo, pasos = [] }) {
  const visibles = pasos.filter((paso) => paso.titulo);
  if (visibles.length === 0) return null;

  return (
    <EnVista as="section" className={styles.proceso}>
      {titulo && <h2 className={styles.titulo}>{titulo}</h2>}
      <ol className={styles.pasos}>
        {visibles.map((paso, indice) => (
          <li key={paso.titulo} className={styles.paso}>
            <span className={styles.numero} aria-hidden="true">{String(indice + 1).padStart(2, '0')}</span>
            <h3 className={styles.pasoTitulo}>{paso.titulo}</h3>
            {paso.texto && <p className={styles.pasoTexto}>{paso.texto}</p>}
          </li>
        ))}
      </ol>
    </EnVista>
  );
}

export default ProcesoPasos;
