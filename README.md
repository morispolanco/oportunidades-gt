# Oportunidades de negocio en Guatemala

Repositorio público de **150 oportunidades de negocio** en Guatemala (30 áreas), con
inversión inicial, ganancia estimada del año 1, retorno y el problema de mercado que resuelven.

- Sitio: `index.html` (estático, sin servidor ni llaves) + `oportunidades.json` + `oportunidades/`.
- Cada ficha tiene su fotografía y sus cifras; el buscador y el filtro por área funcionan sin backend.
- Para pedir un plan de negocios detallado o la página web de un negocio publicado, escribe al
  administrador: <https://wa.me/50237648910> (502 3764 8910).

## Cómo se actualiza

El contenido no se edita a mano aquí: se genera en el estudio local y se publica con

```
motor/exportar_web.py            # arma web/ (estudio) y sitio/ (este repositorio)
motor/publicar_repositorio.py    # commit + push de sitio/
```

Cuando el estudio genera un área nueva (o se agrega una oportunidad), la ficha aparece en la
siguiente exportación y, con el repositorio enlazado a Vercel, el despliegue se rehace solo.

Desplegar: importar este repositorio en <https://vercel.com/new> (framework: *Other*, sin build).
