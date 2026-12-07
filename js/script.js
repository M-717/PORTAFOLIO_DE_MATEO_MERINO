var P=[
{id:"inventario",n:"01",c:"#3b4a2c",t:"Control de inventario",k:"JavaScript · Demo",s:"Tabla, filtros y gráfico",u:"proyectos/inventario/index.html",d:"Panel con indicadores, búsqueda, filtro por categoría, orden por columna, alerta de stock bajo y formulario para agregar productos. Datos de ejemplo, sin servidor.",g:["JavaScript","DOM","Arrays","CSS Grid"]},
{id:"noticias",n:"02",c:"#2c3f4a",t:"Página de noticias",k:"Proyecto final · Curso",s:"Artículo con barra lateral",u:"",d:"Diseño de artículo con navegación, aside de notas relacionadas y pie de página. Se adapta a tableta y celular con media queries.",g:["Flexbox","Media queries","Semántica"],l:"https://github.com/M-717"},
{id:"portafolio",n:"03",c:"#474744",t:"Este portafolio",k:"HTML · CSS · JS",s:"Archivo de proyectos",u:"",d:"Interfaz propia: paleta carbón y crema, marcos finos y una estructura de catálogo (billboard y filas).",g:["Git","GitHub","<dialog>","Scroll-snap"],l:"https://github.com/M-717/PORTAFOLIO_DE_MATEO_MERINO"}];
var $=function(i){return document.getElementById(i)},dlg=$("dlg");
$("fila").innerHTML=P.map(function(p){return'<button class="card" data-abrir="'+p.id+'"><div class="poster" style="--c1:'+p.c+'"><span>'+p.k+"</span><b>"+p.n+"</b></div><h3>"+p.t+"</h3><p>"+p.s+"</p></button>"}).join("");
document.addEventListener("click",function(e){var b=e.target.closest("[data-abrir]");if(!b)return;
var p=P.filter(function(x){return x.id==b.dataset.abrir})[0];
$("dv").innerHTML=p.u?'<div class="vp"><button data-w="100%">Escritorio</button><button data-w="768px">Tableta</button><button data-w="390px">Celular</button></div><iframe id="fr" src="'+p.u+'" title="Demo de '+p.t+'" style="margin:10px auto 0"></iframe>':"";
$("dk").textContent=p.k;$("dt").textContent=p.t;$("dd").textContent=p.d;
$("dg").innerHTML=p.g.map(function(g){return"<li>"+g.replace(/</g,"&lt;")+"</li>"}).join("");
var a="";if(p.u)a+='<a class="b1" target="_blank" rel="noopener noreferrer" href="'+p.u+'">Abrir demo ↗</a>';if(p.l)a+='<a class="b2" target="_blank" rel="noopener noreferrer" href="'+p.l+'">Ver en GitHub</a>';
$("da").innerHTML=a;dlg.showModal()});
dlg.addEventListener("click",function(e){var w=e.target.dataset.w;if(w&&$("fr"))$("fr").style.width=w;if(e.target==dlg)dlg.close()});
$("cerrar").onclick=function(){dlg.close();$("dv").innerHTML=""};dlg.addEventListener("close",function(){$("dv").innerHTML=""});
// Escala de la vista previa del billboard
function esc(){var m=document.querySelector(".mini"),f=m.querySelector("iframe");f.style.setProperty("--s",m.clientWidth/1280)}
addEventListener("resize",esc);addEventListener("load",esc);esc();
