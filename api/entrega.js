// Entrega del plan de negocios completo, sólo para compras pagadas.
//
//   GET /api/entrega?session_id=cs_...
//
// 1. Pide la sesión a Stripe con la clave secreta (variable STRIPE_SECRET_KEY en Vercel).
// 2. Exige que esté pagada.
// 3. La clave de la ficha viene en client_reference_id (la pone el botón de cada tarjeta).
// 4. Exige que esa compra sea la dueña de la ficha: un plan completo se vende una sola vez, y la
//    dueña es la compra pagada más antigua (ver `_ventas.js`). Al segundo comprador se le niega y
//    se le dice que escriba al administrador: el cobro ya ocurrió y sólo se puede devolver.
// 5. Devuelve el PDF generado por StratPlan Studio desde api/_planes/ (carpeta privada:
//    los archivos que empiezan con guion bajo no se publican).
//
// El id de la sesión es el único requisito: es largo, aleatorio y no se puede adivinar. No se
// guarda nada en el servidor y no hay listado posible de planes.

const fs = require('fs');
const path = require('path');

const { ventas } = require('./_ventas.js');

const CLAVE = /^negocios-gt-ep\d{2}-[1-5]$/;

function texto(res, estado, mensaje) {
  res.statusCode = estado;
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(mensaje + '\n');
}

module.exports = async function handler(req, res) {
  const url = new URL(req.url, `https://${req.headers.host || 'localhost'}`);
  const sessionId = (url.searchParams.get('session_id') || '').trim();

  if (!sessionId) return texto(res, 400, 'Falta el identificador de la compra (session_id).');
  if (!/^cs_(test_|live_)?[A-Za-z0-9]{10,}$/.test(sessionId)) {
    return texto(res, 400, 'El identificador de la compra no tiene el formato de Stripe.');
  }

  const secreto = process.env.STRIPE_SECRET_KEY;
  if (!secreto) {
    console.error('falta STRIPE_SECRET_KEY en el entorno');
    return texto(res, 500, 'La entrega no está configurada todavía. Escribe al administrador.');
  }

  let sesion;
  try {
    const r = await fetch(`https://api.stripe.com/v1/checkout/sessions/${encodeURIComponent(sessionId)}`, {
      headers: { Authorization: `Bearer ${secreto}` }
    });
    if (r.status === 404) return texto(res, 404, 'No encuentro esa compra.');
    if (!r.ok) {
      console.error('Stripe respondió', r.status, (await r.text()).slice(0, 300));
      return texto(res, 502, 'No pude confirmar la compra con Stripe. Inténtalo en un minuto.');
    }
    sesion = await r.json();
  } catch (e) {
    console.error('error consultando Stripe', e);
    return texto(res, 502, 'No pude confirmar la compra con Stripe. Inténtalo en un minuto.');
  }

  if (sesion.payment_status !== 'paid') {
    return texto(res, 402, 'Esa compra todavía no está pagada.');
  }

  const clave = (sesion.client_reference_id || '').trim();
  if (!CLAVE.test(clave)) {
    return texto(res, 422, 'La compra no trae una ficha válida.');
  }

  // Un plan completo se vende una sola vez: si otra compra pagada ya se llevó esta ficha, esta no
  // se entrega. Si Stripe no contesta la lista, se entrega (el comprador ya pagó; negarle el
  // archivo por un fallo ajeno es peor que el riesgo de entregarlo dos veces) y queda el aviso.
  let dueno = null;
  try {
    dueno = (await ventas(secreto)).get(clave) || null;
  } catch (e) {
    console.error('no pude comprobar si la ficha ya estaba vendida', e);
  }
  if (dueno && dueno.sessionId !== sessionId) {
    return texto(res, 409, 'Ese plan de negocios ya se vendió a otra persona y no puede entregarse ' +
      'dos veces. Escríbele al administrador para que te devuelva el pago.');
  }

  const archivo = path.join(__dirname, '_planes', `${clave}.pdf`);
  let pdf;
  try {
    pdf = fs.readFileSync(archivo);
  } catch (e) {
    console.error('no existe el plan', archivo);
    return texto(res, 404, 'El plan de esa ficha aún no está disponible. Escribe al administrador.');
  }

  res.statusCode = 200;
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="plan-completo-${clave}.pdf"`);
  res.setHeader('Content-Length', pdf.length);
  res.setHeader('Cache-Control', 'no-store');
  res.end(pdf);
};
