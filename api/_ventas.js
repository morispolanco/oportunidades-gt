// Quién compró qué: el registro de ventas vive en Stripe, no en un archivo.
//
// Una ficha (clave `negocios-gt-epNN-M`) se vende **una sola vez**: su dueño es la sesión de pago
// más antigua que trae esa clave en `client_reference_id` (lo pone el botón de cada tarjeta).
// No hay base de datos ni archivo de estado: se pregunta a Stripe, que es la única fuente de verdad
// del cobro. Una función de Vercel no conserva nada entre llamadas, así que un contador propio
// mentiría; el cobro no.
//
// Lo usan `api/vendidos.js` (qué marca la página como vendido) y `api/entrega.js` (a quién se le
// entrega el PDF). Una sola implementación: si las dos no coincidieran, la página ofrecería algo
// que la entrega rechaza.
//
// Del cobro sólo importa esto:
// - Cuentan las sesiones `payment_status === "paid"`: una a medio pagar o una gratis no bloquean.
// - Una venta **reembolsada del todo** vuelve a dejar la ficha disponible; sin eso, un reembolso la
//   dejaría bloqueada para siempre y no habría forma de volver a venderla.
// - `status=complete` deja fuera los carritos abiertos, que son la mayoría de las sesiones.
//
// Si algún día otro producto cobra con el `client_reference_id` de una ficha (una landing, un
// paquete), habrá que filtrar además por `payment_link`: hoy el único enlace con clave de ficha es
// el del plan completo, y por eso basta la clave.
//
// Ojo con `expand[]`: en un listado Stripe no expande el campo directo de cada elemento, exige la
// ruta con `data.` delante. `expand[]=payment_intent` devuelve 400 («This property cannot be
// expanded»); el correcto es `expand[]=data.payment_intent`.

const CLAVE = /^negocios-gt-ep\d{2}-[1-5]$/;
const LIMITE = 100;
const PAGINAS = 5;      // 500 sesiones completas: de sobra para este catálogo

async function listar(secreto, despues) {
  const qs = new URLSearchParams({ limit: String(LIMITE), status: 'complete', 'expand[]': 'data.payment_intent' });
  if (despues) qs.set('starting_after', despues);
  const r = await fetch(`https://api.stripe.com/v1/checkout/sessions?${qs}`, {
    headers: { Authorization: `Bearer ${secreto}` }
  });
  if (!r.ok) {
    const detalle = String(await r.text()).slice(0, 200).replace(/(sk|rk)_(test|live)_\w+/g, '***');
    throw new Error(`Stripe respondió ${r.status}: ${detalle}`);
  }
  return r.json();
}

function reembolsada(sesion) {
  const pi = sesion.payment_intent;
  return !!(pi && pi.amount_received > 0 && pi.amount_refunded >= pi.amount_received);
}

/** Map clave → {sessionId, created} con la sesión pagada más antigua de cada ficha vendida. */
async function ventas(secreto) {
  const dueno = new Map();
  let despues = null;
  for (let pagina = 0; pagina < PAGINAS; pagina++) {
    const lote = await listar(secreto, despues);
    const datos = Array.isArray(lote.data) ? lote.data : [];
    for (const s of datos) {
      if (s.payment_status !== 'paid' || reembolsada(s)) continue;
      const clave = String(s.client_reference_id || '').trim();
      if (!CLAVE.test(clave)) continue;
      const previo = dueno.get(clave);
      // Gana el pago más antiguo; si dos cayeron en el mismo segundo, decide el id, para que dos
      // consultas distintas nunca devuelvan dueños distintos.
      if (!previo || s.created < previo.created ||
          (s.created === previo.created && s.id < previo.sessionId)) {
        dueno.set(clave, { sessionId: s.id, created: s.created });
      }
    }
    if (!lote.has_more || !datos.length) return dueno;
    despues = datos[datos.length - 1].id;
  }
  console.warn(`ventas: más de ${LIMITE * PAGINAS} sesiones completas en la cuenta; puede faltar una venta vieja`);
  return dueno;
}

module.exports = { ventas, CLAVE };
