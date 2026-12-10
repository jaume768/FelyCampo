'use client';

/* ============================================================
   /atelier/novias — lo que se ve, con vista previa — Fely Campo
   Portada, introducción, bloques de foto + texto en zigzag y galería
   editorial final. Pinta lo publicado o, con ?previa=atelier-novias desde
   el admin (Colección Novias › Página de la web), el borrador
   (usePrevia). Datos: lib/atelierEditorial.js.
   ============================================================ */

import { Fragment } from 'react';
import BarraPrevia from '@/components/layout/BarraPrevia';
import BloqueSeccion from '@/components/layout/BloqueSeccion';
import ClientasVosotras from '@/components/layout/ClientasVosotras';
import CtaCita from '@/components/layout/CtaCita';
import HeroPagina from '@/components/layout/HeroPagina';
import PreguntasFrecuentes from '@/components/layout/PreguntasFrecuentes';
import ProcesoPasos from '@/components/layout/ProcesoPasos';
import RunwayBackstage from '@/components/layout/RunwayBackstage';
import RunwayDescripcion from '@/components/layout/RunwayDescripcion';
import usePrevia from '@/components/layout/usePrevia';
import { ID_PAGINA_NOVIAS, galeriaParaWeb, preguntasEn } from '@/lib/atelierEditorial';
import { parrafosEn, textoEn } from '@/lib/previa';
import styles from './page.module.css';

// "titulo": [Atelier, Novias] (fijo, de messages). "alt": nombre de la sección.
function NoviasContenido({
  publicado, locale, titulo, alt, clientas,
}) {
  const { datos, enPrevia } = usePrevia(ID_PAGINA_NOVIAS, publicado);

  return (
    <>
      <HeroPagina
        imagen={datos.hero.imagen}
        alt={alt}
        titulo={titulo}
        subtitulo={textoEn(datos.hero.subtitulo, locale)}
      />

      <div className={styles.textoDescripcion}>
        <RunwayDescripcion texto={parrafosEn(datos.descripcion, locale)} />
      </div>

      {/* Cada bloque, con su botón de cita debajo si lo lleva (CtaCita). */}
      {datos.bloques.map((bloque, indice) => (
        <Fragment key={bloque.id}>
          <BloqueSeccion
            imagen={bloque.src}
            tipo={bloque.tipo}
            titulo={textoEn(bloque.titulo, locale)}
            texto={textoEn(bloque.texto, locale)}
            invertido={indice % 2 === 1}
          />
          <CtaCita
            texto={textoEn(bloque.cta?.texto, locale)}
            boton={textoEn(bloque.cta?.boton, locale)}
            href={`/${locale}/visita-fely-campo/cita`}
          />
        </Fragment>
      ))}

      {datos.proceso && (
        <ProcesoPasos
          titulo={textoEn(datos.proceso.titulo, locale)}
          pasos={datos.proceso.pasos.map((paso) => ({
            titulo: textoEn(paso.titulo, locale),
            texto: textoEn(paso.texto, locale),
          }))}
        />
      )}

      {/* Novias reales (Vosotras › Novias), antes de la galería. */}
      {clientas && (
        <div className="contenedor">
          <ClientasVosotras categoria="novias" portadas={clientas.portadas} semilla="atelier-novias" locale={locale} textos={clientas} />
        </div>
      )}

      <div className="contenedor">
        <RunwayBackstage imagenes={galeriaParaWeb(datos.backstage)} alt={alt} />
      </div>

      <CtaCita
        texto={textoEn(datos.ctaGaleria?.texto, locale)}
        boton={textoEn(datos.ctaGaleria?.boton, locale)}
        href={`/${locale}/visita-fely-campo/cita`}
      />

      {datos.preguntas && (
        <PreguntasFrecuentes
          titulo={textoEn(datos.preguntas.titulo, locale)}
          lista={preguntasEn(datos.preguntas.lista, locale)}
        />
      )}

      {enPrevia && <BarraPrevia editor="/admin/colecciones/novia" />}
    </>
  );
}

export default NoviasContenido;
