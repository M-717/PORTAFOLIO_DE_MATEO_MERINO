OTAKUVERSE — catálogo de anime, manga, manhwa y novelas ligeras

INICIO EN WINDOWS
1. Descomprime la carpeta completa.
2. Ejecuta INICIAR_OTAKUVERSE.bat.
3. Se abrirá el sitio en http://localhost:8765.
4. Deja abierta la ventana de consola mientras uses la página.
5. Para cerrar el servidor, pulsa CTRL + C en esa ventana.

REQUISITOS
- Windows 10/11.
- Python 3 instalado (solo se utiliza para servir los archivos localmente).
- Conexión a Internet para cargar los catálogos y las portadas.

FUNCIONES
- Búsqueda de anime y manga usando Kitsu API.
- Catálogos independientes de manga y manhwa, filtrados por subtipo en Kitsu.
- Fichas con sinopsis, puntuación, estado, episodios/capítulos y volúmenes cuando la fuente lo informa.
- Listados de popularidad, estrenos y episodios registrados.
- Catálogos de anime, manga, manhwa y novelas ligeras con paginación para seguir explorando resultados.
- Catálogo paginado de novelas ligeras mediante Open Library.
- Búsqueda de ediciones, ISBN, editoriales y enlaces de compra mediante Google Books API.
- Enlaces a servicios oficiales para ver anime, leer manga/manhwa y comprar novelas o ediciones impresas.
- Favoritos guardados localmente en el navegador.
- Diseño adaptable a PC, tablet y teléfono.

ALCANCE Y LIMITACIONES
No existe una base de datos única y completa que contenga absolutamente todo el anime, manga, manhwa y novela ligera producido en todos los países. Esta versión consulta fuentes públicas y muestra la cobertura disponible; no debe interpretarse como un catálogo mundial exhaustivo.

La clasificación de manhwa y novelas ligeras depende de los metadatos que entregue cada fuente. Los capítulos individuales, episodios y derechos de emisión/lectura no siempre están disponibles en las bases de datos. La página no aloja ni reproduce obras protegidas; dirige a plataformas editoriales, tiendas y servicios externos. La disponibilidad puede variar según país, idioma, licencia, suscripción y stock.

FUENTES Y ATRIBUCIÓN
- Kitsu API: https://hummingbird-me.github.io/api-docs/
- Open Library Search API: https://openlibrary.org/dev/docs/api/search
- Google Books API: https://developers.google.com/books/docs/v1/using
- MANGA Plus: https://mangaplus.shueisha.co.jp/
- VIZ: https://www.viz.com/shonenjump
- WEBTOON: https://www.webtoons.com/en/
- BOOK☆WALKER: https://global.bookwalker.jp/
- JustWatch Ecuador: https://www.justwatch.com/ec
- Panda Mangas Ecuador (Quito): https://www.quicentrosur.com/locales/panda-mangas-ecuador/ y https://pandamangasecuador.com/
- TAMA Shop (Quito): ficha de búsqueda en Google Maps.
- Lobolunar (Quito / Cumbayá): https://www.lobolunar.com/
- Livraria EC (Quito): https://www.livraria-ec.com/

NOTAS TÉCNICAS
La aplicación es una primera versión front-end sin cuentas de usuario ni servidor propio de datos. Los catálogos se solicitan directamente a las API públicas desde el navegador. Para convertirla en una plataforma comercial o de alcance masivo se recomienda un backend con caché, control de cuotas, gestión de licencias, proveedores de metadatos con permisos adecuados y un proceso de verificación de disponibilidad por país.
