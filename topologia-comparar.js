// Comparación de dos salidas del mismo equipo, antes y después de un trabajo.
// Usa la lectura de topologia.html (leer) y topologia-marcas.js (MARCAS).
const COMPARAR=(()=>{
const NIV={mal:'Se perdió',rev:'Por confirmar',cam:'Cambió',bien:'Nuevo o recuperado'},ORD=Object.keys(NIV);
// Datos y comandos de los que sale cada uno
const GR=[['Interfaces',['int','phys','ipb','des','pst']],['Rutas',['route','db']],['Rutas estáticas',['static']],['Túneles',['vpn','tun','cry','ike']],['BGP',['bgp']],['OSPF',['ospf']],['SD-WAN',['sdhc','sdm']],['HSRP y VRRP',['vrrp']],['Vecinos',['lldp','cdp']],['Equipos en ARP',['arp']],['FortiSwitch',['fsw']],['Access points',['ap']],['Políticas',['pol']],['Detalle de puertos',['nic','int']]];
const mejor=s=>s.trim()||'—';

function comparar(ta,tb,mar){
 const ma=MARCAS.marca(ta)||mar,mb=MARCAS.marca(tb)||mar,otra=ma!=mb,av=[],sin=[],igual=[],filas=[];
 // Solo se compara lo que se pidió en las dos salidas: si falta un comando, sus datos no son una pérdida
 const claves=(t,m)=>Object.keys(leer(t,m).sec),ka=claves(ta,ma),kb=claves(tb,mb),com=ka.filter(k=>kb.includes(k));
 const A=leer(ta,ma,otra?null:com),B=leer(tb,mb,otra?null:com);
 if(!ka.length&&!A.ping.length)return{error:'No se reconoció ningún comando en "Antes". Copia la salida incluyendo las líneas con los comandos.'};
 if(!kb.length&&!B.ping.length)return{error:'No se reconoció ningún comando en "Después". Copia la salida incluyendo las líneas con los comandos.'};
 if(ta.trim()==tb.trim())av.push('Las dos salidas son idénticas: revisa que hayas pegado la correcta en cada lado.');
 if(otra)av.push(`Son de marcas distintas (${MARCAS.NOMBRE[ma]} y ${MARCAS.NOMBRE[mb]}): se comparan solo rutas, vecinos, ARP y pruebas.`);
 else if(A.st.host&&B.st.host&&A.st.host!=B.st.host)av.push(`El nombre del equipo es distinto: ${A.st.host} antes y ${B.st.host} después.`);
 let s='';const pon=(n,q,a,b)=>filas.push({s,n,q:String(q),a:mejor(String(a??'')),b:mejor(String(b??''))});
 // Compara dos listas por clave. "c" devuelve el nivel del cambio, o vacío si es igual
 const dif=(a,b,txt,c,falta='mal',nuevo='bien')=>{for(const k in a)if(!(k in b))pon(falta,k,txt(a[k]),'');else{const n=c(a[k],b[k]);if(n)pon(n,k,txt(a[k]),txt(b[k]))}for(const k in b)if(!(k in a))pon(nuevo,k,'',txt(b[k]))};
 const por=(l,k)=>{const o={};for(const x of l)o[k(x)]=x;return o},dist=t=>(a,b)=>t(a)!=t(b)?'cam':'';
 const estado=(ok,t)=>(a,b)=>ok(a)&&!ok(b)?'mal':!ok(a)&&ok(b)?'bien':t(a)!=t(b)?'cam':'';
 const est=i=>i.off?'deshabilitada':i.st||'',cidr=i=>i.ip?i.ip+(i.c==null?'':'/'+i.c):'';
 const rutas=d=>{const o={};for(const r of d.rt)if(r.act&&!(otra&&r.dst.endsWith('/32'))){const x=o[r.dst]=o[r.dst]||new Set();x.add(otra?r.gw||'Conectada':[r.gw,r.dev].filter(Boolean).join(' '))}for(const k in o)o[k]=[...o[k]].sort().join(', ');return o};
 const mapa=(d,f)=>{const o={};for(const i of Object.values(d.ifs))if(f(i))o[i.n]=i;return o};
 const F={
  'Interfaces':()=>{const f=i=>!A.vpn[i.n]&&!B.vpn[i.n]&&(i.ip||i.fis||i.vlan||i.vid||i.st),t=i=>[est(i),cidr(i),i.vel].filter(Boolean).join(' · ');dif(mapa(A,f),mapa(B,f),t,(a,b)=>{const u=i=>!i.off&&i.st!='down';return a.st&&b.st&&u(a)&&!u(b)||u(a)&&b.off?'mal':a.st&&b.st&&!u(a)&&u(b)?'bien':t(a)!=t(b)?'cam':''})},
  'Rutas':()=>dif(rutas(A),rutas(B),x=>x,(a,b)=>a!=b?'cam':''),
  'Rutas estáticas':()=>{const m=d=>{const o={};for(const r of d.est){const k=r.dst;(o[k]=o[k]||[]).push(`${[r.gw,r.dev].filter(Boolean).join(' ')} (distancia ${r.dist})`)}for(const k in o)o[k]=o[k].sort().join(', ');return o};dif(m(A),m(B),x=>x,(a,b)=>a!=b?'cam':'','cam','cam')},
  'Túneles':()=>{const t=v=>[v.tot===undefined?'':v.up?(v.tot>1?`${v.up} de ${v.tot} activos`:'Activo'):'Caído',v.peer].filter(Boolean).join(' · ');dif(A.vpn,B.vpn,t,(a,b)=>a.up>b.up?'mal':a.up<b.up?'bien':t(a)!=t(b)?'cam':'')},
  'BGP':()=>{const n=b=>/^\d+$/.test(b.e)?+b.e:null,t=b=>`AS ${b.as} · `+(b.ok?n(b)===null?'Establecido':n(b)+' prefijos':b.e);dif(por(A.bgp,b=>b.ip),por(B.bgp,b=>b.ip),t,(a,b)=>a.ok&&!b.ok||n(a)>0&&n(b)===0?'mal':!a.ok&&b.ok||n(a)===0&&n(b)>0?'bien':t(a)!=t(b)?'cam':'')},
  'OSPF':()=>{const ok=x=>/^(full|2-?way)/i.test(x.e),t=x=>x.e.replace(/\/.*/,'')+(x.i?' · '+x.i:'');dif(por(A.ospf,x=>x.id+(x.ip?' ('+x.ip+')':'')),por(B.ospf,x=>x.id+(x.ip?' ('+x.ip+')':'')),t,estado(ok,t))},
  'SD-WAN':()=>{const t=x=>[x.e&&(x.e=='alive'?'Activo':'Caído'),x.gw,parseFloat(x.loss)>0&&`${parseFloat(x.loss)}% de pérdida`].filter(Boolean).join(' · ');dif(A.sd,B.sd,t,estado(x=>x.e=='alive',t))},
  'HSRP y VRRP':()=>{const k=v=>`${v.i} grupo ${v.g}`,t=v=>`${v.e} · ${v.ip}`;dif(por(A.vir||[],k),por(B.vir||[],k),t,dist(t))},
  'Vecinos':()=>{if(otra){const t=v=>[v.port,v.ip].filter(Boolean).join(' · '),k=v=>v.n||v.ip||v.mac||v.port;return dif(por(A.lldp,k),por(B.lldp,k),t,()=>'')}
   const m=d=>{const o={};for(const v of d.lldp)(o[v.port]=o[v.port]||[]).push(v.n||v.ip||v.mac||'Sin nombre');for(const k in o)o[k]=o[k].sort().join(', ');return o};dif(m(A),m(B),x=>x,(a,b)=>a!=b?'cam':'')},
  'Equipos en ARP':()=>{const nom=d=>ip=>(d.dhcp.find(z=>z.ip==ip)||{}).h||'',m=d=>{const o={},n=nom(d);for(const a of d.arp)o[a.ip]={mac:a.mac,i:a.i,n:n(a.ip)};return o},t=a=>[a.mac,a.i,a.n].filter(Boolean).join(' · ');
   // Las IP de un equipo quieto se borran del ARP: no aparecer no siempre es una falla
   dif(m(A),m(B),t,(a,b)=>a.mac!=b.mac||!otra&&a.i!=b.i?'cam':'','rev')},
  'FortiSwitch':()=>{const t=x=>x.ok?'Conectado':'Sin conexión';dif(por(A.fsw,x=>x.n||x.sn),por(B.fsw,x=>x.n||x.sn),t,estado(x=>x.ok,t))},
  'Access points':()=>{const t=x=>x.ok===undefined?'':x.ok?'Conectado':'Sin conexión';dif(por(A.ap,x=>x.n),por(B.ap,x=>x.n),t,estado(x=>x.ok!==false,t))},
  'Políticas':()=>{const t=p=>[p.n,`${p.de} → ${p.a}`,`${p.src} → ${p.dst}`,p.srv,p.acc,p.nat&&'NAT',!p.on&&'Deshabilitada'].filter(Boolean).join(' · ');dif(por(A.pol,p=>'ID '+p.id),por(B.pol,p=>'ID '+p.id),t,dist(t),'cam','cam')},
  'Detalle de puertos':()=>{const a=por(A.nic,n=>n.p),b=por(B.nic,n=>n.p),x=n=>[n.err!==undefined&&`${n.err} errores`,n.dup&&n.dup+' duplex'].filter(Boolean).join(' · ');for(const k in a)if(b[k]){const up=n=>/up|yes|detected/i.test(n.link||'');if(+b[k].err>+(a[k].err||0)||/full/i.test(a[k].dup||'')&&/half/i.test(b[k].dup||'')&&up(b[k]))pon('rev',k,x(a[k]),x(b[k]))}}};
 const datos={'Interfaces':d=>Object.keys(d.ifs),'Rutas':d=>d.rt,'Rutas estáticas':d=>d.est,'Túneles':d=>Object.keys(d.vpn),'BGP':d=>d.bgp,'OSPF':d=>d.ospf,'SD-WAN':d=>Object.keys(d.sd),'HSRP y VRRP':d=>d.vir||[],'Vecinos':d=>d.lldp,'Equipos en ARP':d=>d.arp,'FortiSwitch':d=>d.fsw,'Access points':d=>d.ap,'Políticas':d=>d.pol,'Detalle de puertos':d=>d.nic};
 for(const [g,ks] of GR){
  const na=datos[g](A).length,nb=datos[g](B).length,en=(k,d)=>ks.some(z=>k.includes(z))||g=='Túneles'&&!!d.marca&&k.includes('int');
  const a=en(ka,A),b=en(kb,B),c=otra?a&&b:en(com,A);
  if(otra&&!/^(Rutas|Vecinos|Equipos en ARP|BGP|OSPF)$/.test(g))continue;
  if(!a&&!b)continue;if(!c){if(g!='Detalle de puertos'&&g!='Túneles')sin.push(`${g}: ${a&&b?'los comandos son distintos en cada salida':a?'falta en "Después"':'falta en "Antes"'}`);continue}
  if(!na&&!nb)continue;
  if(na&&!nb)av.push(`${g}: hay datos antes y ninguno después. Confirma que la salida de "Después" esté completa.`);
  const n=filas.length;s=g;F[g]();if(filas.length==n&&g!='Detalle de puertos')igual.push(`${g} (${nb})`);
 }
 // Pruebas y equipo
 s='Pruebas';{const a=por(A.ping,p=>'Ping a '+p.h),b=por(B.ping,p=>'Ping a '+p.h),t=p=>`${p.p}% de pérdida${p.avg?` · ${p.avg} ms`:''}`;let n=0;
  for(const k in b)if(a[k]){n++;const x=a[k],y=b[k];if(y.p>x.p)pon(y.p==100?'mal':'rev',k,t(x),t(y));else if(y.p<x.p)pon('bien',k,t(x),t(y));else if(x.avg&&y.avg&&+y.avg>+x.avg*2&&y.avg-x.avg>10)pon('rev',k,t(x),t(y));else if(x.avg!=y.avg)pon('cam',k,t(x),t(y))}else if(b[k].p>0)pon('rev',k,'',t(b[k]));
  for(const k in a)if(!b[k])sin.push(`${k}: falta en "Después"`)}
 s='Equipo';if(!otra){const v=(q,k)=>A.st[k]&&B.st[k]&&A.st[k]!=B.st[k]&&pon('cam',q,A.st[k],B.st[k]);v('Nombre','host');v('Modelo','mod');v('Versión','ver');v('HA','ha');
  for(const [q,k] of [['CPU','cpu'],['Memoria','mem']]){const x=A.perf[k],y=B.perf[k];if(x!==undefined&&y!==undefined&&Math.abs(y-x)>=10)pon(y>=80&&y>x?'rev':'cam',q,x+'%',y+'%')}}
 if(!filas.length&&!igual.length)return{error:'Las dos salidas no tienen comandos en común para comparar.'};
 const sec=[];for(const f of filas){let g=sec.find(z=>z.t==f.s);if(!g)sec.push(g={t:f.s,f:[]});g.f.push([f.q,f.a,f.b,f.n])}
 const nat=new Intl.Collator('es',{numeric:true}).compare;for(const g of sec)g.f.sort((x,y)=>ORD.indexOf(x[3])-ORD.indexOf(y[3])||nat(x[0],y[0]));
 return{host:B.st.host||A.st.host||'',tot:Object.fromEntries(ORD.map(k=>[k,filas.filter(f=>f.n==k).length])),sec,av,sin,igual}}

// Resultado leído de un archivo de proyecto: solo texto y con límites
function deArchivo(m){if(!m||typeof m!='object'||!Array.isArray(m.sec))return null;const a=x=>Array.isArray(x)?x:[],s=(x,n)=>String(x??'').slice(0,n),l=x=>a(x).slice(0,60).map(z=>s(z,300));
 return{host:s(m.host,80),tot:Object.fromEntries(ORD.map(k=>[k,Math.max(0,Math.floor(+(m.tot||{})[k])||0)])),sec:m.sec.slice(0,20).filter(Boolean).map(g=>({t:s(g.t,60),f:a(g.f).slice(0,5000).filter(Array.isArray).map(f=>[s(f[0],200),s(f[1],1000),s(f[2],1000),ORD.includes(f[3])?f[3]:'cam'])})),av:l(m.av),sin:l(m.sin),igual:l(m.igual)}}

const veredicto=r=>r.tot.mal?`Hay ${r.tot.mal} ${r.tot.mal==1?'elemento que se perdió o cayó':'elementos que se perdieron o cayeron'}.`:r.tot.rev?`Sin caídas. Hay ${r.tot.rev} ${r.tot.rev==1?'punto':'puntos'} por confirmar.`:r.tot.cam||r.tot.bien?'Sin caídas ni pérdidas en lo comparado.':'Sin cambios en lo comparado.';
// Dibuja el resultado en la página o en el informe
function ver(r,p,informe){
 const n=(t,x,q,c)=>{const e=document.createElement(t);if(x!==undefined)e.textContent=x;if(c)e.className=c;q.append(e);return e};
 n('p',veredicto(r),p,'ver '+(r.tot.mal?'mal':r.tot.rev?'rev':'bien'));
 const g=n('dl',undefined,p);for(const k of ORD){const c=n('div',undefined,g);n('dt',NIV[k],c);n('dd',r.tot[k],c)}
 if(r.av.length){const u=n('ul',undefined,p,'avs');r.av.forEach(t=>n('li',t,u))}
 for(const q of r.sec){n('h3',q.t,p);const w=n('div',undefined,p,'tabla'),b=n('table',undefined,w,'cmp'),h=n('tr',undefined,n('thead',undefined,b)),o=n('tbody',undefined,b);['Elemento','Antes','Después','Resultado'].forEach(t=>n('th',t,h));
  for(const f of q.f){const l=n('tr',undefined,o);n('td',f[0],l);n('td',f[1],l);n('td',f[2],l);n('td',NIV[f[3]],l,'n '+f[3])}}
 if(r.sec.some(q=>q.t=='Equipos en ARP'&&q.f.some(f=>f[3]=='rev')))n('p','Una IP puede salir del ARP solo por no tener tráfico. Haz ping a las que figuran por confirmar.',p,'nota');
 if(r.igual.length)n('p','Sin cambios en: '+r.igual.join(', ')+'.',p,'nota');
 if(r.sin.length)n('p','No se comparó: '+r.sin.join('; ')+'.',p,'nota')}
return{comparar,ver,deArchivo,veredicto}})();
