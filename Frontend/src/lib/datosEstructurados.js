/* Datos estructurados (JSON-LD, schema.org) — auditoría SEO M2.
   Un generador por tipo; las páginas los pintan con <JsonLd datos={...} />
   (components/ui/JsonLd.jsx). Todo sale de los mismos datos que se ven en
   la página (lib/ateliers.js, catálogos, seoTextos), para que el JSON-LD
   nunca contradiga lo visible — Google penaliza esa discrepancia.
   - organizacion(): Organization (home) — logo y redes del footer.
   - sitioWeb(): WebSite (home).
   - tiendaAtelier(): ClothingStore por atelier — dirección y teléfono de
     lib/ateliers.js, idénticos a los de la ficha y /visita-fely-campo.
   - producto(): Product SIN "offers": la web no muestra precios ni
     tallas (decisión del cliente), así que no se declara precio ni
     disponibilidad. Válido como schema; sin offers no opta a resultado
     enriquecido de producto, y no debe inventarse.
   - articuloBlog(): BlogPosting de cada artículo de /blog.
   - migas(): BreadcrumbList.
   Las URLs son siempre absolutas sobre SITE_URL (felycampo.com). */

import { SITE_URL, NOMBRE_MARCA, urlAbsoluta } from '@/lib/seo';
import { redesConEnlace } from '@/lib/contacto';
import { AUTORA_BLOG } from '@/lib/blog';

const ID_ORGANIZACION = `${SITE_URL}/#organizacion`;
const ID_SITIO = `${SITE_URL}/#sitio`;
const LOGO = '/img/logo/fely-campo-logo.webp';

// Mismas redes que el pie (lib/contacto.js, editables en el admin).
const REDES = () => redesConEnlace().map(({ url }) => url);

const absoluta = (ruta) => (!ruta ? undefined : /^https?:\/\//.test(ruta) ? ruta : urlAbsoluta(ruta));

export function organizacion() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': ID_ORGANIZACION,
    name: NOMBRE_MARCA,
    url: SITE_URL,
    logo: absoluta(LOGO),
    sameAs: REDES(),
  };
}

export function sitioWeb({ locale }) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': ID_SITIO,
    name: NOMBRE_MARCA,
    url: SITE_URL,
    inLanguage: locale === 'es' ? 'es-ES' : 'en-GB',
    publisher: { '@id': ID_ORGANIZACION },
  };
}

// ubicacion: ubicacionDe(sede) de lib/ateliers.js —
// direccion: ['C/ Laguna Negra 17-19', '37008 Salamanca'], telefonos: [...].
export function tiendaAtelier({ ubicacion, nombre, url, imagen }) {
  const [calle, ...resto] = ubicacion.direccion;
  const [, codigoPostal, localidad] = (resto.join(' ').match(/^(\d{5})\s+(.+)$/) || []);
  return {
    '@context': 'https://schema.org',
    '@type': 'ClothingStore',
    '@id': `${absoluta(url)}#atelier`,
    name: nombre,
    url: absoluta(url),
    image: absoluta(imagen),
    telephone: ubicacion.telefonos?.[0],
    address: {
      '@type': 'PostalAddress',
      streetAddress: calle,
      postalCode: codigoPostal,
      addressLocality: localidad || ubicacion.ciudad,
      addressCountry: 'ES',
    },
    parentOrganization: { '@id': ID_ORGANIZACION },
  };
}

export function producto({ nombre, descripcion, imagenes = [], sku, url }) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: nombre,
    description: descripcion || undefined,
    image: imagenes.filter(Boolean).map(absoluta),
    sku: sku || undefined,
    url: absoluta(url),
    brand: { '@type': 'Brand', name: NOMBRE_MARCA },
  };
}

// BlogPosting: un artículo del blog (/blog/<slug>), con los mismos datos
// que se ven en su página (título, resumen, portada y fecha). Sin autor
// personal (a petición, el blog no lo muestra): firma la marca.
// Autora: siempre Fely Campo (persona, enlazada a /sobre-fely, ver
// AUTORA_BLOG en lib/blog.js); la editora, la marca.
export function articuloBlog({
  titulo, resumen, imagen, fecha, actualizado, url, locale,
}) {
  const marca = {
    '@type': 'Organization', '@id': ID_ORGANIZACION, name: NOMBRE_MARCA, url: SITE_URL, logo: absoluta(LOGO),
  };
  const autora = {
    '@type': 'Person', name: AUTORA_BLOG, url: absoluta(`/${locale}/sobre-fely`), worksFor: { '@id': ID_ORGANIZACION },
  };
  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: titulo,
    description: resumen || undefined,
    image: imagen ? [absoluta(imagen)] : undefined,
    datePublished: fecha || undefined,
    dateModified: actualizado || fecha || undefined,
    inLanguage: locale === 'es' ? 'es-ES' : 'en-GB',
    url: absoluta(url),
    mainEntityOfPage: { '@type': 'WebPage', '@id': absoluta(url) },
    author: autora,
    publisher: marca,
  };
}

// tramos: [{ nombre, ruta }] — el último (la página actual) puede ir sin
// ruta: Google no exige "item" en él.
export function migas(tramos) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: tramos.map(({ nombre, ruta }, indice) => ({
      '@type': 'ListItem',
      position: indice + 1,
      name: nombre,
      ...(ruta ? { item: absoluta(ruta) } : {}),
    })),
  };
}

// Preguntas frecuentes de una página (FAQPage): solo las que tienen
// pregunta y respuesta, ya en el idioma de la página. null si no hay
// ninguna (JsonLd ignora los null): Google penaliza marcar respuestas
// vacías o de relleno.
export function preguntasFrecuentes(lista = []) {
  const validas = lista.filter((item) => item.pregunta?.trim() && item.respuesta?.trim());
  if (validas.length === 0) return null;
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: validas.map((item) => ({
      '@type': 'Question',
      name: item.pregunta.trim(),
      acceptedAnswer: { '@type': 'Answer', text: item.respuesta.trim() },
    })),
  };
}
