// Qué fichas ya están vendidas: lo que la página necesita para bloquear su botón.
//
//   GET /api/vendidos  →  {"vendidos": ["negocios-gt-ep02-3", ...]}
//
// No expone nada de quien compró (ni sesiones ni correos ni importes): sólo qué planes completos ya
// no están disponibles. La verdad la tiene Stripe, ver `_ventas.js`.

const { ventas } = require('./_ventas.js');

module.exports = async function handler(req, res) {
  const responder = (estado, cuerpo) => {
    res.statusCode = estado;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store');
    res.end(JSON.stringify(cuerpo));
  };

  const secreto = process.env.STRIPE_SECRET_KEY;
  if (!secreto) {
    console.error('falta STRIPE_SECRET_KEY en el entorno');
    return responder(500, { error: 'no hay registro de ventas' });
  }

  try {
    responder(200, { vendidos: [...(await ventas(secreto)).keys()].sort() });
  } catch (e) {
    console.error('no pude leer las ventas de Stripe', e);
    responder(502, { error: 'no pude leer las ventas', diagnostico: String(e && e.message || e).slice(0, 300) });
  }
};
