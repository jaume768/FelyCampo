// AteliersCita.jsx
//
// Tres columnas pegadas (Salamanca, Madrid, Oviedo) justo encima de la
// banda PedirCita (que va pegada al footer): cada una con la foto de su
// atelier y debajo el rótulo "Atelier {ciudad} & Showroom", el CTA
// principal «Pedir cita en {ciudad}» (al formulario de cita con ese
// atelier ya elegido, ?ubicacion=<id>, ver visita-fely-campo/cita) y un
// enlace secundario «Conoce el atelier» a su ficha. La foto también
// lleva a la ficha (fuera del orden de tabulación: el enlace de texto ya
// lo cubre). Lo pinta [locale]/layout.js solo donde hay intención de
// visitar un atelier (ver conAteliersCitaEn).

import { getLocale } from 'next-intl/server';
import { obtenerPiezasComunes } from '@/lib/piezasComunes';
import { Boton, EnVista } from '../ui';
import { obtenerSede } from '@/lib/ateliers';
import { textoEn } from '@/lib/previa';
import styles from './AteliersCita.module.css';
import { atributosImagen } from '@/lib/imagenes';

// Foto = la del hero de su propia ficha (/atelier-fiesta/[id], ver
// src/datos/ateliers.js) salvo que la entrada traiga la suya (Madrid, a
// petición: su hero es vídeo).
// La foto de cada una: la de lib/piezasComunes.js (editable en el admin) o,
// si está vacía, la de portada de su atelier.
const ATELIERES_CITA = () => ['salamanca', 'madrid', 'oviedo'].map((id) => ({
  id,
  imagen: obtenerPiezasComunes().ateliersCita[id] || obtenerSede(id).heroMedio.src,
}));

// "separado" (opcional): más aire en blanco encima (ver .separado en el
// CSS) — en /atelier, para separar la sección de las fotos de arriba.
export default async function AteliersCita({ separado = false }) {
  const locale = await getLocale();
  const { ateliersCita } = obtenerPiezasComunes();

  return (
    <section className={`${styles.ateliersCita} ${separado ? styles.separado : ''}`}>
      {ATELIERES_CITA().map(({ id, imagen }) => {
        const ciudad = textoEn(obtenerSede(id).nombreCiudad, locale);
        const ficha = `/${locale}/atelier-fiesta/${id}`;
        return (
          <EnVista key={id} className={styles.atelierCita}>
            <a href={ficha} className={styles.atelierCitaFoto} tabIndex={-1} aria-hidden="true">
              <img {...atributosImagen(imagen, { sizes: '(max-width: 768px) 100vw, 33vw' })} alt="" className={styles.atelierCitaImagen} />
            </a>
            <div className={styles.atelierCitaContenido}>
              <p className={styles.atelierCitaTitulo}>
                Atelier {ciudad}
                {/* Salto solo en mobile — en escritorio el título va en una línea (ver .saltoMovil). */}
                {' '}<br className={styles.saltoMovil} />
                &amp; Showroom
              </p>
              <Boton
                variante="texto"
                href={`/${locale}/visita-fely-campo/cita?ubicacion=${id}`}
                className={styles.atelierCitaCta}
              >
                {`${textoEn(ateliersCita.boton, locale)} ${ciudad}`}
              </Boton>
              <a href={ficha} className={styles.atelierCitaFicha}>
                {textoEn(ateliersCita.enlaceFicha, locale)}
              </a>
            </div>
          </EnVista>
        );
      })}
    </section>
  );
}
