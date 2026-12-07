const API = 'https://kitsu.io/api/edge';
const GOOGLE_BOOKS = 'https://www.googleapis.com/books/v1/volumes';
const OPEN_LIBRARY = 'https://openlibrary.org/search.json';
const PAGE_SIZE = 20;
const state = { view:'inicio', kind:'anime', query:'', offset:0, totalCount:0, sort:'-userCount', genre:'all', favorites:readFavorites(), currentRelease:'anime', currentItem:null, collection:[] };
const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];

function readFavorites(){ try{return JSON.parse(localStorage.getItem('otakuverse_favs')||'[]')}catch{return []} }
function saveFavorites(){ localStorage.setItem('otakuverse_favs',JSON.stringify(state.favorites)); }
function esc(v=''){return String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function titleOf(a){return a?.titles?.en || a?.titles?.en_jp || a?.canonicalTitle || a?.slug || 'Título sin nombre'}
function imgOf(a){return a?.posterImage?.large || a?.posterImage?.medium || a?.posterImage?.small || a?.coverImage?.large || a?.coverImage?.small || ''}
function scoreOf(a){const n=Number(a?.averageRating);return Number.isFinite(n)&&n>0?(n/10).toFixed(1):'—'}
function yearOf(a){return a?.startDate?.slice(0,4)||'—'}
function apiUrl(path,params={}){const u=new URL(`${API}/${path}`);Object.entries(params).forEach(([k,v])=>{if(v!==undefined&&v!==null&&v!=='')u.searchParams.set(k,v)});return u.toString()}
async function apiGet(path,params={}){const r=await fetch(apiUrl(path,params),{headers:{Accept:'application/vnd.api+json'}});if(!r.ok)throw new Error(`Kitsu respondió ${r.status}`);return r.json()}
function catalogParams(offset=state.offset){const params={'page[limit]':PAGE_SIZE,'page[offset]':offset,sort:state.sort};if(state.query)params['filter[text]']=state.query;if(state.kind==='manga'||state.kind==='manhwa')params['filter[subtype]']=state.kind;return params}
function novelSearchQuery(){return state.query||'title:"light novel"'}
function setView(view){
  state.view=view; $$('.view').forEach(v=>v.classList.remove('active-view'));
  const target = view==='anime'||view==='manga'||view==='manhwa'||view==='novelas'?'catalogo':view;
  const panel=$(`#view-${target}`); if(panel)panel.classList.add('active-view');
  $$('.nav-link').forEach(b=>b.classList.toggle('active',b.dataset.view===view));
  if(target==='catalogo'){state.kind=view;state.offset=0;loadCollection(true)}
  if(view==='estrenos')loadReleases(state.currentRelease);
  if(view==='favoritos')renderFavorites();
  if(view==='inicio')window.scrollTo({top:0,behavior:'smooth'});
  else window.scrollTo({top:0,behavior:'smooth'});
  $$('.main-nav').forEach(n=>n.classList.remove('menu-open'));
}
function go(view){setView(view)}
function itemType(item){return item.type==='anime'?'Anime':'Manga'}
function itemLink(item){const a=item.attributes||{};return `https://kitsu.io/${item.type==='anime'?'anime':'manga'}/${encodeURIComponent(a.slug||item.id)}`}
function itemObject(item){return {id:item.id,type:item.type,title:titleOf(item.attributes),image:imgOf(item.attributes),year:yearOf(item.attributes),score:scoreOf(item.attributes),subtype:item.attributes?.subtype||'',episodeCount:item.attributes?.episodeCount||0,chapterCount:item.attributes?.chapterCount||0,volumeCount:item.attributes?.volumeCount||0,url:itemLink(item),attributes:item.attributes||{}}}
function renderCards(items,container,opts={}){
  if(!items?.length){container.innerHTML=`<div class="empty-state">No se encontraron registros para esta selección.</div>`;return}
  container.innerHTML=items.map(raw=>{
    const item=raw.attributes?itemObject(raw):raw;
    const saved=state.favorites.some(f=>f.id===item.id&&f.type===item.type);
    const isNovel=item.type==='novel';
    const tag=item.type==='anime'?'ANIME':(isNovel?'NOVELA / LIBRO':(item.subtype||'MANGA').replace(/_/g,' ').toUpperCase());
    const meta=item.type==='anime'?`${item.episodeCount||'—'} episodios`:isNovel?'Edición bibliográfica':`${item.chapterCount||'—'} capítulos`;
    const action=isNovel?`data-book="${esc(item.id)}" data-book-url="${esc(item.url||`https://books.google.com/books?id=${item.id}`)}"`:`data-open="${esc(item.type)}:${esc(item.id)}"`;
    return `<article class="poster-card" ${action}><div class="poster-image-wrap">${item.image?`<img class="poster-image" loading="lazy" src="${esc(item.image)}" alt="Portada de ${esc(item.title)}" onerror="this.style.display='none';this.nextElementSibling.style.display='grid'">`:''}<div class="poster-placeholder" style="${item.image?'display:none':''}">✦</div><button class="favorite-btn ${saved?'saved':''}" data-fav="${esc(item.type)}:${esc(item.id)}" title="${saved?'Quitar de favoritos':'Guardar favorito'}">${saved?'♥':'♡'}</button><div class="poster-overlay"><span class="poster-tag">${esc(tag)}</span><span class="poster-rating">${isNovel?'LIBRO':`★ ${esc(item.score)}`}</span></div></div><div class="poster-info"><h3 class="poster-title">${esc(item.title)}</h3><div class="poster-sub"><span>${esc(item.year)}</span><span>${esc(meta)}</span></div></div></article>`;
  }).join('');
}
function showToast(msg){const t=$('#toast');t.textContent=msg;t.classList.add('show');clearTimeout(showToast.timer);showToast.timer=setTimeout(()=>t.classList.remove('show'),2200)}
function loading(el,msg='Cargando catálogo'){el.innerHTML=`<div class="loading-state">${esc(msg)}<span class="loader"></span></div>`}
async function loadHome(){
  const rec=$('#recommendedGrid'),read=$('#readingGrid'),episodes=$('#episodeList');loading(rec,'Cargando recomendaciones');loading(read,'Cargando lecturas');loading(episodes,'Consultando episodios');
  const [animeResult,mangaResult,episodeResult]=await Promise.allSettled([
    apiGet('anime',{'page[limit]':PAGE_SIZE,sort:'-userCount'}),
    apiGet('manga',{'page[limit]':PAGE_SIZE,sort:'-userCount','filter[subtype]':'manga'}),
    apiGet('episodes',{'page[limit]':6,sort:'-airdate',include:'media'})
  ]);
  if(animeResult.status==='fulfilled'){
    const data=animeResult.value.data||[];
    renderCards(data,rec);
    const first=data[0];if(first)updateHero(first);
  }else{rec.innerHTML='<div class="empty-state">No se pudo cargar el catálogo de anime.</div>';console.error(animeResult.reason)}
  if(mangaResult.status==='fulfilled')renderCards(mangaResult.value.data||[],read);
  else{read.innerHTML='<div class="empty-state">No se pudo cargar el catálogo de manga.</div>';console.error(mangaResult.reason)}
  state.collection=[...(animeResult.status==='fulfilled'?animeResult.value.data||[]:[]),...(mangaResult.status==='fulfilled'?mangaResult.value.data||[]:[])];
  if(episodeResult.status==='fulfilled')renderEpisodeRows(episodeResult.value);
  else{episodes.innerHTML='<div class="empty-state">No se pudieron consultar los episodios.</div>';console.error(episodeResult.reason)}
}
function updateHero(item){const a=item.attributes||{};const image=imgOf(a);const art=$('#heroArt');if(image){art.style.backgroundImage=`linear-gradient(90deg,#21183520,#21183500),url("${image}")`;art.style.backgroundSize='cover';art.style.backgroundPosition='center';art.style.borderRadius='18px';art.style.boxShadow='0 18px 50px #0007';art.style.border='1px solid #ffffff28';const label=art.querySelector('.hero-art-label');if(label)label.innerHTML=`<span class="live-dot"></span> DESTACADO · ${esc(titleOf(a)).toUpperCase()}`;const shape=art.querySelector('.hero-art-shape');if(shape)shape.style.opacity='.88';}}
function renderEpisodeRows(payload){const box=$('#episodeList');const included=payload.included||[];const mediaMap=new Map(included.filter(x=>x.type==='anime').map(x=>[x.id,x]));const items=(payload.data||[]).slice(0,6);if(!items.length){box.innerHTML='<div class="empty-state">No hay episodios disponibles en esta consulta.</div>';return}
  box.innerHTML=items.map(ep=>{const a=ep.attributes||{};const rel=ep.relationships?.media?.data;const media=rel?mediaMap.get(rel.id):null;const ma=media?.attributes||{};return `<div class="episode-row"><div class="episode-thumb placeholder">▶</div><div class="episode-info"><strong>${esc(titleOf(ma)||'Anime sin título asociado')}</strong><small>${esc(a.canonicalTitle||a.titles?.en||'Episodio')} · ${esc(a.airdate||'Fecha no disponible')}</small></div><span class="episode-number">EP. ${esc(a.number??'—')}</span></div>`}).join('');}
function typeLabel(kind){return ({anime:'Anime',manga:'Manga',manhwa:'Manhwa',novelas:'Novela ligera'}[kind]||'Catálogo')}
async function loadCollection(reset=false){const grid=$('#catalogGrid');if(reset){state.offset=0;state.totalCount=0;loading(grid,'Consultando '+typeLabel(state.kind))}
  $('#catalogTitle').textContent=state.query?`Resultados: ${state.query}`:typeLabel(state.kind);$('#catalogSubtitle').textContent=state.kind==='novelas'?'Novelas ligeras y libros relacionados encontrados en fuentes bibliográficas.':'Explora fichas, puntuaciones, estado y datos disponibles de cada obra.';$('#catalogEyebrow').textContent=`BIBLIOTECA · ${typeLabel(state.kind).toUpperCase()}`;
  $('#loadMoreBtn').style.display='inline-block';
  try{
    let data=[],count=0;
    if(state.kind==='novelas'){
      const books=await openLibrarySearch(novelSearchQuery(),state.offset,PAGE_SIZE);data=books.docs||[];count=books.numFound||0;state.totalCount=count;state.collection=data.map(openLibraryBookToItem);$('#resultCount').textContent=`${state.collection.length.toLocaleString('es-EC')} de ${count.toLocaleString('es-EC')} resultados`;renderNovelCards(state.collection,grid);updateLoadMoreButton();return;
    }
    const resource=state.kind==='anime'?'anime':'manga';
    const payload=await apiGet(resource,catalogParams());data=payload.data||[];count=payload.meta?.count??data.length;
    state.collection=data;state.totalCount=count;$('#resultCount').textContent=`${data.length.toLocaleString('es-EC')} de ${count.toLocaleString('es-EC')} registros`;
    renderCards(data,grid);
    updateLoadMoreButton();
    if(state.kind==='manhwa'&&data.length===0){grid.innerHTML='<div class="empty-state">Esta fuente no está clasificando manhwa en los resultados consultados. Prueba una búsqueda por título o usa las plataformas especializadas de la sección “Dónde ver / leer”.</div>';}
  }catch(err){grid.innerHTML='<div class="empty-state">No se pudo consultar esta sección. Intenta nuevamente en unos segundos.</div>';$('#loadMoreBtn').style.display='none';console.error(err)}
}
function updateLoadMoreButton(){const btn=$('#loadMoreBtn');const hasMore=state.collection.length<state.totalCount;btn.style.display=hasMore?'inline-block':'none';btn.disabled=false;btn.innerHTML='Cargar más resultados <span>↓</span>'}
async function loadMore(){const btn=$('#loadMoreBtn');btn.disabled=true;btn.textContent='Cargando...';try{const nextOffset=state.offset+PAGE_SIZE;
  if(state.kind==='novelas'){const books=await openLibrarySearch(novelSearchQuery(),nextOffset,PAGE_SIZE);const items=books.docs||[];state.collection.push(...items.map(openLibraryBookToItem));state.totalCount=books.numFound||state.totalCount;state.offset=nextOffset;renderNovelCards(state.collection,$('#catalogGrid'));$('#resultCount').textContent=`${state.collection.length.toLocaleString('es-EC')} de ${state.totalCount.toLocaleString('es-EC')} resultados`;updateLoadMoreButton();return}
  const resource=state.kind==='anime'?'anime':'manga';const r=await apiGet(resource,catalogParams(nextOffset));const data=r.data||[];state.collection.push(...data);state.offset=nextOffset;renderCards(state.collection,$('#catalogGrid'));$('#resultCount').textContent=`${state.collection.length.toLocaleString('es-EC')} de ${state.totalCount.toLocaleString('es-EC')} registros`;updateLoadMoreButton();
 }catch(e){showToast('No se pudieron cargar más resultados');console.error(e)}finally{if(btn.style.display!=='none'){btn.disabled=false;btn.innerHTML='Cargar más resultados <span>↓</span>'}}}
function showCatalogShell(kind='all'){
  state.view='search';state.kind=kind;$$('.view').forEach(v=>v.classList.remove('active-view'));$('#view-catalogo').classList.add('active-view');
  $$('.nav-link').forEach(b=>b.classList.remove('active'));window.scrollTo({top:0,behavior:'smooth'});
}
async function searchAll(){
  showCatalogShell('all');const grid=$('#catalogGrid');loading(grid,'Buscando en anime y manga');
  $('#catalogEyebrow').textContent='BÚSQUEDA GLOBAL';$('#catalogTitle').textContent=state.query?`Resultados: ${state.query}`:'Explora todo el catálogo';$('#catalogSubtitle').textContent='Coincidencias de anime y manga en las fuentes conectadas.';$('#loadMoreBtn').style.display='none';
  try{const q=state.query;const [anime,manga,books]=await Promise.all([
    apiGet('anime',{'page[limit]':20,sort:'-userCount','filter[text]':q}),
    apiGet('manga',{'page[limit]':20,sort:'-userCount','filter[text]':q}),
    googleBooks(q?`${q} light novel`:'light novel',0,10).catch(()=>({items:[]}))
  ]);const novelItems=(books.items||[]).map(bookToItem);const merged=[...(anime.data||[]),...(manga.data||[]),...novelItems];state.collection=merged;$('#resultCount').textContent=`${merged.length} coincidencias · anime, manga y libros`;renderCards(merged,grid);
  }catch(e){grid.innerHTML='<div class="empty-state">No se pudo completar la búsqueda global. Intenta con una búsqueda por categoría.</div>';console.error(e)}
}
function searchNow(){const q=$('#globalSearch').value.trim();const scope=$('#searchScope').value;state.query=q;state.offset=0;if(scope==='all'){searchAll();return}setView(scope);}

function filterGenre(genre){state.genre=genre;$$('.filter-pill').forEach(b=>b.classList.toggle('selected',b.dataset.genre===genre));if(genre==='all'){loadCollection(true);return}const current=state.collection.filter(x=>{const text=(x.attributes?.synopsis||'').toLowerCase();const title=titleOf(x.attributes).toLowerCase();return text.includes(genre.toLowerCase())||title.includes(genre.toLowerCase())});renderCards(current,$('#catalogGrid'));$('#resultCount').textContent=`${current.length} coincidencias locales`;}
async function loadReleases(type){state.currentRelease=type;$$('.release-tab').forEach(b=>b.classList.toggle('selected',b.dataset.release===type));const grid=$('#releaseGrid');loading(grid,'Buscando novedades');try{
  if(type==='episodios'){const data=await apiGet('episodes',{'page[limit]':PAGE_SIZE,sort:'-airdate',include:'media'});renderEpisodeRows(data);grid.innerHTML=`<div class="episode-list release-episode-list">${$('#episodeList').innerHTML}</div>`;return}
  if(type==='manga'){const data=await apiGet('manga',{'page[limit]':PAGE_SIZE,sort:'-startDate','filter[subtype]':'manga'});renderCards(data.data,grid);return}
  const data=await apiGet('anime',{'page[limit]':PAGE_SIZE,sort:'-startDate'});renderCards(data.data,grid);
 }catch(e){grid.innerHTML='<div class="empty-state">No fue posible consultar las novedades. Vuelve a intentarlo.</div>';console.error(e)}}
async function googleBooks(q,start=0,max=20){const u=new URL(GOOGLE_BOOKS);u.searchParams.set('q',q);u.searchParams.set('startIndex',start);u.searchParams.set('maxResults',max);u.searchParams.set('printType','books');const response=await fetch(u);if(!response.ok)throw new Error(`Google Books respondió ${response.status}`);return response.json()}
async function openLibrarySearch(q,offset=0,limit=PAGE_SIZE){const u=new URL(OPEN_LIBRARY);u.searchParams.set('q',q);u.searchParams.set('offset',offset);u.searchParams.set('limit',limit);u.searchParams.set('fields','key,title,first_publish_year,author_name,cover_i');const response=await fetch(u);if(!response.ok)throw new Error(`Open Library respondió ${response.status}`);return response.json()}
function openLibraryBookToItem(book){return{id:book.key,type:'novel',title:book.title||'Libro sin título',image:book.cover_i?`https://covers.openlibrary.org/b/id/${book.cover_i}-M.jpg`:'',year:book.first_publish_year?String(book.first_publish_year):'—',authors:book.author_name||[],publisher:'',url:`https://openlibrary.org${book.key}`}}
function bookToItem(b){const v=b.volumeInfo||{};return{id:b.id,type:'novel',title:v.title||'Libro sin título',image:v.imageLinks?.thumbnail?.replace('http:','https:')||'',year:v.publishedDate?.slice(0,4)||'—',authors:v.authors||[],publisher:v.publisher||'',description:v.description||'',url:v.infoLink||`https://books.google.com/books?id=${b.id}`,buyLink:b.saleInfo?.buyLink||''}}
function renderNovelCards(books,grid){if(!books.length){grid.innerHTML='<div class="empty-state">No encontramos novelas con esa búsqueda. Prueba el título en inglés o japonés.</div>';return}grid.innerHTML=books.map(b=>{const item=b.type==='novel'?b:null;const v=b.volumeInfo||{};const id=item?.id||b.id;const title=item?.title||v.title||'Libro sin título';const img=item?.image||v.imageLinks?.thumbnail?.replace('http:','https:')||'';const url=item?.url||v.infoLink||`https://books.google.com/books?id=${id}`;const year=item?.year||v.publishedDate?.slice(0,4)||'—';const publisher=item?.publisher||v.publisher||'Edición';return `<article class="poster-card" data-book="${esc(id)}" data-book-url="${esc(url)}"><div class="poster-image-wrap">${img?`<img class="poster-image" src="${esc(img)}" alt="Portada de ${esc(title)}" loading="lazy">`:'<div class="poster-placeholder">▧</div>'}<div class="poster-overlay"><span class="poster-tag">LIBRO / NOVELA</span></div></div><div class="poster-info"><h3 class="poster-title">${esc(title)}</h3><div class="poster-sub"><span>${esc(year)}</span><span>${esc(publisher)}</span></div></div></article>`}).join('')}
async function openDetail(type,id){$('#detailModal').classList.remove('hidden');$('#modalContent').innerHTML='<div class="loading-state">Cargando ficha<span class="loader"></span></div>';try{const r=await apiGet(`${type}/${id}`,{include:type==='anime'?'episodes,streamingLinks':'chapters'});const item=r.data;const a=item.attributes||{};const included=r.included||[];const obj=itemObject(item);state.currentItem=obj;const isAnime=type==='anime';const extra=isAnime?included.filter(x=>x.type==='episodes'):included.filter(x=>x.type==='chapters');const chapters=extra.slice(0,12);const title=titleOf(a);const description=(a.synopsis||a.description||'No hay sinopsis disponible.').replace(/<[^>]*>/g,' ').slice(0,850);const count=isAnime?(a.episodeCount||'No indicado'):(a.chapterCount||'No indicado');const volumes=a.volumeCount||'No indicado';
 const providers=providerLinks(title,isAnime);
 $('#modalContent').innerHTML=`<div class="modal-head"><img class="modal-poster" src="${esc(imgOf(a))}" alt="Portada de ${esc(title)}" onerror="this.style.display='none'"><div class="modal-copy"><div class="eyebrow">${isAnime?'FICHA DE ANIME':'FICHA DE LECTURA'}</div><h2 id="modalTitle">${esc(title)}</h2><div class="modal-meta"><span class="meta-chip">★ ${esc(scoreOf(a))}/10</span><span class="meta-chip">${esc(yearOf(a))}</span><span class="meta-chip">${esc(a.status||'Estado no indicado')}</span><span class="meta-chip">${esc(a.ageRating||'Clasificación no indicada')}</span></div><p>${esc(description)}${description.length>=850?'…':''}</p><div class="modal-actions"><a class="highlight" href="${esc(itemLink(item))}" target="_blank" rel="noopener">Ver ficha completa ↗</a><button data-fav="${type}:${id}">♡ Guardar</button></div></div></div>
 <div class="modal-detail-section"><h3>${isAnime?'Episodios':'Capítulos y volúmenes'}</h3><div class="modal-meta"><span class="meta-chip">${isAnime?'Episodios':'Capítulos'}: ${esc(count)}</span>${!isAnime?`<span class="meta-chip">Volúmenes: ${esc(volumes)}</span><span class="meta-chip">Tipo: ${esc(a.subtype||a.mangaType||'No clasificado')}</span>`:`<span class="meta-chip">Duración: ${esc(a.episodeLength||'—')} min aprox.</span>`}</div>${chapters.length?`<div class="chapter-list">${chapters.map((x,i)=>{const xa=x.attributes||{};return `<div class="chapter-item"><strong>${isAnime?'Episodio':'Capítulo'} ${esc(xa.number??xa.canonicalTitle??(i+1))}</strong><span>${esc(xa.airDate||xa.canonicalTitle||'Metadato')}</span></div>`}).join('')}</div>`:`<p>La fuente entrega un total de ${isAnime?'episodios':'capítulos'} para esta ficha, pero no devuelve un listado completo de unidades en esta consulta.</p>`}</div>
 <div class="modal-detail-section"><h3>${isAnime?'Dónde buscar para ver':'Dónde buscar para leer o comprar'}</h3><div class="modal-actions">${providers.map(p=>`<a href="${esc(p.url)}" target="_blank" rel="noopener">${esc(p.label)} ↗</a>`).join('')}</div><p class="source-note">Los enlaces llevan a servicios externos. La disponibilidad, idioma, precio y capítulos incluidos dependen del país y de la licencia de cada obra.</p></div>`;
 }catch(e){$('#modalContent').innerHTML='<div class="empty-state">No se pudo abrir la ficha. Intenta de nuevo.</div>';console.error(e)}}
function providerLinks(title,isAnime){const q=encodeURIComponent(title);return isAnime?[{label:'JustWatch Ecuador',url:`https://www.justwatch.com/ec/search?q=${q}`},{label:'Crunchyroll',url:`https://www.crunchyroll.com/search?q=${q}`},{label:'Netflix',url:`https://www.netflix.com/search?q=${q}`}]:[{label:'MANGA Plus',url:'https://mangaplus.shueisha.co.jp/'},{label:'WEBTOON',url:`https://www.webtoons.com/en/search?keyword=${q}`},{label:'BOOK☆WALKER',url:`https://global.bookwalker.jp/search/?word=${q}`},{label:'Buscar edición física en Ecuador',url:`https://www.google.com/search?q=${q}+manga+edici%C3%B3n+f%C3%ADsica+Ecuador`}];}
function toggleFavorite(type,id){const existing=state.favorites.findIndex(f=>f.id===id&&f.type===type);if(existing>=0){state.favorites.splice(existing,1);showToast('Se quitó de favoritos')}else{let item=state.collection.find(x=>x.id===id&&x.type===type);if(!item&&state.currentItem?.id===id)item=state.currentItem;if(!item){item={id,type,title:'Título guardado',image:'',url:`https://kitsu.io/${type}/${id}`,score:'—',year:'—'}}else if(item.attributes)item=itemObject(item);state.favorites.push(item);showToast('Añadido a favoritos')}saveFavorites();$$(`[data-fav="${type}:${id}"]`).forEach(b=>{const saved=state.favorites.some(f=>f.id===id&&f.type===type);b.classList.toggle('saved',saved);b.textContent=saved?'♥':'♡'});if(state.view==='favoritos')renderFavorites()}
function renderFavorites(){renderCards(state.favorites,$('#favoritesGrid'))}
function renderFavoriteBooks(){ }
async function searchAvailability(){const q=$('#availabilityTitle').value.trim();if(!q){showToast('Escribe un título para buscar');return}$('#availabilityResults').classList.remove('hidden');$('#availabilityResultTitle').textContent=`Ediciones de “${q}”`;loading($('#booksGrid'),'Buscando libros y ediciones');try{const data=await googleBooks(q,0,12);const books=data.items||[];if(!books.length){$('#booksGrid').innerHTML='<div class="empty-state">No se encontraron ediciones en Google Books. Prueba otro nombre o busca directamente en las tiendas.</div>';return}$('#booksGrid').innerHTML=books.map(b=>{const x=bookToItem(b);return `<div class="book-card"><img class="book-cover" src="${esc(x.image)}" alt="Portada" onerror="this.style.display='none'"><div class="book-info"><strong>${esc(x.title)}</strong><small>${esc(x.authors.join(', ')||'Autor no indicado')}<br>${esc(x.publisher||'Editorial no indicada')} · ${esc(x.year)}</small><a href="${esc(x.buyLink||x.url)}" target="_blank" rel="noopener">Consultar edición ↗</a><br><a href="https://www.google.com/search?q=${encodeURIComponent(q+' manga libro impreso Ecuador')}" target="_blank" rel="noopener">Buscar copia física ↗</a></div></div>`}).join('')}catch(e){$('#booksGrid').innerHTML='<div class="empty-state">No se pudo consultar Google Books. Puedes usar los enlaces de las librerías de arriba.</div>';console.error(e)}}
function openBookDetail(bookId){showToast('Consulta la edición bibliográfica en Google Books')}
function closeModal(){$('#detailModal').classList.add('hidden')}

// Delegación de eventos: navegación, fichas y favoritos.
document.addEventListener('click',e=>{
 const nav=e.target.closest('[data-view]');if(nav){state.query='';$('#globalSearch').value='';go(nav.dataset.view);$('#menuBtn').classList.remove('active');$$('.main-nav').forEach(n=>n.classList.remove('menu-open'));return}
 const goBtn=e.target.closest('[data-go]');if(goBtn){go(goBtn.dataset.go);return}
 const fav=e.target.closest('[data-fav]');if(fav){const [type,id]=fav.dataset.fav.split(':');toggleFavorite(type,id);e.stopPropagation();return}
 const card=e.target.closest('[data-open]');if(card){const [type,id]=card.dataset.open.split(':');openDetail(type,id);return}
 const book=e.target.closest('[data-book]');if(book){window.open(book.dataset.bookUrl,'_blank','noopener');return}
 const rel=e.target.closest('[data-release]');if(rel){loadReleases(rel.dataset.release);return}
 const genre=e.target.closest('[data-genre]');if(genre){filterGenre(genre.dataset.genre);return}
});
$('#searchBtn').addEventListener('click',searchNow);$('#globalSearch').addEventListener('keydown',e=>{if(e.key==='Enter')searchNow()});$('#sortSelect').addEventListener('change',e=>{state.sort=e.target.value;state.offset=0;loadCollection(true)});$('#loadMoreBtn').addEventListener('click',loadMore);$('#availabilitySearchBtn').addEventListener('click',searchAvailability);$('#availabilityTitle').addEventListener('keydown',e=>{if(e.key==='Enter')searchAvailability()});$('#modalClose').addEventListener('click',closeModal);$('#modalBackdrop').addEventListener('click',closeModal);document.addEventListener('keydown',e=>{if(e.key==='Escape')closeModal()});$('#favoritesShortcut').addEventListener('click',()=>go('favoritos'));$('#menuBtn').addEventListener('click',()=>{$('.main-nav').classList.toggle('menu-open')});

loadHome();
