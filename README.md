# Oportunidades de negocio en Guatemala

Repositorio público de **150 oportunidades de negocio** en Guatemala (30 áreas), con
inversión inicial, ganancia estimada del año 1, retorno y el problema de mercado que resuelven.

- Sitio: `index.html` (estático, sin servidor ni llaves) + `oportunidades.json` + `oportunidades/`.
- Cada ficha tiene su fotografía; el buscador y el filtro por área funcionan sin backend.
- Las fichas con plan propio lo descargan desde `planes/` («Generar plan de negocios»); el resto lo
  pide al administrador.
- El **plan de negocios completo** de las cinco primeras fichas es gratis: `planes-completos/`. Las
  demás se compran en la ficha y se entregan al confirmarse el pago (`api/entrega`).
- Un plan completo se vende **una sola vez**: comprado, la ficha queda marcada como vendida
  (`api/vendidos`) y la entrega no lo sirve a un segundo comprador.
- Las ideas y los planes de negocio son **realistas y con fundamento real**: se basan en datos del
  mercado y los proyecta un sistema de inteligencia artificial. No respondemos por los resultados de
  ponerlos en marcha: el éxito depende de la ejecución y de quien emprende.
- Para pedir un plan de negocios detallado o la página web de un negocio publicado, escribe al
  administrador: <https://wa.me/50237648910> (+502 3764 8910).

## Cómo se actualiza

El contenido no se edita a mano: se genera en el estudio local.

```
motor/construir_repositorio.py --serie series/negocios-sv --destino web
```

Publicar: commit y push de `web/` al repositorio de GitHub; Vercel reconstruye solo.
