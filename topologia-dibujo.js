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
 COLORES=[['#1f2933','Negro'],['#6b7280','Gris'],['#c4161c','Rojo'],['#e8590c','Naranjo'],['#f2b705','Amarillo'],['#1f8f3a','Verde'],['#1769c2','Azul'],['#7b3fc4','Morado']],GROSOR=[1,2,4,8],
 LETRAS={'':['Arial','Arial, Helvetica, sans-serif'],verdana:['Verdana','Verdana, Geneva, sans-serif'],trebuchet:['Trebuchet','"Trebuchet MS", Helvetica, sans-serif'],georgia:['Georgia','Georgia, serif'],times:['Times','"Times New Roman", Times, serif'],courier:['Courier','"Courier New", Courier, monospace']},
 // Estilos listos para el cuadro. '' quita el color
 MODELOS=[['Sin cuadro',{bg:'',bc:'',c:'#1f2933'}],['Nota',{bg:'#fff3bf',bc:'#e0a800',c:'#3d2f00'}],['Celeste',{bg:'#dcebfb',bc:'#1769c2',c:'#0b3a6e'}],['Verde',{bg:'#dcfadc',bc:'#1f8f3a',c:'#0f4d1e'}],['Alerta',{bg:'#fdeced',bc:'#c4161c',c:'#8f0f14'}],['Oscuro',{bg:'#1f2933',bc:'#1f2933',c:'#ffffff'}]];
let HER='sel',EST={c:'#1f2933',g:2,d:'',r:'',k:''},TX={c:'#1f2933',z:14},OBJ='c',multi=new Set(),fut=[],G=null,mio=false;
const fm=()=>S.forms||(S.forms=[]),vacia=()=>!S.nodes.length&&!fm().length,foto=()=>JSON.stringify({nodes:S.nodes,links:S.links,forms:fm()});
const cajaF=q=>{const X=q.p?q.p.filter((_,i)=>i%2==0):[q.x1,q.x2],Y=q.p?q.p.filter((_,i)=>i%2):[q.y1,q.y2],m=q.g/2+(q.f=='flecha'?q.g*2+4:0),mi=a=>a.reduce((u,v)=>Math.min(u,v)),ma=a=>a.reduce((u,v)=>Math.max(u,v));return[mi(X)-m,mi(Y)-m,ma(X)+m,ma(Y)+m]};
// Dibuja una figura dentro del SVG. on: seleccionada, con puntos para cambiar el tamaño
function figura(q,p,final,on){
 const g=el('g',final?{}:{'data-f':q.id},p),tr={stroke:q.c,'stroke-width':q.g,'stroke-linecap':'round','stroke-linejoin':'round',...(q.d?{'stroke-dasharray':`${q.g*2+4} ${q.g*2+3}`}:{})},ll=/^(rect|elipse)$/.test(q.f)&&q.r?{fill:q.k||q.c,'fill-opacity':q.r=='s'?q.k?.45:.16:1}:{fill:'none'};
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
const COL=/^#[0-9a-f]{6}$/i,formasDe=l=>(Array.isArray(l)?l:[]).slice(0,5000).map(q=>{if(!q||!FORMAS.includes(q.f))return;const n=x=>Number.isFinite(x)?Math.max(-1e6,Math.min(1e6,x)):0,o={id:'f'+seq++,f:q.f,c:COL.test(q.c)?q.c:'#1f2933',g:GROSOR.includes(q.g)?q.g:2,d:q.d?'1':'',r:['s','t'].includes(q.r)?q.r:'',k:COL.test(q.k)?q.k:'',a:!!q.a};
 if(q.f=='lapiz'){if(!Array.isArray(q.p)||q.p.length<4)return;o.p=q.p.slice(0,20000).map(n);if(o.p.length%2)o.p.pop()}else for(const k of ['x1','y1','x2','y2'])o[k]=n(q[k]);return o}).filter(Boolean);

// ---------- Cuadros de texto ----------
// n.c letra, n.z tamaño, n.ff fuente, n.b=0 sin negrita, n.i cursiva, n.u subrayado, n.al alineación, n.bg fondo, n.bo opacidad, n.bc borde, n.bw grosor, n.bd tipo, n.br esquinas, n.m margen, n.so sombra, n.w y n.h medida fija
const estiloDe=n=>{const o={},num=(k,a,b)=>{if(Number.isFinite(n[k]))o[k]=Math.max(a,Math.min(b,n[k]))};for(const k of ['c','bg','bc'])if(COL.test(n[k])||n[k]===''&&k!='c')o[k]=n[k];num('z',6,200);num('bo',0,1);num('bw',0,20);num('br',0,100);num('m',0,100);num('w',20,5000);num('h',10,5000);if(n.ff&&Object.hasOwn(LETRAS,n.ff))o.ff=n.ff;if(n.b===0)o.b=0;for(const k of ['i','u','so'])if(n[k])o[k]=1;if(['i','d'].includes(n.al))o.al=n.al;if(['s','p'].includes(n.bd))o.bd=n.bd;return o};
const CTX=document.createElement('canvas').getContext('2d'),mide=(n,t)=>{CTX.font=`${n.i?'italic ':''}${n.b===0?400:700} ${n.z||14}px ${LETRAS[n.ff||''][1]}`;return CTX.measureText(t).width};
// Renglones del texto. Con ancho fijo se cortan las palabras que no caben
function renglones(n){if(!n.w)return n.n.split('\n');const a=Math.max(8,n.w-2*(n.m??8)),o=[];for(const p of n.n.split('\n')){let l='';for(let w of p.split(' ')){const t=l?l+' '+w:w;if(mide(n,t)<=a){l=t;continue}if(l)o.push(l);while(w.length>1&&mide(n,w)>a){let i=w.length-1;while(i>1&&mide(n,w.slice(0,i))>a)i--;o.push(w.slice(0,i));w=w.slice(i)}l=w}o.push(l)}return o}
function cajaT(n){const l=renglones(n),z=n.z||14,m=n.m??8,w=(n.w||Math.max(40,...l.map(t=>mide(n,t)+2*m)))/2,h=Math.max(n.h||0,l.length*(z+4)+2*Math.max(0,m-3));return{i:w,d:w,h,b:h}}
const bordeDe=(n,def)=>{const c=n.bc===undefined?def:n.bc,g=n.bw??1.5;return c&&g?{stroke:c,'stroke-width':g,...(n.bd?{'stroke-dasharray':n.bd=='s'?`${g*3+3} ${g*2+2}`:`${g} ${g*1.5+2}`}:{})}:{stroke:'none'}};
function cuadroTexto(n,g,c,on){const z=n.z||14,m=n.m??8,l=renglones(n),x=-c.i,w=c.i+c.d,y0=(c.h-l.length*(z+4))/2+z-1;
 if(n.so&&n.bg)el('rect',{x:x+3,y:3,width:w,height:c.h,rx:n.br??4,fill:'#000','fill-opacity':.22},g);
 if(n.bg===undefined&&!fm().length)el('rect',{x,y:0,width:w,height:c.h,fill:'#fff','fill-opacity':.85},g);
 if(n.bg||n.bc)el('rect',{x,y:0,width:w,height:c.h,rx:n.br??4,fill:n.bg||'none','fill-opacity':n.bo??1,...bordeDe(n)},g);
 const tx=n.al=='i'?x+m:n.al=='d'?x+w-m:0;l.forEach((t,j)=>el('text',{x:tx,y:y0+(z+4)*j,'text-anchor':n.al=='i'?'start':n.al=='d'?'end':'middle','font-size':z,'font-family':LETRAS[n.ff||''][1],'font-weight':n.b===0?400:700,...(n.i?{'font-style':'italic'}:{}),...(n.u?{'text-decoration':'underline'}:{}),fill:n.c||'#111827'},g,t));
 return()=>{if(on&&sel==n.id)for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[1,1]])el('circle',{'data-h':`${a} ${b}`,cx:a<0?x:x+w,cy:b<0?0:c.h,r:6/zoom,fill:'#fff',stroke:'#1769c2','stroke-width':2/zoom},g)}}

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
const conCuadro=n=>n.t=='texto'||n.t=='red',elegidos=()=>{const ids=new Set(marcados());return{fs:fm().filter(q=>ids.has(q.id)),ts:S.nodes.filter(n=>ids.has(n.id)&&conCuadro(n)),ls:S.links.filter(l=>ids.has(l.id))}};
let vivo=false;const historia=()=>{if(!vivo)antes()};
function estilo(k,v){const{fs,ts,ls}=elegidos();if(!ts.length&&HER!='texto')EST[k]=v;
 const f=k=='c'||k=='g'?[...fs,...ls]:fs;if(!f.length)return verEstilo();historia();fs.forEach(q=>q[k]=v);if(k=='c')ls.forEach(l=>l.c=v);if(k=='g')ls.forEach(l=>l.w=v);pintar()}
// Estilo del cuadro de texto o de red
function cuadro(o){const{ts}=elegidos();const pon=n=>{for(const k in o)if(o[k]===undefined)delete n[k];else n[k]=o[k]};if(ts.some(n=>n.t=='texto')||HER=='texto'){pon(TX);delete TX.w;delete TX.h}if(!ts.length)return verEstilo();historia();ts.forEach(pon);pintar()}
function color(v){const{fs,ts,ls}=elegidos();if(ts.length||HER=='texto')cuadro(OBJ=='bg'?{bg:v}:OBJ=='bc'?{bc:v}:{c:v||'#1f2933'});
 if(fs.length||ls.length||!ts.length&&HER!='texto'){if(OBJ=='bg'){historia();vivo=true;estilo('k',v);estilo('r',v?(elegidos().fs[0]||EST).r||'t':'');vivo=false}else if(v)estilo('c',v)}}
function herramienta(h){HER=h;if(h!='sel'){une=null;sel=null;multi.clear();panel()}pintar()}

// ---------- Barra ----------
const icono=d=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
function verEstilo(){
 const ids=marcados(),{fs,ts,ls}=elegidos(),q=fs[0],l=ls[0],n=ts[0],T0=n||(HER=='texto'?TX:null),hay=ids.length>0,dib=FORMAS.includes(HER),nada=!hay&&HER=='sel',cerrada=x=>/^(rect|elipse)$/.test(x),ve=(i,v)=>{$(i).hidden=!v};
 document.querySelectorAll('#dib button').forEach(b=>{const on=b.dataset.h==HER&&une===null;b.className=on?'on':'';b.setAttribute('aria-pressed',on)});
 $('lienzo').dataset.h=HER;
 $('eay').textContent=multi.size?`${multi.size} seleccionados`:AYUDA[HER]||(n&&n.t=='texto'?'Doble clic para cambiar el texto.':'');ve('eay',$('eay').textContent);
 // De qué es el color: letra, fondo o borde
 const op=T0?[['c','Letra'],['bg','Fondo'],['bc','Borde']]:q&&cerrada(q.f)||cerrada(HER)||nada?[['c','Línea'],['bg','Fondo']]:[['c','Línea']];if(!op.some(o=>o[0]==OBJ))OBJ='c';
 const ob=$('eob');if(ob.dataset.o!=String(op)){ob.dataset.o=op;ob.replaceChildren(...op.map(([k,t])=>new Option(t,k)))}ob.value=OBJ;
 const col=nada||dib||HER=='texto'||q||n||l,E=T0||q||(l?{c:l.c||KD[l.k||''][0],g:l.w||2}:EST),red=n&&n.t=='red',cv=OBJ=='bg'?T0?E.bg??(red?'#dcfadc':''):E.r?E.k||E.c:'':OBJ=='bc'?E.bc??(red?'#1fa01f':''):E.c||(red?ROJO:'#111827');
 ve('eob',col&&op.length>1);ve('eco',col);ve('eno',OBJ!='c');ve('eqd',HER=='equipo');ve('egr',nada||dib||q||l);ve('etr',nada||dib||q);ve('ere',nada||cerrada(HER)||q&&cerrada(q.f));
 for(const i of ['eff','ezz','eti'])ve(i,HER=='texto'||n&&n.t=='texto');ve('ecu',T0);
 ve('edu',S.nodes.some(x=>ids.includes(x.id))||q);ve('eca',q);ve('ebo',hay);$('eca').textContent=q&&q.a?'Traer adelante':'Enviar atrás';
 document.querySelectorAll('#eco button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.c==cv));if(cv)$('ecl').value=cv;
 $('egr').value=E.g||2;$('etr').value=E.d||'';$('ere').value=E.r||'';
 if(T0){$('eff').value=T0.ff||'';if(document.activeElement!=$('ezz'))$('ezz').value=T0.z||14;for(const[k,on]of[['b',T0.b!==0],['i',!!T0.i],['u',!!T0.u]]){const b=$('eti').querySelector(`[data-t=${k}]`);b.className=on?'on':'';b.setAttribute('aria-pressed',on)}
  const v={bw:T0.bw??1.5,br:T0.br??4,bo:Math.round((1-(T0.bo??1))*100),m:T0.m??8};for(const k in v)if(document.activeElement!=$('cu_'+k)||$('cu_'+k).type=='range')$('cu_'+k).value=v[k];$('cu_bd').value=T0.bd||'';$('cu_al').value=T0.al||'';$('cu_so').checked=!!T0.so;$('cu_w').disabled=!(T0.w||T0.h);
  for(const x of ['cu_al','cu_m','cu_so','cu_w'])$(x).closest('label,button').hidden=!!red}
 else $('cua').hidden=true;$('ecu').setAttribute('aria-expanded',!$('cua').hidden);
 $('rz').disabled=!fut.length;
}
function iniciarDibujo(){
 $('dib').innerHTML=HERS.map(([k,t,c,d])=>`<button type="button" data-h="${k}" title="${t} (${c})" aria-label="${t}" aria-keyshortcuts="${c}">${icono(d)}</button>`).join('');
 $('est').innerHTML=`<select id="eqd" aria-label="Equipo para poner"></select><select id="eob" aria-label="Qué color cambiar" title="Qué color cambiar"></select><span id="eco" role="group" aria-label="Color">${COLORES.map(([c,n])=>`<button type="button" data-c="${c}" title="${n}" aria-label="${n}" style="--c:${c}"></button>`).join('')}<button type="button" id="eno" data-c="" title="Sin color" aria-label="Sin color"></button><input type="color" id="ecl" title="Otro color" aria-label="Otro color"></span><select id="egr" aria-label="Grosor" title="Grosor">${GROSOR.map((g,i)=>`<option value="${g}">${['Línea fina','Línea normal','Línea gruesa','Línea muy gruesa'][i]}</option>`).join('')}</select><select id="eff" aria-label="Fuente" title="Fuente">${Object.entries(LETRAS).map(([k,v])=>`<option value="${k}">${v[0]}</option>`).join('')}</select><input type="number" id="ezz" min="6" max="200" aria-label="Tamaño de letra" title="Tamaño de letra"><span id="eti" role="group" aria-label="Estilo de letra"><button type="button" data-t="b" title="Negrita" aria-label="Negrita"><b>N</b></button><button type="button" data-t="i" title="Cursiva" aria-label="Cursiva"><i>K</i></button><button type="button" data-t="u" title="Subrayado" aria-label="Subrayado"><u>S</u></button></span><button type="button" id="ecu" aria-expanded="false" aria-controls="cua">Cuadro…</button><select id="etr" aria-label="Tipo de línea" title="Tipo de línea"><option value="">Continua</option><option value="1">Segmentada</option></select><select id="ere" aria-label="Relleno" title="Relleno"><option value="">Sin relleno</option><option value="s">Relleno suave</option><option value="t">Relleno sólido</option></select><button type="button" id="edu" title="Duplicar (Ctrl+D)">Duplicar</button><button type="button" id="eca"></button><button type="button" id="ebo" title="Eliminar (Supr)">Eliminar</button><span id="eay"></span>`;
 for(const k in T)if(k!='texto')$('eqd').add(new Option(T[k][0],k));$('eqd').value='switch';
 document.querySelectorAll('#dib button').forEach(b=>b.onclick=()=>herramienta(HER==b.dataset.h?'sel':b.dataset.h));
 document.querySelectorAll('#eco button').forEach(b=>b.onclick=()=>color(b.dataset.c));$('ecl').onchange=()=>color($('ecl').value);
 $('egr').onchange=()=>estilo('g',+$('egr').value);$('etr').onchange=()=>estilo('d',$('etr').value);$('ere').onchange=()=>estilo('r',$('ere').value);
 $('eob').onchange=()=>{OBJ=$('eob').value;verEstilo()};$('eff').onchange=()=>cuadro({ff:$('eff').value||undefined});
 $('eti').onclick=e=>{const b=e.target.closest('button');if(!b)return;const on=b.getAttribute('aria-pressed')=='true',k=b.dataset.t;cuadro({[k]:k=='b'?on?0:undefined:on?undefined:1})};
 // Cuadro: borde, esquinas, transparencia, margen y modelos
 const P=$('cua');P.innerHTML=`<div class="cumo" role="group" aria-label="Estilos listos">${MODELOS.map(([t,o],i)=>`<button type="button" data-m="${i}" style="background:${o.bg||'#fff'};color:${o.c};border-color:${o.bc||'#d5dde6'}">${t}</button>`).join('')}</div><div class="g2"><label>Tipo de borde<select id="cu_bd"><option value="">Continuo</option><option value="s">Segmentado</option><option value="p">Punteado</option></select></label><label>Grosor del borde<input type="number" id="cu_bw" min="0" max="20" step="0.5"></label><label>Esquinas redondas<input type="range" id="cu_br" min="0" max="40"></label><label>Transparencia del fondo<input type="range" id="cu_bo" min="0" max="100" step="5"></label><label>Alineación<select id="cu_al"><option value="i">Izquierda</option><option value="">Centro</option><option value="d">Derecha</option></select></label><label>Margen interior<input type="range" id="cu_m" min="0" max="40"></label></div><label class="ck2"><input type="checkbox" id="cu_so">Sombra (con fondo)</label><div class="fila"><button type="button" id="cu_w">Ajustar al texto</button><button type="button" id="cu_x">Cerrar</button></div>`;
 const abreC=v=>{P.hidden=!v;$('ecu').setAttribute('aria-expanded',v);if(v){const b=$('ecu').getBoundingClientRect(),w=P.offsetWidth;P.style.left=Math.max(8,Math.min(b.left,innerWidth-w-8))+'px';P.style.top=Math.max(8,Math.min(b.bottom+6,innerHeight-P.offsetHeight-8))+'px'}};
 $('ecu').onclick=()=>abreC(P.hidden);$('cu_x').onclick=()=>{abreC(false);$('ecu').focus()};P.onkeydown=e=>{if(e.key=='Escape'){e.stopPropagation();abreC(false);$('ecu').focus()}};
 addEventListener('scroll',()=>{if(!P.hidden)abreC(true)},{passive:true});addEventListener('resize',()=>{if(!P.hidden)abreC(true)});
 P.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>cuadro({...MODELOS[b.dataset.m][1]}));
 $('cu_bd').onchange=()=>cuadro({bd:$('cu_bd').value||undefined});$('cu_al').onchange=()=>cuadro({al:$('cu_al').value||undefined});$('cu_so').onchange=()=>cuadro({so:$('cu_so').checked?1:undefined});$('cu_w').onclick=()=>cuadro({w:undefined,h:undefined});
 // Mientras se mueve un control se ve el cambio, y se deshace en un solo paso
 for(const[i,k,a,b,f]of[['ezz','z',6,200],['cu_bw','bw',0,20],['cu_br','br',0,40],['cu_m','m',0,40],['cu_bo','bo',0,100,v=>1-v/100]]){const e=$(i);let ya=false;e.oninput=()=>{const v=+e.value;if(e.value===''||!Number.isFinite(v)||v<a||v>b)return;vivo=ya;cuadro({[k]:f?f(v):v});vivo=false;ya=true};e.onchange=()=>{ya=false;const v=Math.max(a,Math.min(b,+e.value||a));if(v!=+e.value||e.value===''){e.value=v;cuadro({[k]:f?f(v):v})}}}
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
   if(h&&e.target!=z){const q=fm().find(x=>x.id==d.f);if(q)return empieza(e,{k:'talla',q,h:h.split(' ')});const n=S.nodes.find(x=>x.id==d.n);if(n){const c=cajaT(n);return empieza(e,{k:'tallaT',n,s:h.split(' ').map(Number),b:[n.x-c.i,n.y,n.x+c.d,n.y+c.h]})}}
   if(id&&multi.has(id)||d.f){if(!multi.has(id)){multi.clear();if(sel!=id){sel=id;panel()}}const ids=new Set(marcados());
    return empieza(e,{k:'mover',f:d.f,ns:S.nodes.filter(n=>ids.has(n.id)).map(n=>[n,n.x,n.y]),fs:fm().filter(q=>ids.has(q.id)).map(q=>[q,structuredClone(q)])})}
   if(multi.size){multi.clear();pintar()}
   if(!g&&e.pointerType!='touch')empieza(e,{k:'marco'});
   return}
  if(HER=='borrador'){empieza(e,{k:'goma',ids:new Set()});return goma(e)}
  if(FORMAS.includes(HER)){empieza(e,{k:'nueva'});const x=r4(G.x),y=r4(G.y);G.q={id:'f'+seq++,f:HER,c:EST.c,g:EST.g,d:EST.d,r:EST.r,k:EST.k,a:/^(rect|elipse)$/.test(HER),...(HER=='lapiz'?{p:[+G.x.toFixed(1),+G.y.toFixed(1)]}:{x1:x,y1:y,x2:x,y2:y})};return}
  empieza(e,{k:'clic'})},true);
 addEventListener('pointermove',e=>{if(!G||e.pointerId!=G.id)return;const[X,Y]=en(e),lejos=Math.hypot(e.clientX-G.cx,e.clientY-G.cy)>=4;
  if(G.k=='goma'){for(const c of e.getCoalescedEvents?.()||[e])goma(c);return goma(e)}
  if(!G.v){if(!lejos)return;G.v=true;if(/^(mover|talla)/.test(G.k))antes()}
  if(G.k=='nueva'){const q=G.q;if(q.p){for(const c of e.getCoalescedEvents?.().length?e.getCoalescedEvents():[e]){const[a,b]=en(c);if(q.p.length<20000&&Math.hypot(a-q.p.at(-2),b-q.p.at(-1))>2/zoom)q.p.push(+a.toFixed(1),+b.toFixed(1))}}else recto(q,'x2','y2',X,Y,e);
   const s=svg();s.setAttribute('overflow','visible');if(G.e)G.e.remove();figura(q,s,true);G.e=s.lastChild}
  else if(G.k=='marco'){if(!G.e)G.e=el('rect',{fill:'#1769c2','fill-opacity':.08,stroke:'#1769c2','stroke-width':1.5/zoom,'stroke-dasharray':`${5/zoom} ${4/zoom}`},svg());for(const[k,v]of Object.entries({x:Math.min(X,G.x),y:Math.min(Y,G.y),width:Math.abs(X-G.x),height:Math.abs(Y-G.y)}))G.e.setAttribute(k,v)}
  else if(G.k=='talla'){recto(G.q,...G.h,X,Y,e);prox()}
  else if(G.k=='tallaT'){const{n,s:[a,b],b:[x0,y0,x1,y1]}=G,m=2*(n.m??8)+(n.z||14);n.w=Math.max(m,a>0?r4(X)-x0:x1-r4(X));if(Math.abs(Y-G.y)>6/zoom)n.h=Math.max(10,b>0?r4(Y)-y0:y1-r4(Y));else delete n.h;const c=cajaT(n);n.x=a>0?x0+n.w/2:x1-n.w/2;n.y=b>0?y0:y1-c.h;prox()}
  else if(G.k=='mover'){const dx=r4(X-G.x),dy=r4(Y-G.y),ids=new Set(G.ns.map(q=>q[0].id));for(const[n,x,y]of G.ns){n.x=x+dx;n.y=y+dy}S.links.forEach(l=>{if(ids.has(l.a)||ids.has(l.b))delete l.gx});for(const[q,o]of G.fs)Object.assign(q,mover(structuredClone(o),dx,dy));prox()}});
 const fin=e=>{if(!G||e.pointerId!=G.id)return;const g=G,[X,Y]=en(e),bien=e.type=='pointerup';suelta();
  if(g.k=='nueva'){if(bien&&g.v&&(g.q.p?g.q.p.length>3:Math.hypot(g.q.x2-g.q.x1,g.q.y2-g.q.y1)>=8)){antes();fm().push(g.q);if(!g.q.p){HER='sel';return elegirF(g.q.id)}}return pintar()}
  if(g.k=='goma'){if(bien&&g.ids.size){antes();quitar(g.ids)}return pintar()}
  if(g.k=='marco'){const a=[Math.min(X,g.x),Math.max(X,g.x),Math.min(Y,g.y),Math.max(Y,g.y)],cab=(x,y)=>x>=a[0]&&x<=a[1]&&y>=a[2]&&y<=a[3],l=g.v&&bien?[...S.nodes.filter(n=>cab(n.x,n.y+alto(n)/2)),...fm().filter(q=>{const[x0,y0,x1,y1]=cajaF(q);return cab(x0,y0)&&cab(x1,y1)})].map(n=>n.id):[];
   sel=l.length==1?l[0]:null;multi=new Set(l.length>1?l:[]);panel();return pintar()}
  if(g.k=='clic'&&bien){const p={x:r4(X),y:r4(Y)},pon=o=>{antes();const n={id:'n'+seq++,d:[],...p,...o};S.nodes.push(n);HER='sel';elegirF(n.id)};
   if(HER=='equipo'){const t=$('eqd').value;return pon({t,n:T[t][0],y:p.y-28})}
   return escribir('Texto','',e.clientX,e.clientY,v=>{if(v)pon({t:'texto',n:v.slice(0,2000),...TX,y:p.y-14})})}
  pintar();if(g.k=='mover'&&!g.v&&g.toque&&g.f)menuFigura(e.clientX,e.clientY)};
 addEventListener('pointerup',fin);addEventListener('pointercancel',fin);
 z.addEventListener('click',e=>{if(mio){mio=false;e.stopImmediatePropagation()}},true);
 // Doble clic en un texto: editarlo. Al primer clic se vuelve a dibujar, por eso no sirve el evento dblclick
 let ult={t:0};addEventListener('pointerup',e=>{if(e.pointerType=='touch'||e.button||HER!='sel'||une!==null)return;const t=document.elementFromPoint(e.clientX,e.clientY),g=t&&z.contains(t)&&t.closest('[data-n]'),id=g?g.dataset.n:'',dos=id&&ult.id==id&&e.timeStamp-ult.t<450&&Math.hypot(e.clientX-ult.x,e.clientY-ult.y)<6;ult={id,t:dos?0:e.timeStamp,x:e.clientX,y:e.clientY};
  const n=dos&&S.nodes.find(x=>x.id==id);if(n&&n.t=='texto')escribir('Texto',n.n,e.clientX,e.clientY,v=>v?cambio(()=>n.n=v):0)});
 z.addEventListener('contextmenu',e=>{if(G){e.preventDefault();return e.stopImmediatePropagation()}if(une!==null)return;const g=e.target.closest('[data-n],[data-f]'),id=g&&(g.dataset.n||g.dataset.f);
  if(HER!='sel'){HER='sel';verEstilo()}
  if(id&&(multi.has(id)||g.dataset.f)){e.preventDefault();e.stopImmediatePropagation();if(!multi.has(id))elegirF(id);return menuFigura(e.clientX,e.clientY)}
  if(multi.size){multi.clear();pintar()}},true);
 const menuFigura=(x,y)=>menu(multi.size?`${multi.size} seleccionados`:'Figura',[['Duplicar',duplicar],fm().some(q=>marcados().includes(q.id))&&[$('eca').textContent,capa],['Eliminar',borrar,'rojo']],x,y);

 // ---------- Teclado ----------
 addEventListener('keydown',e=>{const a=document.activeElement;if(!$('menu').hidden||a&&a.closest('input,textarea,select'))return;const k=e.key.toLowerCase(),ct=e.ctrlKey||e.metaKey,ya=()=>{e.preventDefault();e.stopImmediatePropagation()};
  if(k=='escape'){if(!P.hidden){ya();return abreC(false)}if(une!==null)return;if(G){if(G.v&&/mover|talla/.test(G.k)){Object.assign(S,JSON.parse(hist.pop()))}suelta();ya();return pintar()}if(HER!='sel'){ya();return herramienta('sel')}if(sel||multi.size){ya();sel=null;multi.clear();panel();pintar()}return}
  if(G)return;const aqui=!a||a==document.body||$('visor').contains(a);if(!aqui)return;
  if(ct&&k=='z'){ya();return $(e.shiftKey?'rz':'dz').click()}if(ct&&k=='y'){ya();return $('rz').click()}
  if(ct&&k=='d'&&marcados().length){ya();return duplicar()}
  if(ct||e.altKey)return;
  if(k=='delete'||k=='backspace'){if(multi.size||sel){ya();borrar()}return}
  const m={arrowleft:[-4,0],arrowright:[4,0],arrowup:[0,-4],arrowdown:[0,4]}[k],ids=new Set(marcados());
  if(m&&(multi.size||fm().some(q=>q.id==sel))){ya();antes();S.nodes.forEach(n=>{if(ids.has(n.id)){n.x+=m[0];n.y+=m[1]}});S.links.forEach(l=>{if(ids.has(l.a)||ids.has(l.b))delete l.gx});fm().forEach(q=>{if(ids.has(q.id))mover(q,...m)});return pintar()}
  const h=HERS.find(q=>q[2].toLowerCase()==k);if(h){ya();herramienta(h[0])}},true);
}
