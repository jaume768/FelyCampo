// InfoAtelier.jsx

'use client';

/* ============================================================
   INFO DE FICHA — ATELIER (Novias/Fiesta) — Fely Campo
   Parte interactiva de FichaProductoAtelier.jsx (cabecera + color +
   CTA) — aparte porque page.js/FichaProductoAtelier.jsx es un Server
   Component y esto necesita useState, mismo motivo que
   FichaProductoAcciones.jsx en /pret-a-porter/[producto].

   "sku": referencia real del look (ver noviaProductos.js) — se pinta
   debajo del nombre, encima de la descripción, solo si llega (Bride 27
   no trae sku, ver comentario de excepción en noviaProductos.js; el
   resto de Atelier con el catálogo de ejemplo tampoco).
   "colores": mismo SelectorColor que la ficha de Tienda, pero aquí NO
   cambia la foto de la galería al elegir uno (estas piezas no tienen
   variantes de imagen por color todavía) — es solo para que el equipo
   sepa qué color quiere el cliente al contactar. Por eso es
   obligatorio: sin color elegido, "Contacta con nosotros" no abre el
   modal, solo avisa (mismo patrón que avisoTalla en
   FichaProductoAcciones.jsx).
   ".fila": solo el CTA a todo el ancho — sin BotonGuardar (wishlist),
   quitado a petición: en los looks de Atelier no hace falta guardar.
   "Contacta con nosotros" abre ModalSolicitudAtelier.jsx (talla +
   datos de contacto + comentario) en vez de navegar directamente.
   "hrefCita" (opcional): debajo, «Este look, a tu medida.» + «Pedir cita
   para este look» (enlace subrayado) al formulario de cita con el look ya
   puesto. La consulta sigue siendo la acción principal: es como el
   equipo sabe qué look interesa a quién.
   "rutaLook" (opcional): debajo, «¿Tienes un evento cerca? Escríbenos.» +
   «Hablar por WhatsApp», con el look (nombre + dirección) ya escrito en
   el mensaje.
   Uso:
     <InfoAtelier imagen="/img/aurora.jpg" nombre="Vestido Aurora"
       descripcion="..." colores={[...]} tallas={[...]} />
   ============================================================ */

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Boton, SelectorColor } from '../ui';
import { enlaceWhatsapp, obtenerContacto } from '@/lib/contacto';
import ModalSolicitudAtelier from './ModalSolicitudAtelier';

// Dirección pública de la web para el mensaje de WhatsApp (la misma que
// SITE_URL en lib/seo.js, sin importarlo aquí: es un componente cliente).
const URL_WEB = (process.env.NEXT_PUBLIC_SITE_URL || 'https://felycampo.com').replace(/\/$/, '');
import styles from './FichaProductoAtelier.module.css';

function InfoAtelier({
  imagen, nombre, sku, descripcion, colores = [], tallas = [], hrefCita, rutaLook,
}) {
  const t = useTranslations('producto');
  const [color, setColor] = useState(null);
  const [avisoColor, setAvisoColor] = useState(false);
  const [modalAbierto, setModalAbierto] = useState(false);

  const alContactar = () => {
    if (colores.length > 0 && !color) {
      setAvisoColor(true);
      return;
    }
    setModalAbierto(true);
  };

  return (
    <>
      <div className={styles.cabecera}>
        <h1 className={styles.nombre}>{nombre}</h1>
        {sku && <p className={styles.sku}>{t('sku')}: {sku}</p>}
        <p className={styles.descripcion}>{descripcion}</p>

        {colores.length > 0 && (
          <div className={styles.coloresFicha}>
            <SelectorColor
              colores={colores}
              seleccionado={color}
              onSelect={(valor) => { setColor(valor); setAvisoColor(false); }}
            />
          </div>
        )}
      </div>

      <div className={styles.bloqueContactar}>
        <div className={styles.fila}>
          <Boton variante="solido" tamano="full" onClick={alContactar}>
            {t('contactar')}
          </Boton>
        </div>
        {avisoColor && <p className={styles.avisoColor}>{t('avisoColor')}</p>}

        {/* Debajo del botón negro (la consulta, que sigue siendo la acción
            principal): ir directa a pedir cita, con el look ya puesto. */}
        {hrefCita && (
          <div className={styles.citaLook}>
            <p className={styles.citaLookTexto}>{t('citaLookTexto')}</p>
            <Boton variante="texto" href={hrefCita}>{t('citaLookBoton')}</Boton>
          </div>
        )}

        {/* WhatsApp para quien tiene prisa: el mensaje ya lleva el look
            (nombre + dirección), así el equipo sabe desde el primer mensaje
            qué look le interesa. Número: lib/contacto.js (admin). */}
        {rutaLook && (
          <div className={styles.citaLook}>
            <p className={styles.citaLookTexto}>{t('whatsappLookTexto')}</p>
            <Boton
              variante="texto"
              href={enlaceWhatsapp(obtenerContacto().whatsapp, t('whatsappLookMensaje', { look: nombre, url: `${URL_WEB}${rutaLook}` }))}
              nuevaPestana
            >
              {t('whatsappLookBoton')}
            </Boton>
          </div>
        )}
      </div>

      <ModalSolicitudAtelier
        abierto={modalAbierto}
        onCerrar={() => setModalAbierto(false)}
        imagen={imagen}
        producto={nombre}
        color={color}
        colorHex={colores.find((candidato) => candidato.nombre === color)?.hex}
        tallas={tallas}
      />
    </>
  );
}

export default InfoAtelier;
