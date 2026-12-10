// PreguntasFrecuentes.jsx

'use client';

/* ============================================================
   PREGUNTAS FRECUENTES — Fely Campo
   Un título y las preguntas en el Acordeon del sistema (variante
   "grande"), centrado al ancho de un texto legible. Solo pinta las
   preguntas que tienen respuesta; sin ninguna, no pinta nada. Los datos
   estructurados (FAQPage) NO van aquí: los pone la página (servidor)
   con lo publicado — ver preguntasFrecuentes() en
   lib/datosEstructurados.js —, así la vista previa del admin nunca
   publica un borrador en el JSON-LD.
   Uso:
     <PreguntasFrecuentes titulo="Preguntas frecuentes"
       lista={[{ id, pregunta: '¿…?', respuesta: '…' }]} />
   ============================================================ */

import { Acordeon, EnVista } from '../ui';
import { FilaAcordeon } from '../ui/Acordeon';
import styles from './PreguntasFrecuentes.module.css';

export const conRespuesta = (lista = []) => lista.filter((item) => item.pregunta?.trim() && item.respuesta?.trim());

function PreguntasFrecuentes({ titulo, lista = [] }) {
  const visibles = conRespuesta(lista);
  if (visibles.length === 0) return null;

  return (
    <EnVista as="section" className={styles.preguntas}>
      {titulo && <h2 className={styles.titulo}>{titulo}</h2>}
      <div className={styles.lista}>
        <Acordeon grande>
          {visibles.map((item) => (
            <FilaAcordeon key={item.id} titulo={item.pregunta}>
              <p className={styles.respuesta}>{item.respuesta}</p>
            </FilaAcordeon>
          ))}
        </Acordeon>
      </div>
    </EnVista>
  );
}

export default PreguntasFrecuentes;
