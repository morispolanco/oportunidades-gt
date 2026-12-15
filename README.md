# Oportunidades de negocio en Guatemala

Repositorio público de **150 oportunidades de negocio** en Guatemala (30 áreas), con
inversión inicial, ganancia estimada del año 1, retorno y el problema de mercado que resuelven.

- Sitio: `index.html` (estático, sin servidor ni llaves) + `oportunidades.json` + `oportunidades/`.
- Cada ficha tiene su fotografía; el buscador y el filtro por área funcionan sin backend.
- Las ideas las generó un sistema de inteligencia artificial a partir de datos reales del mercado;
  son plausibles pero no son estudios de mercado ni asesoría financiera, y no respondemos por el
  resultado de ponerlas en marcha. El aviso completo está en la página (`Aviso importante`).
- Para pedir un plan de negocios detallado o la página web de un negocio publicado, escribe al
  administrador: <https://wa.me/50237648910> (3764 8910).

## Cómo se actualiza

El contenido no se edita a mano: se genera en el estudio local.

```
motor/construir_repositorio.py --serie series/negocios-sv --destino web
```

Publicar: commit y push de `web/` al repositorio de GitHub; Vercel reconstruye solo.
