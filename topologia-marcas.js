// Lectura de Cisco (IOS, IOS XE y NX-OS) y Huawei (VRP) para topologia.html.
// Entrega los mismos datos que la lectura de FortiGate, así el dibujo, las tablas y el informe son comunes.
// Usa las utilidades IP (num, str, largo, red, dentro) definidas en topologia.html.
const MARCAS=(()=>{
const IPV='(\\d+\\.\\d+\\.\\d+\\.\\d+)',MACV='([0-9a-f]{4}[.-][0-9a-f]{4}[.-][0-9a-f]{4}|[0-9a-f]{2}(?:[:-][0-9a-f]{2}){5})';
const rx=(s,f='')=>new RegExp(s.replace(/IP/g,IPV).replace(/MAC/g,MACV),f);
const mac=x=>(x.replace(/[^0-9a-f]/gi,'').toLowerCase().match(/../g)||[]).join(':');

// ---------- Comandos sugeridos: [clave, comando, para qué sirve, marcado, advertencia] ----------
const CMDS={cisco:[['Recomendados',[
 ['status','show version','Modelo, nombre y versión',1],
 ['int','show interfaces','IP, descripción, estado, velocidad y errores',1],
 ['arp','show ip arp','Equipos que responden en cada red',1],
 ['route','show ip route','Salida a internet y redes remotas',1],
 ['cdp','show cdp neighbors detail','Equipos Cisco vecinos',1],
 ['lldp','show lldp neighbors detail','Equipos vecinos de otras marcas',1]]],
['Según el servicio del cliente',[
 ['static','show running-config | include ^ip route','Rutas estáticas y WAN de respaldo'],
 ['bgp','show ip bgp summary','Vecinos BGP'],
 ['ospf','show ip ospf neighbor','Vecinos OSPF'],
 ['cry','show crypto session','Túneles VPN'],
 ['vrrp','show standby brief','Alta disponibilidad (HSRP)'],
 ['dhcp','show ip dhcp binding','IP entregadas por DHCP']]],
['Si es un switch',[
 ['pst','show interfaces status','Puertos activos, VLAN y velocidad'],
 ['vlan','show vlan brief','Nombre de cada VLAN'],
 ['mac','show mac address-table','Puerto donde está conectado cada equipo']]],
['Pruebas',[
 ['cpu','show processes cpu | include CPU','Uso de CPU'],
 ['mem','show memory statistics','Uso de memoria'],
 ['ping','ping 8.8.8.8','Pérdida y latencia hacia internet'],
 ['trz','traceroute 8.8.8.8','Saltos hasta internet']]]],
huawei:[['Recomendados',[
 ['status','display version','Modelo, nombre y versión',1],
 ['int','display interface','IP, descripción, estado, velocidad y errores',1],
 ['arp','display arp','Equipos que responden en cada red',1],
 ['route','display ip routing-table','Salida a internet y redes remotas',1],
 ['lldp','display lldp neighbor','Equipos vecinos (requiere LLDP habilitado)',1]]],
['Según el servicio del cliente',[
 ['static','display current-configuration | include ip route-static','Rutas estáticas y WAN de respaldo'],
 ['bgp','display bgp peer','Vecinos BGP'],
 ['ospf','display ospf peer','Vecinos OSPF'],
 ['ike','display ike sa','Túneles VPN'],
 ['vrrp','display vrrp brief','Alta disponibilidad (VRRP)']]],
['Si es un switch',[
 ['pvl','display port vlan','VLAN de cada puerto'],
 ['mac','display mac-address','Puerto donde está conectado cada equipo']]],
['Pruebas',[
 ['cpu','display cpu-usage','Uso de CPU'],
 ['mem','display memory-usage','Uso de memoria'],
 ['ping','ping 8.8.8.8','Pérdida y latencia hacia internet'],
 ['trz','tracert 8.8.8.8','Saltos hasta internet']]]]};

// ---------- Reconocer comandos, también abreviados: "sh:ow" acepta sh, sho y show ----------
const ab=s=>new RegExp('^'+s.split(' ').map(w=>{const [a,b='']=w.split(':');return a+[...b].reduceRight((z,c)=>`(?:${c}${z})?`,'')}).join('\\s+')+'(?=\\s|$)','i');
const lista=o=>Object.entries(o).flatMap(([k,l])=>l.map(s=>[k,ab(s)]));
const RE={cisco:lista({status:['sh:ow ver:sion'],ipb:['sh:ow ip int:erface b:rief'],pst:['sh:ow int:erfaces stat:us'],des:['sh:ow int:erfaces des:cription'],int:['sh:ow int:erfaces'],arp:['sh:ow ip arp','sh:ow arp'],bgp:['sh:ow ip b:gp su:mmary','sh:ow ip b:gp vrf \\S+ su:mmary','sh:ow ip b:gp vpnv4 vrf \\S+ su:mmary','sh:ow bgp ipv4 u:nicast su:mmary'],route:['sh:ow ip ro:ute'],cdp:['sh:ow cdp ne:ighbors d:etail'],lldp:['sh:ow lldp ne:ighbors d:etail'],static:['sh:ow r:unning-config'],ospf:['sh:ow ip os:pf n:eighbors','sh:ow ip os:pf \\d+ n:eighbors'],cry:['sh:ow cry:pto ses:sion'],vrrp:['sh:ow stand:by b:rief','sh:ow vrrp b:rief','sh:ow hsrp b:rief'],dhcp:['sh:ow ip dhcp b:inding'],vlan:['sh:ow vlan'],mac:['sh:ow mac'],cpu:['sh:ow proc:esses cpu'],mem:['sh:ow mem:ory']}),
huawei:lista({status:['dis:play ver:sion'],ipb:['dis:play ip int:erface b:rief'],des:['dis:play int:erface des:cription'],pst:['dis:play int:erface b:rief'],int:['dis:play int:erface'],arp:['dis:play arp'],route:['dis:play ip ro:uting-table'],lldp:['dis:play lldp ne:ighbor'],static:['dis:play cu:rrent-configuration'],bgp:['dis:play bgp p:eer','dis:play bgp vpnv4 vpn-instance \\S+ p:eer'],ospf:['dis:play os:pf p:eer','dis:play os:pf \\d+ p:eer'],ike:['dis:play ike sa'],vrrp:['dis:play vrrp'],pvl:['dis:play port v:lan'],mac:['dis:play mac-a:ddress'],dhcp:['dis:play ip p:ool'],cpu:['dis:play cpu-u:sage'],mem:['dis:play mem:ory-usage']})};
// Bloques sin la línea del comando
const INI={cisco:[['status',/^Cisco (IOS|Nexus)/],['arp',/^Protocol\s+Address\s+Age/],['route',/^Codes: [LC] - /],['ipb',/^Interface\s+IP-Address\s+OK/],['bgp',/^BGP router identifier/],['pst',/^Port\s+Name\s+Status\s+Vlan/],['cdp',/^Device ID:/],['lldp',/^(Local Intf|Chassis id):/]],
huawei:[['status',/^Huawei Versatile Routing/],['arp',/^IP ADDRESS\s+MAC ADDRESS/i],['route',/^(Route Flags|Destination\/Mask)/],['ipb',/^Interface\s+IP Address\/Mask/],['bgp',/^\s*BGP local router ID/],['int',/^\S+ current state ?:/]]};
// El comando y, si está, el nombre del equipo que lo antecede
const PRE='(?:(?:HRP_\\w)?<([\\w.\\-]+)>|\\[[~*]?([\\w.\\-]+?)(?:-[\\w\\-]*\\d[\\w\\/.\\-]*)?\\]|([\\w.\\-]+)(?:\\([\\w\\-]+\\))?[#>])';
const LIN=new RegExp('^\\s?'+PRE+'?\\s*((?!traceroute to\\b|ping \\S+:|ping .*data bytes)(?:do\\s+)?(?:sho?w?|dis(?:p(?:l(?:ay?)?)?)?|ping|trace\\w*|tracert)\\s+\\S.*)$','i'),SOLO=new RegExp('^\\s?'+PRE);

// ---------- Marca según lo pegado; vacío si no se sabe ----------
function marca(t){
 // Primero los comandos: la descripción de un vecino puede nombrar a otra marca
 if(/^Version: Forti|^config (system|router|firewall) |^(?:\S+(?: \([^)]*\))? [#$] ?)?(get|diag\w*|exec\w*) \S|^\S+(?: \([^)]*\))? [#$] ?show (sys\w*|full|router|firewall)/m.test(t))return'fortinet';
 if(/^\s?(?:(?:(?:HRP_\w)?<[\w.\-]+>|\[[~*]?[\w.\-]+\])\s*)?dis\w*\s+\S/m.test(t))return'huawei';
 if(/^\s?(?:[\w.\-]+(?:\([\w\-]+\))?[#>]\s*)?(?:do )?sho?w? (ver|ip |int|cdp|lldp|run|vlan|mac|arp|cry|stand|proc|mem)/im.test(t))return'cisco';
 if(/^Huawei Versatile Routing Platform|^IP ADDRESS\s+MAC ADDRESS|^Destination\/Mask\s+Proto/m.test(t))return'huawei';
 if(/^Cisco (IOS|Nexus)|^Protocol\s+Address\s+Age|^Interface\s+IP-Address\s+OK/m.test(t))return'cisco';
 return''}

// ---------- Claves que pueden venir en la configuración ----------
const ocultar=t=>t.replace(/^(.*?\b(?:(?:irreversible-)?cipher|secret|passw(?:or)?d|passphrase|key-string|md5|pre-shared-key(?: (?:local|remote))?|authentication-key|shared-key|securityname|snmp-server community|snmp-agent community(?: (?:read|write))?|wpa-psk(?: (?:ascii|hex))?|(?:isakmp|tacacs-server|radius-server|isakmp client) key|nhrp authentication|standby \d+ authentication|\bkey(?= [0-9]+ \S))\s+).+$/gim,(m,a)=>/^\s*(?:Protocol|Codes)|\bMD5\b.*(?:digest|checksum)/.test(m)?m:a+'[oculta]').replace(/^(\s*snmp-server host \S+ ).+$/gim,'$1[oculta]').replace(/^(\s*server-private \S+ .*?key ).+$/gim,'$1[oculta]');

// ---------- Nombres de interfaz: formas largas y cortas a una sola ----------
const COR={cisco:[[/^(gigabitethernet|gigabite|gig|gi)$/,'Gi'],[/^(tengigabitethernet|tengige|ten|te)$/,'Te'],[/^(twogigabitethernet|tw)$/,'Tw'],[/^(fivegigabitethernet|fi)$/,'Fi'],[/^(twentyfivegige|twentyfivegigabitethernet|twe)$/,'Twe'],[/^(fortygigabitethernet|fo)$/,'Fo'],[/^(hundredgige|hu)$/,'Hu'],[/^(fastethernet|fas|fa)$/,'Fa'],[/^(ethernet|eth|et)$/,'Eth'],[/^(vlan|vl)$/,'Vlan'],[/^(loopback|lo)$/,'Loopback'],[/^(tunnel|tu)$/,'Tunnel'],[/^(port-channel|po)$/,'Po'],[/^(serial|se)$/,'Se'],[/^(dialer|di)$/,'Dialer'],[/^(cellular|ce)$/,'Cellular']],
huawei:[[/^(gigabitethernet|gigabite|ge)$/,'GE'],[/^(xgigabitethernet|xge)$/,'XGE'],[/^(ethernet|eth)$/,'Eth'],[/^(vlanif|vlan)$/,'Vlanif'],[/^(loopback|loop|lo)$/,'LoopBack'],[/^(eth-trunk|trunk)$/,'Eth-Trunk'],[/^(tunnel|tun)$/,'Tunnel'],[/^(dialer|dia)$/,'Dialer'],[/^(cellular)$/,'Cellular'],[/^(meth)$/,'MEth']]};
const corto=(n,m)=>{n=n.replace(/\(.*$/,'').replace(/[,:]+$/,'');const p=n.match(/^((?:\d+GE)|[A-Za-z][A-Za-z\-]*?)\s*(\d[\d\/.:]*)$/);if(!p)return n;const e=COR[m].find(q=>q[0].test(p[1].toLowerCase()));return(e?e[1]:p[1])+p[2]};
const PTO=/^(?:(?:Gi|Te|Tw|Fi|Twe|Fo|Hu|Fa|Eth|Vlanif|Vlan|Loopback|LoopBack|Tunnel|Po|Se|Dialer|Cellular|GE|XGE|MultiGE|\d+GE|Eth-Trunk|MEth|BDI|Vbdif|Virtual-Template|Virtual-Access|mgmt|Serial|Pos|Wlan-Radio|Virtual-Ethernet|NVI|Null|NULL|Bridge-Aggregation)\d[\d\/.:]*)$/;
const VIR=/^(Vlan|Loop|Tunnel|Po\d|Dialer|Eth-Trunk|BDI|Vbdif|Virtual|NVI|N(ull|ULL)|Cellular)/;
const veloz=(n,u='M')=>{n=+n;if(!n)return'';if(/^g/i.test(u))n*=1000;return n>=1000?n/1000+' Gbps':n+' Mbps'};

function secciones(t,m){
 const s={},otros=[],hosts=new Set();let k='';
 const otro=c=>{k='otro';otros.push({c,l:[]})};
 // Las marcas de pausa dejan espacios antes del texto que sigue
 t=t.replace(/[ \t]*-+ ?More ?-+(?:[\x08\r]| |\x1b\[[0-9;]*[A-Za-z])*/g,'').replace(/\x1b\[[0-9;]*[A-Za-z]/g,'');
 for(const l of t.split(/\r*\n/)){
  const c=l.match(LIN);
  if(c){const h=c[1]||c[2]||c[3],x=c[4].trim().replace(/^do\s+/i,''),e=RE[m].find(r=>r[1].test(x));if(h)hosts.add(h);if(e){k=e[0];s[k]=s[k]||[]}else otro(x);continue}
  const p=l.match(SOLO);if(p&&!/^\s/.test(l)){hosts.add(p[1]||p[2]||p[3]);k='';continue}
  const i=(!k||k=='otro')&&INI[m].find(r=>r[1].test(l));if(i)k=i[0];
  if(k=='otro')otros[otros.length-1].l.push(l);else if(k)(s[k]=s[k]||[]).push(l);
 }
 Object.defineProperty(s,'otros',{value:otros});Object.defineProperty(s,'hosts',{value:[...hosts]});
 return s}

const MSW=/\bWS-C|\bC9[2-6]\d\d|\bC[1-3]\d{3}(?:[A-Z]{1,3})?-|Catalyst|Nexus|\bN\d[KkX]|\bIE-|\bS[1-9]\d{3}|\bCE\d{4}|switch/i,MRO=/\bISR|\bASR|\bC8[2-5]\d\d|\bC(?:8|11)\d\d-|\bAR\d{3}|\bNE\d+|\brouter\b/i;
const equipo=x=>/\bUSG|\bASA|firewall/i.test(x)?'firewall':MSW.test(x)?'switch':'router';
// Un switch de capa 3 anuncia "Bridge, Router": decide el modelo y, si no se sabe, switch
const capa=v=>{const x=`${v.desc||''} ${v.plat||''}`,c=v.cap||'';if(/\bAIR-|\bC91\d\d|\bAP\d{3}|Access Point/i.test(x)||/wlan|access-point|\bW\b/i.test(c)&&!/rout|\bR\b/i.test(c))return'WLAN';if(/phone|\bT\b/i.test(c)&&!/rout|\bR\b/i.test(c))return'Telephone';if(MSW.test(x))return'Bridge';if(MRO.test(x))return'Router';return/bridge|switch|\bB\b/i.test(c)?'Bridge':/rout|\bR\b/i.test(c)?'Router':''};

// Un mismo texto puede traer varios equipos: se separan por el nombre que antecede a cada comando
function equipos(t,m){const g={},T=t.split(/\r*\n/);let h='',ini=[];for(const l of T){const c=l.match(LIN),n=c&&(c[1]||c[2]||c[3]);if(n&&n!=h){h=n;g[h]=g[h]||[]}(h?g[h]:ini).push(l)}
 const k=Object.keys(g);return k.length<2?[{n:k[0]||'',t}]:k.map((n,i)=>({n,t:(i?[]:ini).concat(g[n]).join('\n')}))}

function leer(t,m,solo){
 const s=secciones(t,m);if(solo)for(const k in s)if(!solo.includes(k))delete s[k];
 const C=m=='cisco',d={marca:C?'Cisco':'Huawei',sec:s,st:{},ifs:{},arp:[],rt:[],est:[],lldp:[],dhcp:[],vpn:{},bgp:[],ospf:[],sd:{},fsw:[],ap:[],pol:[],nic:[],pbr:[],sta:[],perf:{},ping:[],trz:[],otros:[],mac:[],vir:[],av:[],vac:{},hosts:s.hosts},L=k=>s[k]||[];
 const I=n=>{n=corto(n,m);const i=d.ifs[n]=d.ifs[n]||{n,mem:[]};if(!i.type){i.type=/^loop/i.test(n)?'loopback':/^tunnel/i.test(n)?'tunnel':'x';if(/^[^.]+\.\d+$/.test(n))i.par=n.replace(/\.\d+$/,'')}return i};
 const es=n=>PTO.test(corto(n,m)),ip=(i,a,c)=>{if(num(a)!==null&&a!='0.0.0.0'){i.ip=a;if(c!==undefined&&c!==null)i.c=c}},mem=(i,p)=>{if(!i.mem.includes(p))i.mem.push(p)};
 const estado=(i,f,p)=>{if(/admin|disabled|^\*/i.test(f))i.off=true;i.st=!/^\W*up/i.test(f)||p!==undefined&&!/^\W*up/i.test(p)?'down':'up'};
 let c=null,h;

 // Equipo
 d.st.host=s.hosts[0];
 {const v=L('status').join('\n');let q;
  if(C){if(q=v.match(/^(?:\s*Device name:\s*(\S+)|\s*(?!Kernel)(\S+) uptime is)/m))d.st.host=q[1]||q[2];
   if(q=v.match(/uptime is\s+(.+)/))d.perf.up=q[1].trim();
   if(q=v.match(/^\s*NXOS: version (\S+)/m)||v.match(/^\s*system:\s+version (\S+)/m)){d.st.so='NX-OS';d.st.ver=q[1]}else if(q=v.match(/IOS[ -]XE Software, Version (\S+)/i)){d.st.so='IOS XE';d.st.ver=q[1]}else if(q=v.match(/Version ([^\s,]+)/)){d.st.so='IOS';d.st.ver=q[1]}
   if(q=v.match(/^\s*cisco (Nexus.*?) Chassis/im)||v.match(/^\s*cisco (\S+) .*\bprocessor\b/im))d.st.mod='Cisco '+q[1]}
  else{if(q=v.match(/Version ([\d.]+)(?: \((\S+) (\S+?)\))?/)){d.st.so='VRP';d.st.ver=q[1]+(q[3]?' '+q[3]:'');if(q[2])d.st.mod='Huawei '+q[2]}
   if(q=v.match(/^\s*(?:HUAWEI|Quidway)\s+(\S+).*?uptime is\s+(.+)/im)){d.st.mod='Huawei '+q[1];d.perf.up=q[2].trim()}}
  d.tipo=equipo(d.st.mod||'')}

 // Interfaces, bloque por bloque
 for(const l of L('int')){let q;
  if(q=C?l.match(/^(\S+) is (administratively down|up|down|reset|deleted)\b(.*)$/i):l.match(/^(\S+) current state ?: ?(Administratively )?(UP|DOWN)/i)){
   if(!es(q[1])){c=null;continue}
   c=I(q[1]);c.fis=!VIR.test(c.n)&&!/\.\d/.test(c.n);const f=C?q[2]+(/Administratively down/i.test(q[3])?' admin':''):(q[2]?'admin ':'')+q[3],p=C&&(q[3].match(/line protocol is (\w+)/i)||[])[1];estado(c,f,p||undefined);continue}
  if(!c)continue;
  if(q=l.match(/^\s*Line protocol current state ?: ?(\w+)/i)){if(/^down/i.test(q[1]))c.st='down'}
  else if(q=l.match(/^\s*Description: ?(.+)$/i)){if(!/^HUAWEI, .*(Interface|Series)/i.test(q[1]))c.al=q[1].trim()}
  else if(/Internet address/i.test(l)){if(q=l.match(rx('IP\\/(\\d+)')))ip(c,q[1],+q[2]);if(/DHCP/i.test(l))c.mode='dhcp';else if(/negotiat|IPCP|PPP/i.test(l))c.mode='pppoe';else if(q)c.mode='static'}
  else if(q=l.match(/Vlan ID\s+(\d+)/i))c.vlan=q[1];
  else if(q=l.match(/Tunnel source .*?destination\s+(\d+\.\d+\.\d+\.\d+)/i))c.peer=q[1];
  else if(q=l.match(/Tunnel protocol\/transport\s+(.+?)\s*$/i))c.tun=/ipsec/i.test(q[1])?'IPsec':/gre/i.test(q[1])?'GRE':q[1].split(/[\s,]/)[0];
  else if(q=l.match(/Members in this channel:\s*(.+)/i))q[1].trim().split(/[\s,]+/).filter(es).forEach(p=>mem(c,corto(p,m)));
  else if((q=l.match(/^(\S+)\s+(UP|DOWN)\s+\d+\s*$/i))&&es(q[1]))mem(c,corto(q[1],m));
  if((q=l.match(/(\d+(?:\.\d+)?)\s*([MG])b(?:ps|\/s)?,/i))&&/duplex/i.test(l)&&c.fis)c.vel=veloz(q[1],q[2]);
  else if((q=l.match(/^\s*Speed\s*:\s*(\d+)/i))&&c.fis)c.vel=veloz(q[1]);
  if(q=l.match(/\b(full|half)[- ]duplex/i)||l.match(/\bDuplex\s*:\s*(full|half)/i))c.dup=q[1].toLowerCase();
  if(!c.hw&&(q=l.match(rx('(?:address(?: is|:)?)\\s+MAC','i'))))c.hw=mac(q[1]);
  if(q=l.match(/(\d+) (?:input|output) errors?\b/i)||l.match(/Total Error:\s*(\d+)/i))c.err=(c.err||0)+ +q[1];
 }
 for(const l of L('ipb')){const q=l.match(rx('^\\s*(\\S+)\\s+(?:IP(?:\\/(\\d+))?|unassigned)\\s+(.+)$','i'));if(!q||!es(q[1]))continue;const i=I(q[1]);
  if(q[2])ip(i,q[2],q[3]===undefined?undefined:+q[3]);
  const r=q[4].trim(),nx=r.match(/protocol-(\w+)\/link-(\w+)\/admin-(\w+)/);if(nx){estado(i,nx[3]=='down'?'admin':nx[2],nx[1]);continue}
  const e=C?r.match(/^(?:YES|NO)\s+(\S+)\s+(administratively down|\S+)\s+(\S+)/i):r.match(/^()(\S+)\s+(\S+)/);if(e){estado(i,e[2],e[3]);if(/^(DHCP|IPCP)$/i.test(e[1]))i.mode=/dhcp/i.test(e[1])?'dhcp':'pppoe'}}
 h=false;
 for(const l of L('des')){if(/^Port\s+Type\s+Speed/i.test(l)){h=true;continue}if(/^Interface\s/i.test(l)){h=false;continue}
  const q=h?l.match(/^(\S+)\s+eth\s+\S+\s+()()(.*)$/):l.match(/^(\S+)\s+(admin(?:istratively)? down|\S+)\s+(\S+)\s*(.*)$/);if(!q||!es(q[1]))continue;const i=I(q[1]);if(!h&&/up|down/i.test(q[2]))estado(i,q[2],q[3]);if(q[4].trim()&&q[4].trim()!='--'&&!/^HUAWEI, /.test(q[4]))i.al=i.al||q[4].trim()}
 for(const l of L('pst')){let q;
  if(C){if((q=l.match(/^(\S+)\s+(.*?)\s*\b(connected|notconnect|notconnec|disabled|err-disabled|inactive|suspended|sfpAbsent|xcvrAbsen\w*|noOperMem|monitoring)\s+(\d+|trunk|routed|unassigned|--)\s+(\S+)\s+(\S+)/))&&es(q[1])){const i=I(q[1]);i.fis=!VIR.test(i.n);i.st=q[3]=='connected'?'up':'down';if(q[3]=='disabled')i.off=true;if(q[2]&&q[2]!='--')i.al=i.al||q[2];
    if(q[3]=='err-disabled')d.av.push(`${i.n}: puerto bloqueado por error (err-disabled).`);
    if(i.st=='up'){i.dup=i.dup||(q[5].match(/full|half/)||[])[0];const v=q[6].match(/(\d+)(G?)/);if(v&&i.fis)i.vel=i.vel||veloz(v[1],v[2]||'M')}
    if(/^\d+$/.test(q[4])){i.acc=q[4];if(i.st=='up')mem(I('Vlan'+q[4]),i.n)}else if(q[4]=='trunk')i.acc='trunk'}}
  else if((q=l.match(/^\s*(\S+)\s+([*^]?(?:up|down)\S*)\s+(\S+)/i))&&es(q[1])){const i=I(q[1]);i.fis=!VIR.test(i.n)&&!/\.\d/.test(i.n);estado(i,q[2],i.ip?q[3]:undefined)}}
 for(const l of L('vlan')){let q;if(q=l.match(/^(\d+)\s+(\S.*?)\s+(active|suspend\w*|act\/\w+|sus\/\w+)\s*(.*)$/)){c=null;if(+q[1]>=1002&&+q[1]<=1005)continue;c={v:q[1],n:q[2]};d.vn=d.vn||{};d.vn[c.v]=c.n;h=q[4]}else if(c&&/^\s{20,}\S/.test(l))h=l;else continue;
  const x=c;h.split(/[\s,]+/).filter(es).forEach(p=>{const i=I(p);if(i.st!='down')mem(I('Vlan'+x.v),i.n);i.acc=i.acc||x.v})}
 for(const l of L('pvl')){const q=l.match(/^\s*(\S+)\s+(access|trunk|hybrid|desirable|auto|negotiation-\w+|dot1q-tunnel)\s+(\d+)\s*(.*)$/i);if(!q||!es(q[1]))continue;const i=I(q[1]);i.acc=/^(trunk|hybrid)$/i.test(q[2])?q[2].toLowerCase():q[3];
  if(i.st=='down')continue;if(/^\d+$/.test(i.acc))mem(I('Vlanif'+q[3]),i.n)}
 for(const l of L('mac')){const a=l.match(rx('MAC','i')),p=l.trim().split(/\s+/).map(x=>corto(x,m)).filter(x=>PTO.test(x)&&!VIR.test(x)||/^(Po|Eth-Trunk)\d/.test(x))[0];if(!a||!p)continue;
  const v=(C?l.match(/^\W*(\d+)\s/):l.match(/\s(\d+)\/\S/)||l.match(rx('MAC\\s+(\\d+)\\s','i')));d.mac.push({mac:mac(a[1]),vlan:v?C?v[1]:v[v.length-1]:'',p})}
 for(const x of d.mac)if(x.vlan)mem(I((C?'Vlan':'Vlanif')+x.vlan),x.p);

 // ARP
 {const ls=L('arp');for(let j=0;j<ls.length;j++){const l=ls[j],q=l.match(rx(C?'IP\\s+(\\S+)\\s+MAC\\s+(.*)$':'IP\\s+()MAC\\s+(.*)$','i'));if(!q)continue;
  if(C?q[2]=='-':/^(\d+\s+)?I\s/.test(q[4].trim()))continue;
  const i=q[4].split(/\s+/).map(x=>corto(x,m)).find(x=>PTO.test(x));if(!i)continue;
  const x={ip:q[1],mac:mac(q[3]),i},v=!C&&(ls[j+1]||'').match(/^\s+(\d+)(?:\/\S+)?\s*$/);
  if(v){x.pu=i;x.i='Vlanif'+v[1];mem(I(x.i),i)}
  if(!d.arp.some(a=>a.ip==x.ip&&a.i==x.i&&a.mac==x.mac))d.arp.push(x)}}

 // Rutas
 if(C){let cod='',dst='',msk=null;const R=(r,x={})=>{const w=(r.match(/directly connected, (\S+?),?(?:\s|$)/)||r.match(/, ([A-Za-z][\w\-]*\d[\d\/.:]*)\s*(?:,|$)/)||[])[1],g=(r.match(rx('via IP'))||[])[1];if(cod=='L')return;d.rt.push({cod,act:true,dst,dist:(r.match(/\[(\d+)\//)||[])[1],gw:g,dev:w&&es(w)?corto(w,m):'',...x})};
  for(const l of L('route')){let q;
   if(q=l.match(/^\s*(\d+\.\d+\.\d+\.\d+\/\d+), ubest\/mbest/)){dst=q[1];cod='nx';continue}
   if(cod=='nx'){if(q=l.match(/^\s+(\*?)via (.+)$/)){if(!q[1])continue;const z=(q[2].match(/\b(direct|local|hsrp|vrrp|static|ospf|bgp|eigrp|rip|am)\b/)||[])[1];if(/^(local|hsrp|vrrp|am)$/.test(z||''))continue;const r='via '+q[2];cod={direct:'C',static:'S',ospf:'O',bgp:'B',eigrp:'D',rip:'R'}[z]||'?';R(r,cod=='C'?{gw:''}:{});cod='nx'}continue}
   if(q=l.match(/^\s+\d+\.\d+\.\d+\.\d+\/(\d+) is subnetted/)){msk=+q[1];continue}if(/variably subnetted/.test(l)){msk=null;continue}
   if(q=l.match(/^([A-Za-z])((?:\s?[*%+&p]|\s?(?:IA|N1|N2|E1|E2|EX|L1|L2|ia|su)\b)*)\s+(\d+\.\d+\.\d+\.\d+)(?:\/(\d+))?\s*(.*)$/)){const k=q[4]??msk;if(k===null||k===undefined)continue;cod=q[1]+(q[2].match(/[A-Z]\w/)?' '+q[2].match(/[A-Z]\w/)[0]:'');dst=q[3]+'/'+k;if(q[5])R(q[5]);continue}
   if(cod&&dst&&/^\s+(\[\d+\/\d+\] via|is directly)/.test(l))R(l.trim())}}
 else{let dst='',pr='';const K={direct:'C',static:'S',ospf:'O',o_ase:'O E',o_nssa:'O N',o_intra:'O',ibgp:'B',ebgp:'B',bgp:'B',rip:'R','isis-l1':'i','isis-l2':'i',isis:'i',unr:'U'};
  for(const l of L('route')){const q=l.match(rx('^\\s*(?:IP\\/(\\d+)\\s+)?([A-Za-z][\\w\\-]*)\\s+(\\d+)\\s+(\\d+)\\s+(?:([A-Z]+)\\s+)?IP\\s+(\\S+)'));if(!q||!es(q[8])&&!/^InLoop/i.test(q[8]))continue;
   if(q[1])dst=q[1]+'/'+q[2];if(!dst||/^(127|255)\./.test(dst))continue;const cod=K[q[3].toLowerCase()]||q[3];if(cod=='C'&&dst.endsWith('/32')||/^InLoop/i.test(q[8]))continue;
   d.rt.push({cod,act:!q[6]||/D/.test(q[6]),dst,dist:q[4],gw:cod=='C'?'':q[7],dev:corto(q[8],m)})}}
 // Rutas configuradas
 for(const l of L('static')){let q;if(q=l.match(/^\s*(?:hostname|sysname)\s+(\S+)/)){d.st.host=d.st.host||q[1];continue}
  if(q=l.match(C?/^\s*ip route\s+(.+)$/:/^\s*ip route-static\s+(.+)$/)){const x=q[1].replace(/^(vrf|vpn-instance)\s+\S+\s+/,'').replace(/\s+(name|description|tag|track|permanent)\b.*$/,'').split(/\s+/);let z=x.shift();if(z&&z.includes('/')){const y=z.split('/');z=y[0];x.unshift(y[1])}
   const k=largo(x.shift()||'');if(num(z)===null||k===null)continue;const r={dst:`${z}/${k}`,dist:C?'1':'60'};if(x[0]&&es(x[0]))r.dev=corto(x.shift(),m);if(num(x[0])!==null)r.gw=x.shift();const p=C?x[0]:x[x.indexOf('preference')+1];if(/^\d+$/.test(p||'')&&(C||x.includes('preference')))r.dist=p;if(r.dev||r.gw)d.est.push(r)}}

 // Otra parte de la configuración: se muestra tal como viene
 if(!d.est.length&&L('static').some(l=>l.trim())){s.otros.push({c:C?'show running-config':'display current-configuration',l:L('static')});delete s.static}

 // Vecinos CDP y LLDP; un mismo equipo puede venir en los dos
 const vec=[];c=null;h='';
 for(const l of L('cdp')){let q;if(q=l.match(/^Device ID:\s*(.+)/)){vec.push(c={n:q[1].trim().replace(/\([^)]*\)$/,''),k:'cdp'});h='';continue}if(!c)continue;
  if((q=l.match(/^System Name:\s*(\S+)/)))c.n=q[1];
  else if((q=l.match(rx('I[P](?:v4)? address:\\s*IP','i')))&&!c.ip)c.ip=q[1];
  else if(q=l.match(/^Platform:\s*(.+?),\s*Capabilities:\s*(.*)$/)){c.plat=q[1].replace(/^cisco /i,'');c.cap=q[2]}
  else if(q=l.match(/^Interface:\s*(\S+?),\s*Port ID \(outgoing port\):\s*(.+?)\s*$/)){c.port=corto(q[1],m);c.rp=q[2]}}
 c=null;
 const val=(l,k)=>{const q=l.match(new RegExp('^\\s*(?:'+k+')\\s*:\\s*(.*)$','i'));return q&&q[1].trim()};
 if(C)for(const l of L('lldp')){let v;
  if((v=val(l,'Local Intf'))||(v=val(l,'Local Port id'))){if(!c||c.port)vec.push(c={k:'lldp'});c.port=corto(v,m)}
  else if(v=val(l,'Chassis id')){if(!c||c.mac!==undefined)vec.push(c={k:'lldp'});c.mac=new RegExp(MACV,'i').test(v)?mac(v):''}
  else if(!c)continue;else if(v=val(l,'Port id'))c.rp=v;else if((v=val(l,'System Name'))&&!/not advertised/i.test(v))c.n=v.replace(/^"|"$/g,'');
  else if((v=val(l,'System Description'))!==null){if(v&&!/not advertised/i.test(v))c.desc=v;else h=c}
  else if(h==c&&l.trim()){c.desc=c.desc||l.trim();h=''}
  else if(v=val(l,'Enabled Capabilities'))c.cap=v;else if(v=val(l,'System Capabilities'))c.cap=c.cap||v;
  else if((v=l.match(rx('^\\s*(?:I[P]|I[P]v4|Management Address(?:es)?):\\s*IP','i')))&&!c.ip)c.ip=v[1]}
 else{let br=null;for(const l of L('lldp')){let q,v;
  if(/^Local Intf\w*\s/i.test(l)){br=/Exptime.*Neighbor/i.test(l)?1:0;continue}
  if(q=l.match(/^\s*(\S+)\s+has\s+\d+\s+neighbor/i)){h=corto(q[1],m);br=null;c=null;continue}
  if(br!==null){const x=l.trim().split(/\s+/);if(x.length>=4&&es(x[0]))vec.push({k:'lldp',port:corto(x[0],m),...(br?{rp:x[2],n:x[3]}:{n:x[1],rp:x[2]})});continue}
  if(/^\s*Neighbor index\s*:/i.test(l)){vec.push(c={k:'lldp',port:h});continue}if(!c)continue;
  if(v=val(l,'Chassis ID'))c.mac=new RegExp(MACV,'i').test(v)?mac(v):'';else if(v=val(l,'Port ID'))c.rp=v;else if(v=val(l,'System name'))c.n=v;else if(v=val(l,'System description'))c.desc=v;
  else if(v=val(l,'System capabilities enabled'))c.cap=v;else if(v=val(l,'System capabilities supported'))c.cap=c.cap||v;else if((v=val(l,'Management address(?: value)?'))&&num(v.split(/\s/)[0])!==null&&!c.ip)c.ip=v.split(/\s/)[0]}}
 for(const v of vec.filter(v=>v.port)){v.desc=v.desc||'';v.n=(v.n||'').replace(/^([\w\-]+)\.[a-z][\w.\-]*$/i,'$1');if(v.plat)v.desc=v.plat;if(/^(--|-|N\/A)$/.test(v.n||''))v.n='';v.cap=capa(v);
  const u=x=>String(x||'').toUpperCase().replace(/\..*/,''),e=d.lldp.find(z=>z.port==v.port&&(u(z.n)==u(v.n)||z.mac&&z.mac==v.mac||z.ip&&z.ip==v.ip));
  if(e)for(const k of ['n','ip','mac','rp','desc','cap'])e[k]=e[k]||v[k];else d.lldp.push(v)}

 // Protocolos
 for(const l of L('bgp')){let q;if(q=l.match(/local AS number\s*:?\s*([\d.]+)/i))d.as=q[1];
  else if(C?q=l.match(rx('^\\*?\\s*IP\\s+4\\s+([\\d.]+)\\s+(?:\\S+\\s+){6}(.+?)\\s*$')):q=l.match(rx('^\\s*IP\\s+4\\s+([\\d.]+)\\s+\\d+\\s+\\d+\\s+\\d+\\s+\\S+\\s+(\\S+)')))d.bgp.push({ip:q[1],as:q[2],ok:C?/^\d+$/.test(q[3]):/^established$/i.test(q[3]),e:q[3]})}
 c=null;
 for(const l of L('ospf')){let q;
  if(C){if(q=l.match(rx('^\\s*IP\\s+\\d+\\s+(\\S+?)\\/\\s*(\\S+)\\s+\\S+\\s+IP\\s+(\\S+)')))d.ospf.push({id:q[1],e:q[2]+(q[3]=='-'?'':'/'+q[3]),ip:q[4],i:corto(q[5],m)})}
  else if(q=l.match(rx('interface IP\\s*\\(([^)]+)\\)','i')))h=corto(q[2],m);
  else if(q=l.match(rx('Router ID:\\s*IP\\s+Address:\\s*IP','i')))d.ospf.push(c={id:q[1],ip:q[2],i:h,e:''});
  else if(c&&(q=l.match(/^\s*State:\s*(\S+)/i)))c.e=q[1];
  else if((q=l.match(rx('^\\s*\\d+\\.\\d+\\.\\d+\\.\\d+\\s+(\\S+)\\s+IP\\s+(\\S+)')))&&es(q[1]))d.ospf.push({id:q[2],i:corto(q[1],m),e:q[3]})}
 for(const l of L('vrrp')){let q;
  if(C){if((q=l.match(rx('^(\\S+)\\s+(\\d+)\\s+.*?\\b(Active|Standby|Init|Listen|Speak|Learn|Master|Backup)\\b.*?IP\\s*$','i')))&&es(q[1]))d.vir.push({i:corto(q[1],m),g:q[2],e:q[3],ip:q[4]})}
  else if((q=l.match(rx('^\\s*(\\d+)\\s+(Master|Backup|Initialize)\\s+(\\S+)\\s+\\S+\\s+IP','i')))&&es(q[3]))d.vir.push({i:corto(q[3],m),g:q[1],e:q[2],ip:q[4]})}
 for(const v of d.vir){v.p=/^(active|standby|listen|speak|learn)$/i.test(v.e)?'HSRP':C?'':'VRRP';I(v.i).vir=v;if(/^init/i.test(v.e))d.av.push(`${v.p||'HSRP/VRRP'} de ${v.i} sin iniciar.`)}
 for(const l of L('dhcp')){let q;if(C){if(q=l.match(/^(\d+\.\d+\.\d+\.\d+)\s+([0-9a-f][0-9a-f.:]+)/i)){const x=q[2].replace(/[^0-9a-f]/gi,'');d.dhcp.push({ip:q[1],mac:mac(x.length>=14&&x.startsWith('01')?x.slice(2,14):x.slice(0,12))})}}
  else if(q=l.match(rx('^\\s*\\d+\\s+IP\\s+MAC','i')))d.dhcp.push({ip:q[1],mac:mac(q[2])})}

 // Túneles
 const V=(n,x)=>d.vpn[n]=Object.assign(d.vpn[n]||{n,redes:[]},x);
 for(const i of Object.values(d.ifs))if(i.type=='tunnel'&&!i.off&&(i.peer||i.ip))V(i.n,{peer:i.peer,tipo:i.tun||'Túnel',al:i.al,...(i.st?{tot:1,up:i.st=='up'?1:0}:{})});
 c=null;h={};
 for(const l of L('cry')){let q;if(q=l.match(/^Interface:\s*(\S+)/))h={i:corto(q[1],m)};else if(q=l.match(/^Session status:\s*(\S+)/))h.e=/^UP/i.test(q[1])?1:0;
  else if(q=l.match(rx('^Peer:\\s*IP'))){const n=/^Tunnel/.test(h.i)?h.i:'VPN '+q[1],y=d.vpn[n];c=V(n,{peer:q[1],tipo:'IPsec',tot:1,up:y&&y.tipo=='IPsec'&&y.up||h.e||0})}
  else if(c&&(q=l.match(/IPSEC FLOW: permit \S+\s+\S+\s+(\d+\.\d+\.\d+\.\d+)\/(\d+\.\d+\.\d+\.\d+)/))){const k=largo(q[2]);if(k&&k<32&&!c.redes.includes(q[1]+'/'+k))c.redes.push(q[1]+'/'+k)}}
 {const pe={};for(const l of L('ike')){const q=l.match(rx('^\\s*\\d+\\s+IP(?::\\d+)?\\s+(.*)$'));if(!q)continue;const x=pe[q[1]]=pe[q[1]]||{up:0};if(/(v[12]:|\s)2\s*(\S+\s+\S+)?\s*$/.test(' '+q[2])&&/RD/.test(q[2]))x.up=1}
  for(const p in pe){const y=Object.values(d.vpn).find(v=>v.peer==p);V(y?y.n:'VPN '+p,{peer:p,tipo:'IPsec',tot:1,up:pe[p].up})}}

 // Rendimiento
 {const x=L('cpu').join('\n'),q=x.match(/five seconds:\s*(\d+)%/)||x.match(/(?:CPU Usage|System CPU Using Percentage)\s*:\s*(\d+)%/i);if(q)d.perf.cpu=+q[1];
  const y=L('mem').join('\n'),a=y.match(/^Processor\s+\S+\s+(\d+)\s+(\d+)/m),b=y.match(/Memory Using Percentage(?: Is)?\s*:\s*(\d+)%/i);if(a)d.perf.mem=Math.round(a[2]/a[1]*100);else if(b)d.perf.mem=+b[1]}

 // ---------- Completar lo que estas marcas no dicen de forma directa ----------
 const F=d.ifs;
 for(const r of d.rt)if(r.cod=='C'&&r.dev){const [a,k]=r.dst.split('/'),i=I(r.dev);if(i.ip&&i.c===undefined&&dentro(i.ip,red(a,+k)))i.c=+k}
 const RI=Object.values(F).filter(i=>i.ip&&i.c!==undefined&&i.c<32).map(i=>[i.n,red(i.ip,i.c),i]).concat(d.rt.filter(r=>r.cod=='C'&&r.dev&&!r.dst.endsWith('/32')).map(r=>{const [a,k]=r.dst.split('/');return[r.dev,red(a,+k),F[r.dev]||{}]})),
  porRed=a=>(RI.filter(q=>dentro(a,q[1])).sort((x,y)=>!!x[2].off-!!y[2].off||y[1].c-x[1].c)[0]||[])[0]||'';
 // Rutas que solo indican el siguiente salto: se sigue el salto hasta una red conectada
 const sale=(g,n=0)=>{const i=porRed(g);if(i||n>3)return i;const r=d.rt.filter(r=>r.act&&r.cod!='C'&&r.dst!='0.0.0.0/0'&&dentro(g,red(r.dst.split('/')[0],+r.dst.split('/')[1]))).sort((a,b)=>b.dst.split('/')[1]-a.dst.split('/')[1])[0];return r?r.dev||(r.gw&&r.gw!=g?sale(r.gw,n+1):''):''};
 for(const r of [...d.rt,...d.est])if(!r.dev&&r.gw)r.dev=sale(r.gw);
 // Huawei puede mostrar el puerto físico en el ARP: se busca la interfaz con IP
 for(const a of d.arp){const i=F[a.i];if(!(i&&(i.ip||RI.some(q=>q[0]==a.i)))){const n=porRed(a.ip);if(n&&n!=a.i){a.pu=a.pu||a.i;a.i=n;if(!/\./.test(n))mem(I(n),a.pu)}}const x=d.mac.find(q=>q.mac==a.mac);if(x)a.pu=a.pu||x.p}
 for(const a of d.arp)if(a.pu==a.i)delete a.pu;
 for(const x of d.dhcp)x.i=porRed(x.ip);
 // Sin rol de interfaz: la descripción puede decir que es una WAN
 for(const i of Object.values(F)){if(i.al&&/(^|[^a-z])(wan|internet|isp|mpls)([^a-z]|$)/i.test(i.al)&&!/wan.*(backup )?lan\b/i.test(i.al)&&i.type=='x')i.w=true;
  const v=(i.n.match(/^Vlan(?:if)?(\d+)$/)||[])[1];if(v){i.vid=v;if(!i.al&&d.vn&&d.vn[v]&&!/^VLAN0*\d+$/i.test(d.vn[v]))i.al=d.vn[v]}
  if(i.st!='up'){delete i.vel;delete i.dup}
  if(i.fis&&(i.dup||i.err!==undefined||i.hw))d.nic.push({p:i.n,link:i.off?'deshabilitado':i.st,vel:i.vel,dup:i.dup,mac:i.hw,err:i.err})}
 for(const r of [...d.rt,...d.est])if(r.dst=='0.0.0.0/0'&&r.gw&&F[r.dev]){const a=d.arp.find(a=>a.ip==r.gw);if(a&&a.pu)F[r.dev].pg=a.pu}

 pruebas(s.otros,d);
 const V2=o=>Object.keys(o);
 d.vac={int:V2(F),ipb:V2(F),des:V2(F),pst:V2(F),route:d.rt,cdp:vec.filter(v=>v.k=='cdp'),lldp:vec.filter(v=>v.k=='lldp'),cry:Object.values(d.vpn).filter(v=>v.tipo=='IPsec'),ike:Object.values(d.vpn).filter(v=>v.tipo=='IPsec'),vrrp:d.vir,vlan:V2(d.vn||{}),mac:d.mac,cpu:d.perf.cpu===undefined?[]:[1],mem:d.perf.mem===undefined?[]:[1],status:d.st.ver?[1]:[]};
 return d}

// ---------- Ejemplos con datos simulados ----------
const EJ={cisco:`RT-DEMO#show version
Cisco IOS XE Software, Version 17.03.04a
RT-DEMO uptime is 5 weeks, 2 days, 3 hours, 10 minutes
cisco ISR4331/K9 (1RU) processor with 1795979K/6147K bytes of memory.
RT-DEMO#show interfaces
GigabitEthernet0/0/0 is up, line protocol is up 
  Hardware is ISR4331-3x1GE, address is 0200.0000.0a01 (bia 0200.0000.0a01)
  Description: WAN Fibra principal
  Internet address is 203.0.113.2/30
  Full Duplex, 1000Mbps, link type is auto, media type is T
     0 input errors, 0 CRC, 0 frame, 0 overrun, 0 ignored
     0 output errors, 0 collisions, 0 interface resets
GigabitEthernet0/0/1 is up, line protocol is up 
  Hardware is ISR4331-3x1GE, address is 0200.0000.0a02 (bia 0200.0000.0a02)
  Description: Hacia SW-OFICINA
  Full Duplex, 1000Mbps, link type is auto, media type is T
     12 input errors, 12 CRC, 0 frame, 0 overrun, 0 ignored
     0 output errors, 0 collisions, 0 interface resets
GigabitEthernet0/0/1.10 is up, line protocol is up 
  Description: Oficina
  Internet address is 192.168.10.1/24
  Encapsulation 802.1Q Virtual LAN, Vlan ID  10.
GigabitEthernet0/0/1.20 is up, line protocol is up 
  Description: Voz
  Internet address is 10.20.0.1/24
  Encapsulation 802.1Q Virtual LAN, Vlan ID  20.
GigabitEthernet0/0/2 is up, line protocol is up 
  Description: WAN Respaldo
  Internet address is 198.51.100.6/30
  Full Duplex, 100Mbps, link type is auto, media type is T
Tunnel10 is up, line protocol is up 
  Description: SEDE-SUR
  Internet address is 172.31.0.1/30
  Tunnel source 203.0.113.2 (GigabitEthernet0/0/0), destination 192.0.2.40
  Tunnel protocol/transport IPSEC/IP
RT-DEMO#show ip arp
Protocol  Address          Age (min)  Hardware Addr   Type   Interface
Internet  203.0.113.1             0   0200.0000.0101  ARPA   GigabitEthernet0/0/0
Internet  203.0.113.2             -   0200.0000.0a01  ARPA   GigabitEthernet0/0/0
Internet  198.51.100.5            3   0200.0000.0102  ARPA   GigabitEthernet0/0/2
Internet  192.168.10.2            1   0200.0000.0202  ARPA   GigabitEthernet0/0/1.10
Internet  192.168.10.10           0   000c.2900.0210  ARPA   GigabitEthernet0/0/1.10
Internet  192.168.10.21           4   0200.0000.0221  ARPA   GigabitEthernet0/0/1.10
Internet  10.20.0.11              0   0200.0000.0311  ARPA   GigabitEthernet0/0/1.20
Internet  10.20.0.12              0   0200.0000.0312  ARPA   GigabitEthernet0/0/1.20
RT-DEMO#show ip route
Codes: L - local, C - connected, S - static, R - RIP, M - mobile, B - BGP
Gateway of last resort is 203.0.113.1 to network 0.0.0.0

S*    0.0.0.0/0 [1/0] via 203.0.113.1
      10.0.0.0/8 is variably subnetted, 3 subnets, 2 masks
C        10.20.0.0/24 is directly connected, GigabitEthernet0/0/1.20
L        10.20.0.1/32 is directly connected, GigabitEthernet0/0/1.20
S        10.80.0.0/24 is directly connected, Tunnel10
      192.168.10.0/24 is variably subnetted, 2 subnets, 2 masks
C        192.168.10.0/24 is directly connected, GigabitEthernet0/0/1.10
L        192.168.10.1/32 is directly connected, GigabitEthernet0/0/1.10
      203.0.113.0/24 is variably subnetted, 2 subnets, 2 masks
C        203.0.113.0/30 is directly connected, GigabitEthernet0/0/0
RT-DEMO#show cdp neighbors detail
-------------------------
Device ID: SW-OFICINA.demo.local
Entry address(es): 
  IP address: 192.168.10.2
Platform: cisco WS-C2960X-24PS-L,  Capabilities: Switch IGMP 
Interface: GigabitEthernet0/0/1,  Port ID (outgoing port): GigabitEthernet1/0/24
RT-DEMO#show running-config | include ^ip route
ip route 0.0.0.0 0.0.0.0 203.0.113.1
ip route 0.0.0.0 0.0.0.0 198.51.100.5 200
ip route 10.80.0.0 255.255.255.0 Tunnel10
`,huawei:`<AR-DEMO>display version
Huawei Versatile Routing Platform Software
VRP (R) software, Version 5.170 (AR650 V300R019C10SPC300)
HUAWEI AR651 Router uptime is 12 weeks, 1 day, 4 hours, 20 minutes
<AR-DEMO>display interface
GigabitEthernet0/0/8 current state : UP
Line protocol current state : UP
Description:WAN Fibra principal
Route Port,The Maximum Transmit Unit is 1500
Internet Address is 203.0.113.2/30
IP Sending Frames' Format is PKTFMT_ETHNT_2, Hardware address is 0200-0000-0b01
Speed : 1000,  Loopback: NONE
Duplex: FULL,  Negotiation: ENABLE
  Total Error:                    0
GigabitEthernet0/0/1 current state : UP
Line protocol current state : UP
Description:Hacia SW-OFICINA
Switch Port, PVID :    1, TPID : 8100(Hex), The Maximum Frame Length is 1628
IP Sending Frames' Format is PKTFMT_ETHNT_2, Hardware address is 0200-0000-0b02
Speed : 1000,  Loopback: NONE
Duplex: FULL,  Negotiation: ENABLE
  Total Error:                    0
Vlanif10 current state : UP
Line protocol current state : UP
Description:Oficina
Internet Address is 192.168.10.1/24
Vlanif30 current state : UP
Line protocol current state : UP
Description:CCTV
Internet Address is 10.30.0.1/24
<AR-DEMO>display arp
IP ADDRESS      MAC ADDRESS     EXPIRE(M) TYPE        INTERFACE   VPN-INSTANCE 
                                          VLAN/CEVLAN(SIP/DIP)          
------------------------------------------------------------------------------
203.0.113.2     0200-0000-0b01            I -         GE0/0/8
203.0.113.1     0200-0000-0101  18        D-0         GE0/0/8
192.168.10.1    0200-0000-0b02            I -         Vlanif10
192.168.10.2    0200-0000-0202  15        D-0         GE0/0/1
                                            10/-
192.168.10.21   0200-0000-0221  12        D-0         GE0/0/1
                                            10/-
192.168.10.22   0200-0000-0222  9         D-0         GE0/0/1
                                            10/-
10.30.0.21      0200-0000-0421  20        D-0         GE0/0/1
                                            30/-
------------------------------------------------------------------------------
Total:7         Dynamic:5       Static:0     Interface:2
<AR-DEMO>display ip routing-table
Route Flags: R - relay, D - download to fib
Destination/Mask    Proto   Pre  Cost      Flags NextHop         Interface

        0.0.0.0/0   Static  60   0          RD   203.0.113.1     GigabitEthernet0/0/8
      10.30.0.0/24  Direct  0    0           D   10.30.0.1       Vlanif30
      10.30.0.1/32  Direct  0    0           D   127.0.0.1       Vlanif30
      10.50.0.0/16  Static  60   0          RD   192.168.10.2    Vlanif10
   192.168.10.0/24  Direct  0    0           D   192.168.10.1    Vlanif10
    203.0.113.0/30  Direct  0    0           D   203.0.113.2     GigabitEthernet0/0/8
<AR-DEMO>display lldp neighbor
GigabitEthernet0/0/1 has 1 neighbor(s):

Neighbor index :1
Chassis type   :MAC address
Chassis ID     :0200-0000-0202
Port ID type   :Interface name
Port ID        :GigabitEthernet0/0/24
System name         :SW-OFICINA
System description  :S5735-L24P4S-A
System capabilities supported   :bridge router
System capabilities enabled     :bridge router
Management address type  :ipv4
Management address value :192.168.10.2
`};
return{CMDS,corto,marca,ocultar,leer,equipos,EJ,NOMBRE:{fortinet:'FortiGate',cisco:'Cisco',huawei:'Huawei'},PAUSA:{cisco:'terminal length 0',huawei:'screen-length 0 temporary'}};
})();
