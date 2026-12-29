// Barra de dibujo a mano de la topología. Usa S, sel, une, zoom, el(), pintar(), antes()… de topologia.html.
// Figura: {id, f, x1, y1, x2, y2 | p:[x,y,x,y…], c: color, g: grosor, d: segmentada, r: relleno, a: detrás de los equipos}
const HERS=[['sel','Seleccionar y mover','V','M5 3l14 8-6 2-2 6z'],
 ['equipo','Poner equipo','Q','M4 5h16v6H4zM4 13h16v6H4zM8 8h.01M8 16h.01'],
 ['texto','Texto','T','M5 6V4h14v2M12 4v16M9 20h6'],
 ['lapiz','Lápiz','P','M4 20l1-5L16 4l4 4L9 19zM14 6l4 4'],
 ['linea','Línea','L','M5 19L19 5'],
 ['flecha','Flecha','F','M5 19L19 5M10 5h9v9'],
 ['rect','Rectángulo','R','M4 6h16v12H4z'],
 ['elipse','Elipse','E','M12 6c5 0 9 2.700 9 6s-4 6-9 6-9-2.700-9-6 4-6 9-6z'],
 ['borrador','Borrador','B','M8 20l-5-5L14 4l7 7-9 9zM8 10l7 7M8 20h13']],
 FORMAS=['lapiz','linea','flecha','rect','elipse'],AYUDA={equipo:'Elige el equipo y haz clic donde va.',texto:'Haz clic donde va el texto.',lapiz:'Arrastra para dibujar.',linea:'Arrastra. Con Mayús sale recta.',flecha:'Arrastra hacia donde apunta.',rect:'Arrastra. Con Mayús sale cuadrado.',elipse:'Arrastra. Con Mayús sale círculo.',borrador:'Pasa sobre lo que quieres borrar.'},
 COLORES=[['#1f2933','Negro'],['#6b7280','Gris'],['#c4161c','Rojo'],['#e8590c','Naranjo'],['#f2b705','Amarillo'],['#1f8f3a','Verde'],['#1769c2','Azul'],['#7b3fc4','Morado']],GROSOR=[1,2,4,8],LETRA={1:11,2:14,4:20,8:30};
let HER='sel',EST={c:'#1f2933',g:2,d:'',r:''},multi=new Set(),fut=[],G=null,mio=false;
const fm=()=>S.forms||(S.forms=[]),vacia=()=>!S.nodes.length&&!fm().length,foto=()=>JSON.stringify({nodes:S.nodes,links:S.links,forms:fm()});
const cajaF=q=>{const X=q.p?q.p.filter((_,i)=>i%2==0):[q.x1,q.x2],Y=q.p?q.p.filter((_,i)=>i%2):[q.y1,q.y2],m=q.g/2+(q.f=='flecha'?q.g*2+4:0),mi=a=>a.reduce((u,v)=>Math.min(u,v)),ma=a=>a.reduce((u,v)=>Math.max(u,v));return[mi(X)-m,mi(Y)-m,ma(X)+m,ma(Y)+m]};
// Dibuja una figura dentro del SVG. on: seleccionada, con puntos para cambiar el tamaño
function figura(q,p,final,on){
 const g=el('g',final?{}:{'data-f':q.id},p),tr={stroke:q.c,'stroke-width':q.g,'stroke-linecap':'round','stroke-linejoin':'round',...(q.d?{'stroke-dasharray':`${q.g*2+4} ${q.g*2+3}`}:{})},ll=/^(rect|elipse)$/.test(q.f)&&q.r?{fill:q.c,'fill-opacity':q.r=='s'?.16:1}:{fill:'none'};
 const x=Math.min(q.x1,q.x2),y=Math.min(q.y1,q.y2),w=Math.abs(q.x2-q.x1),h=Math.abs(q.y2-q.y1);let t,a;
 if(q.f=='rect'){t='rect';a={x,y,width:w,height:h,rx:3}}
 else if(q.f=='elipse'){t='ellipse';a={cx:x+w/2,cy:y+h/2,rx:w/2,ry:h/2}}
 else{t='path';if(q.p){let s=`M${q.p[0]} ${q.p[1]}`;for(let i=2;i<q.p.length-2;i+=2)s+=`Q${q.p[i]} ${q.p[i+1]} ${(q.p[i]+q.p[i+2])/2} ${(q.p[i+1]+q.p[i+3])/2}`;a={d:s+`L${q.p.at(-2)} ${q.p.at(-1)}`}}
  else{let{x2:X,y2:Y}=q;if(q.f=='flecha'){const u=Math.atan2(Y-q.y1,X-q.x1),k=q.g*3+7,pt=(d,o)=>`${(q.x2-Math.cos(u+o)*d).toFixed(1)} ${(q.y2-Math.sin(u+o)*d).toFixed(1)}`;el('path',{d:`M${q.x2} ${q.y2}L${pt(k,.45)}L${pt(k,-.45)}z`,fill:q.c},g);X-=Math.cos(u)*k*.8;Y-=Math.sin(u)*k*.8}a={d:`M${q.x1} ${q.y1}L${X} ${Y}`}}}
 if(on)el(t,{...a,fill:'none',stroke:'#1769c2','stroke-opacity':.35,'stroke-width':q.g+6},g);
 el(t,{...a,...ll,...tr},g);
 if(!final)el(t,{...a,fill:'none',stroke:'#fff','stroke-opacity':0,'stroke-width':Math.max(14,q.g),'pointer-events':'stroke'},g);
 if(on&&!q.p&&sel==q.id)for(const h of /^(linea|flecha)$/.test(q.f)?['x1 y1','x2 y2']:['x1 y1','x2 y1','x1 y2','x2 y2']){const[a,b]=h.split(' ');el('circle',{'data-h':h,cx:q[a],cy:q[b],r:6/zoom,fill:'#fff',stroke:'#1769c2','stroke-width':2/zoom},g)}
}
const figuras=(s,final,atras)=>fm().forEach(q=>{if(!!q.a==atras)figura(q,s,final,!final&&(sel==q.id||multi.has(q.id)))});
// Figuras leídas de un archivo: solo valores conocidos
const COL=/^#[0-9a-f]{6}$/i,formasDe=l=>(Array.isArray(l)?l:[]).slice(0,5000).map(q=>{if(!q||!FORMAS.includes(q.f))return;const n=x=>Number.isFinite(x)?Math.max(-1e6,Math.min(1e6,x)):0,o={id:'f'+seq++,f:q.f,c:COL.test(q.c)?q.c:'#1f2933',g:GROSOR.includes(q.g)?q.g:2,d:q.d?'1':'',r:['s','t'].includes(q.r)?q.r:'',a:!!q.a};
 if(q.f=='lapiz'){if(!Array.isArray(q.p)||q.p.length<4)return;o.p=q.p.slice(0,20000).map(n);if(o.p.length%2)o.p.pop()}else for(const k of ['x1','y1','x2','y2'])o[k]=n(q[k]);return o}).filter(Boolean);

function quitar(ids){S.links=S.links.filter(l=>!ids.has(l.id)&&!ids.has(l.a)&&!ids.has(l.b));S.nodes=S.nodes.filter(n=>!ids.has(n.id));S.forms=fm().filter(q=>!ids.has(q.id));S.nodes.forEach(n=>{if(ids.has(n.p)){delete n.p;delete n.r}})}
function borrar(){const ids=new Set(multi.size?multi:sel?[sel]:[]);if(!ids.size)return;antes();quitar(ids);multi.clear();sel=null;panel();pintar()}
const marcados=()=>multi.size?[...multi]:sel?[sel]:[];
function duplicar(){const ids=new Set(marcados()),ns=S.nodes.filter(n=>ids.has(n.id)),fs=fm().filter(q=>ids.has(q.id));if(!ns.length&&!fs.length)return;antes();const M={};
 const a=ns.map(n=>{const c=structuredClone(n);M[n.id]=c.id='n'+seq++;c.x+=32;c.y+=32;delete c.p;if(c.r=='cpe'||c.r=='net')delete c.r;return c}),b=fs.map(q=>mover({...structuredClone(q),id:'f'+seq++},24,24));
 S.nodes.push(...a);S.links.push(...S.links.filter(l=>M[l.a]&&M[l.b]).map(l=>({id:'l'+seq++,a:M[l.a],b:M[l.b],l:l.l,k:l.k,...(l.c?{c:l.c}:{}),...(l.w?{w:l.w}:{})})));fm().push(...b);
 const n=[...a,...b].map(x=>x.id);multi=new Set(n.length>1?n:[]);sel=n.length==1?n[0]:null;panel();pintar()}
const mover=(q,dx,dy)=>{if(q.p)q.p=q.p.map((v,i)=>v+(i%2?dy:dx));else{q.x1+=dx;q.x2+=dx;q.y1+=dy;q.y2+=dy}return q};
function capa(){const l=fm().filter(q=>marcados().includes(q.id));if(!l.length)return;antes();const v=!l[0].a;l.forEach(q=>q.a=v);pintar()}
// El estilo se aplica a lo seleccionado y queda para lo próximo que se dibuje
function estilo(k,v){EST[k]=v;const ids=new Set(marcados()),fs=fm().filter(q=>ids.has(q.id)),ts=S.nodes.filter(n=>ids.has(n.id)&&n.t=='texto'),ls=S.links.filter(l=>ids.has(l.id));
 if(k=='c'||k=='g'?fs.length+ts.length+ls.length:fs.length){antes();fs.forEach(q=>q[k]=v);if(k=='c'){ts.forEach(n=>n.c=v);ls.forEach(l=>l.c=v)}if(k=='g'){ts.forEach(n=>n.z=LETRA[v]);ls.forEach(l=>l.w=v)}pintar()}else verEstilo()}
function herramienta(h){HER=h;if(h!='sel'){une=null;sel=null;multi.clear();panel()}pintar()}

// ---------- Barra ----------
const icono=d=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
function verEstilo(){
 const ids=marcados(),q=fm().find(x=>ids.includes(x.id)),t=S.nodes.find(n=>ids.includes(n.id)&&n.t=='texto'),l=S.links.find(x=>ids.includes(x.id)),hay=ids.length>0,dib=FORMAS.includes(HER),E=q||(t?{c:t.c||'#111827',g:+Object.keys(LETRA).find(k=>LETRA[k]==(t.z||14))}:l?{c:l.c||KD[l.k||''][0],g:l.w||2}:EST),
  letra=HER=='texto'||!q&&!!t,ve=(i,v)=>{$(i).hidden=!v};
 document.querySelectorAll('#dib button').forEach(b=>{const on=b.dataset.h==HER&&une===null;b.className=on?'on':'';b.setAttribute('aria-pressed',on)});
 $('lienzo').dataset.h=HER;
 $('eay').textContent=multi.size?`${multi.size} seleccionados`:AYUDA[HER]||'';ve('eay',$('eay').textContent);
 ve('eqd',HER=='equipo');const nada=!hay&&HER=='sel',col=nada||dib||HER=='texto'||q||t||l;ve('eco',col);ve('egr',col);ve('etr',nada||dib||q);ve('ere',nada||/^(rect|elipse)$/.test(HER)||q&&/^(rect|elipse)$/.test(q.f));
 ve('edu',S.nodes.some(n=>ids.includes(n.id))||q);ve('eca',q);ve('ebo',hay);
 $('eca').textContent=q&&q.a?'Traer adelante':'Enviar atrás';
 document.querySelectorAll('#eco button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.c==E.c));$('ecl').value=E.c;
 const g=$('egr');g.setAttribute('aria-label',letra?'Tamaño del texto':'Grosor');g.title=g.getAttribute('aria-label');[...g.options].forEach((o,i)=>o.text=(letra?['Letra chica','Letra normal','Letra grande','Letra muy grande']:['Línea fina','Línea normal','Línea gruesa','Línea muy gruesa'])[i]);g.value=E.g;$('etr').value=E.d||'';$('ere').value=E.r||'';
 $('rz').disabled=!fut.length;
}
function iniciarDibujo(){
 $('dib').innerHTML=HERS.map(([k,t,c,d])=>`<button type="button" data-h="${k}" title="${t} (${c})" aria-label="${t}" aria-keyshortcuts="${c}">${icono(d)}</button>`).join('');
 $('est').innerHTML=`<select id="eqd" aria-label="Equipo para poner"></select><span id="eco" role="group" aria-label="Color">${COLORES.map(([c,n])=>`<button type="button" data-c="${c}" title="${n}" aria-label="${n}" style="--c:${c}"></button>`).join('')}<input type="color" id="ecl" title="Otro color" aria-label="Otro color"></span><select id="egr">${GROSOR.map(g=>`<option value="${g}"></option>`).join('')}</select><select id="etr" aria-label="Tipo de línea" title="Tipo de línea"><option value="">Continua</option><option value="1">Segmentada</option></select><select id="ere" aria-label="Relleno" title="Relleno"><option value="">Sin relleno</option><option value="s">Relleno suave</option><option value="t">Relleno sólido</option></select><button type="button" id="edu" title="Duplicar (Ctrl+D)">Duplicar</button><button type="button" id="eca"></button><button type="button" id="ebo" title="Eliminar (Supr)">Eliminar</button><span id="eay"></span>`;
 for(const k in T)if(k!='texto')$('eqd').add(new Option(T[k][0],k));$('eqd').value='switch';
 document.querySelectorAll('#dib button').forEach(b=>b.onclick=()=>herramienta(HER==b.dataset.h?'sel':b.dataset.h));
 document.querySelectorAll('#eco button').forEach(b=>b.onclick=()=>estilo('c',b.dataset.c));$('ecl').onchange=()=>estilo('c',$('ecl').value);
 $('egr').onchange=()=>estilo('g',+$('egr').value);$('etr').onchange=()=>estilo('d',$('etr').value);$('ere').onchange=()=>estilo('r',$('ere').value);
 $('edu').onclick=duplicar;$('eca').onclick=capa;$('ebo').onclick=borrar;
 $('rz').onclick=()=>{const h=fut.pop();if(!h)return;hist.push(foto());Object.assign(S,JSON.parse(h));AUTO=false;tocado=true;sel=null;multi.clear();panel();pintar()};

 // ---------- Puntero ----------
 const z=$('lienzo'),svg=()=>z.querySelector('svg'),en=e=>{const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(G.inv);return[p.x,p.y]},r4=v=>Math.round(v/4)*4;
 const empieza=(e,o)=>{const s=svg();e.preventDefault();e.stopImmediatePropagation();mio=true;G={...o,id:e.pointerId,toque:e.pointerType=='touch',cx:e.clientX,cy:e.clientY,inv:s.getScreenCTM().inverse(),vb:['viewBox','width','height'].map(k=>[k,s.getAttribute(k)])};[G.x,G.y]=en(e)};
 // Mientras se mueve algo se conserva el encuadre
 const fijo=()=>{if(!G)return;const{s}=dibujo(false);G.vb.forEach(([k,v])=>s.setAttribute(k,v));s.setAttribute('overflow','visible');z.replaceChildren(s)},prox=()=>{if(!G.r)G.r=requestAnimationFrame(()=>{if(G){G.r=0;fijo()}})};
 const suelta=()=>{if(G&&G.r)cancelAnimationFrame(G.r);G=null};
 const elegirF=id=>{multi.clear();sel=id;panel();pintar()};
 const recto=(q,a,b,X,Y,e)=>{const ox=q[a=='x1'?'x2':'x1'],oy=q[b=='y1'?'y2':'y1'];if(e.shiftKey){const dx=X-ox,dy=Y-oy;if(/^(linea|flecha)$/.test(q.f)){const u=Math.round(Math.atan2(dy,dx)/(Math.PI/4))*Math.PI/4,k=Math.abs(Math.sin(2*u))>.5?(Math.abs(dx)+Math.abs(dy))/2*Math.SQRT2:Math.max(Math.abs(dx),Math.abs(dy));X=ox+Math.cos(u)*k;Y=oy+Math.sin(u)*k}else{const k=Math.max(Math.abs(dx),Math.abs(dy));X=ox+(dx<0?-k:k);Y=oy+(dy<0?-k:k)}}q[a]=r4(X);q[b]=r4(Y)};
 const goma=e=>{const t=document.elementFromPoint(e.clientX,e.clientY),g=t&&z.contains(t)&&t.closest('[data-n],[data-l],[data-f]');if(!g)return;const id=g.dataset.n||g.dataset.l||g.dataset.f;G.ids.add(id);z.querySelectorAll(`[data-n="${id}"],[data-l="${id}"],[data-f="${id}"]`).forEach(x=>x.style.display='none')};
 z.addEventListener('pointerdown',e=>{mio=false;if(G){e.stopImmediatePropagation();return}if(e.button||une!==null||e.target==z&&(e.offsetX>=z.clientWidth||e.offsetY>=z.clientHeight))return;
  const g=e.target.closest('[data-n],[data-l],[data-f]'),d=g?g.dataset:{},h=e.target.dataset.h;
  if(HER=='sel'){const id=d.n||d.f;
   if(h&&e.target!=z){const q=fm().find(x=>x.id==d.f);if(q)return empieza(e,{k:'talla',q,h:h.split(' ')})}
   if(id&&multi.has(id)||d.f){if(!multi.has(id)){multi.clear();if(sel!=id){sel=id;panel()}}const ids=new Set(marcados());
    return empieza(e,{k:'mover',f:d.f,ns:S.nodes.filter(n=>ids.has(n.id)).map(n=>[n,n.x,n.y]),fs:fm().filter(q=>ids.has(q.id)).map(q=>[q,structuredClone(q)])})}
   if(multi.size){multi.clear();pintar()}
   if(!g&&e.pointerType!='touch')empieza(e,{k:'marco'});
   return}
  if(HER=='borrador'){empieza(e,{k:'goma',ids:new Set()});return goma(e)}
  if(FORMAS.includes(HER)){empieza(e,{k:'nueva'});const x=r4(G.x),y=r4(G.y);G.q={id:'f'+seq++,f:HER,c:EST.c,g:EST.g,d:EST.d,r:EST.r,a:/^(rect|elipse)$/.test(HER),...(HER=='lapiz'?{p:[+G.x.toFixed(1),+G.y.toFixed(1)]}:{x1:x,y1:y,x2:x,y2:y})};return}
  empieza(e,{k:'clic'})},true);
 addEventListener('pointermove',e=>{if(!G||e.pointerId!=G.id)return;const[X,Y]=en(e),lejos=Math.hypot(e.clientX-G.cx,e.clientY-G.cy)>=4;
  if(G.k=='goma'){for(const c of e.getCoalescedEvents?.()||[e])goma(c);return goma(e)}
  if(!G.v){if(!lejos)return;G.v=true;if(G.k=='mover'||G.k=='talla')antes()}
  if(G.k=='nueva'){const q=G.q;if(q.p){for(const c of e.getCoalescedEvents?.().length?e.getCoalescedEvents():[e]){const[a,b]=en(c);if(q.p.length<20000&&Math.hypot(a-q.p.at(-2),b-q.p.at(-1))>2/zoom)q.p.push(+a.toFixed(1),+b.toFixed(1))}}else recto(q,'x2','y2',X,Y,e);
   const s=svg();s.setAttribute('overflow','visible');if(G.e)G.e.remove();figura(q,s,true);G.e=s.lastChild}
  else if(G.k=='marco'){if(!G.e)G.e=el('rect',{fill:'#1769c2','fill-opacity':.08,stroke:'#1769c2','stroke-width':1.5/zoom,'stroke-dasharray':`${5/zoom} ${4/zoom}`},svg());for(const[k,v]of Object.entries({x:Math.min(X,G.x),y:Math.min(Y,G.y),width:Math.abs(X-G.x),height:Math.abs(Y-G.y)}))G.e.setAttribute(k,v)}
  else if(G.k=='talla'){recto(G.q,...G.h,X,Y,e);prox()}
  else if(G.k=='mover'){const dx=r4(X-G.x),dy=r4(Y-G.y),ids=new Set(G.ns.map(q=>q[0].id));for(const[n,x,y]of G.ns){n.x=x+dx;n.y=y+dy}S.links.forEach(l=>{if(ids.has(l.a)||ids.has(l.b))delete l.gx});for(const[q,o]of G.fs)Object.assign(q,mover(structuredClone(o),dx,dy));prox()}});
 const fin=e=>{if(!G||e.pointerId!=G.id)return;const g=G,[X,Y]=en(e),bien=e.type=='pointerup';suelta();
  if(g.k=='nueva'){if(bien&&g.v&&(g.q.p?g.q.p.length>3:Math.hypot(g.q.x2-g.q.x1,g.q.y2-g.q.y1)>=8)){antes();fm().push(g.q);if(!g.q.p){HER='sel';return elegirF(g.q.id)}}return pintar()}
  if(g.k=='goma'){if(bien&&g.ids.size){antes();quitar(g.ids)}return pintar()}
  if(g.k=='marco'){const a=[Math.min(X,g.x),Math.max(X,g.x),Math.min(Y,g.y),Math.max(Y,g.y)],cab=(x,y)=>x>=a[0]&&x<=a[1]&&y>=a[2]&&y<=a[3],l=g.v&&bien?[...S.nodes.filter(n=>cab(n.x,n.y+alto(n)/2)),...fm().filter(q=>{const[x0,y0,x1,y1]=cajaF(q);return cab(x0,y0)&&cab(x1,y1)})].map(n=>n.id):[];
   sel=l.length==1?l[0]:null;multi=new Set(l.length>1?l:[]);panel();return pintar()}
  if(g.k=='clic'&&bien){const p={x:r4(X),y:r4(Y)},pon=o=>{antes();const n={id:'n'+seq++,d:[],...p,...o};S.nodes.push(n);HER='sel';elegirF(n.id)};
   if(HER=='equipo'){const t=$('eqd').value;return pon({t,n:T[t][0],y:p.y-28})}
   const{c,g:k}=EST;return escribir('Texto','',e.clientX,e.clientY,v=>{if(v)pon({t:'texto',n:v.slice(0,300),c,z:LETRA[k],y:p.y-14})})}
  pintar();if(g.k=='mover'&&!g.v&&g.toque&&g.f)menuFigura(e.clientX,e.clientY)};
 addEventListener('pointerup',fin);addEventListener('pointercancel',fin);
 z.addEventListener('click',e=>{if(mio){mio=false;e.stopImmediatePropagation()}},true);
 z.addEventListener('contextmenu',e=>{if(G){e.preventDefault();return e.stopImmediatePropagation()}if(une!==null)return;const g=e.target.closest('[data-n],[data-f]'),id=g&&(g.dataset.n||g.dataset.f);
  if(HER!='sel'){HER='sel';verEstilo()}
  if(id&&(multi.has(id)||g.dataset.f)){e.preventDefault();e.stopImmediatePropagation();if(!multi.has(id))elegirF(id);return menuFigura(e.clientX,e.clientY)}
  if(multi.size){multi.clear();pintar()}},true);
 const menuFigura=(x,y)=>menu(multi.size?`${multi.size} seleccionados`:'Figura',[['Duplicar',duplicar],fm().some(q=>marcados().includes(q.id))&&[$('eca').textContent,capa],['Eliminar',borrar,'rojo']],x,y);

 // ---------- Teclado ----------
 addEventListener('keydown',e=>{const a=document.activeElement;if(!$('menu').hidden||a&&a.closest('input,textarea,select'))return;const k=e.key.toLowerCase(),ct=e.ctrlKey||e.metaKey,ya=()=>{e.preventDefault();e.stopImmediatePropagation()};
  if(k=='escape'){if(une!==null)return;if(G){if(G.v&&/mover|talla/.test(G.k)){Object.assign(S,JSON.parse(hist.pop()))}suelta();ya();return pintar()}if(HER!='sel'){ya();return herramienta('sel')}if(sel||multi.size){ya();sel=null;multi.clear();panel();pintar()}return}
  if(G)return;const aqui=!a||a==document.body||$('visor').contains(a);if(!aqui)return;
  if(ct&&k=='z'){ya();return $(e.shiftKey?'rz':'dz').click()}if(ct&&k=='y'){ya();return $('rz').click()}
  if(ct&&k=='d'&&marcados().length){ya();return duplicar()}
  if(ct||e.altKey)return;
  if(k=='delete'||k=='backspace'){if(multi.size||sel){ya();borrar()}return}
  const m={arrowleft:[-4,0],arrowright:[4,0],arrowup:[0,-4],arrowdown:[0,4]}[k],ids=new Set(marcados());
  if(m&&(multi.size||fm().some(q=>q.id==sel))){ya();antes();S.nodes.forEach(n=>{if(ids.has(n.id)){n.x+=m[0];n.y+=m[1]}});S.links.forEach(l=>{if(ids.has(l.a)||ids.has(l.b))delete l.gx});fm().forEach(q=>{if(ids.has(q.id))mover(q,...m)});return pintar()}
  const h=HERS.find(q=>q[2].toLowerCase()==k);if(h){ya();herramienta(h[0])}},true);
}
