# DesignLab — Creative Packaging Studio

Primera versión funcional de DesignLab: una experiencia web para explorar conceptos de packaging, guardar referencias y crear una etiqueta personalizada para una lata.

## Cómo abrirlo

1. Descarga y extrae `DesignLab.zip`.
2. Abre la carpeta `DesignLab`.
3. Haz doble clic en `index.html` para abrirlo en Chrome, Edge o Firefox.
4. Para editar el proyecto, abre la carpeta completa en Visual Studio Code o Sublime Text.

No requiere Node.js, npm, instalación de dependencias ni servidor para esta versión. La tipografía personalizada se carga desde Google Fonts; si no hay conexión, se utilizan fuentes de respaldo.

## Estructura

```text
DesignLab/
├── index.html
├── CSS/
│   └── style.css
├── JS/
│   └── app.js
├── assets/
└── README.md
```

## Funcionalidades incluidas

- Diseño responsive para escritorio, tablet y móvil.
- Navegación adaptable con menú móvil.
- Tres cintas tipográficas infinitas con direcciones y velocidades diferentes.
- Catálogo con cuatro conceptos de packaging: Industrial, Natural, Editorial y Retro.
- Filtros por categoría y búsqueda por texto.
- Fichas de concepto con detalles y acceso al personalizador.
- Favoritos persistentes mediante `localStorage`.
- Editor en vivo para modificar nombre, marca, descripción y color de etiqueta.
- Guardado de diseños personalizados en el navegador.
- Exportación de la etiqueta como archivo SVG.
- Soporte para `prefers-reduced-motion`.

## Límites de esta versión

Esta entrega es un prototipo front-end funcional, preparado para evolucionar a una aplicación real. Los diseños y las etiquetas se guardan localmente en el navegador; todavía no hay cuentas, base de datos, sincronización entre dispositivos, carga de imágenes, editor gráfico libre ni renderizado 3D real. La exportación SVG genera una etiqueta plana, no una plantilla de impresión industrial ni un mockup 3D.

## Próxima evolución recomendada

1. Separar los datos del catálogo en un archivo JSON.
2. Añadir un sistema de cuentas y persistencia remota (API + base de datos).
3. Ampliar el editor con tipografías, elementos gráficos, imágenes y capas.
4. Añadir plantillas de impresión con medidas y sangrado configurables.
5. Incorporar una vista 3D real de la lata y exportación de proyectos.

## Tecnologías

HTML5 semántico · CSS3 · JavaScript vanilla · Web Storage API · SVG.

© 2026 DesignLab — Concept Studio.
