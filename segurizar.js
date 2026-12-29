// Ventana "Segurizar equipos": acceso centralizado (TACACS+ / RADIUS), usuarios locales, listas de acceso y hora.
// Función independiente del resto. Este repositorio es público: aquí van solo comandos.
// Claves, usuarios e IP de gestión salen del perfil de seguridad que cada persona carga en su navegador.
(()=>{
const num=s=>{const p=String(s).split('.');return p.length==4&&p.every(x=>/^\d{1,3}$/.test(x)&&+x<256)?p.reduce((a,x)=>a*256+ +x,0):null},str=n=>[24,16,8,0].map(b=>Math.floor(n/2**b)%256).join('.');
const red=s=>{const m=String(s||'').trim().match(/^([\d.]+)\s*\/\s*(\d{1,2})$/),n=m&&num(m[1]),c=m&&+m[2];if(!m||n===null||c>32)return null;const z=2**(32-c),b=n-n%z;return{n:b,z,c,ip:str(b),m:str(2**32-z),w:str(z-1),t:str(b)+'/'+c,movida:b!=n}};
const en=(ip,r)=>{const n=num(ip);return n!==null&&n>=r.n&&n<r.n+r.z};
// ---------- Perfil: [clave, descripción, formato] ----------
const PERFIL=[['red1','Red de gestión 1, ej. 198.51.100.0/28','red'],['red2','Red de gestión 2','red'],['red3','Red de gestión 3','red'],['servidor1','Servidor de autenticación 1','ip'],['servidor2','Servidor de autenticación 2','ip'],['ntp','Servidor de hora','ip'],
 ['usuario_n14','Usuario local de operación (nivel 14)','nom'],['usuario_n15','Usuario local de administración (nivel 15)','nom'],
 ['tacacs_clave','Clave TACACS+ para Cisco IOS'],['cisco_radius1_clave7','Clave RADIUS del servidor 1, cifrada tipo 7'],['cisco_radius2_clave7','Clave RADIUS del servidor 2, cifrada tipo 7'],['cisco_n14_secret5','Contraseña del usuario de operación, cifrada tipo 5'],['cisco_n15_secret5','Contraseña del usuario de administración, cifrada tipo 5'],
 ['nxos_tacacs_clave7','Clave TACACS+ para NX-OS, cifrada tipo 7'],
 ['huawei_radius_cifrada','Clave RADIUS cifrada de Huawei'],['huawei_n14_cifrada','Contraseña cifrada del usuario de operación en Huawei'],['huawei_n15_cifrada','Contraseña cifrada del usuario de administración en Huawei'],
 ['fortinet_radius_clave','Clave RADIUS para Fortinet'],['fortinet_n14_enc','Contraseña ENC del usuario de operación en Fortinet'],['fortinet_n15_enc','Contraseña ENC del usuario de administración en Fortinet'],['fortinet_host_extra','Host adicional autorizado para administración por VPN (opcional)','ip'],
 ['vpn_gw','VPN de gestión: IP remota','ip'],['vpn_dh','VPN de gestión: grupo DH','n'],['vpn_psk','VPN de gestión: clave compartida']];
const RANGO=/^vpn_(\d+)_(red|gw|dh|psk)$/,FORM={red:v=>!!red(v),ip:v=>num(v)!==null,n:v=>/^\d{1,2}$/.test(v),nom:v=>/^[\w.\-@]{1,32}$/.test(v)};
const formato=k=>{const r=k.match(RANGO);return r?{red:'red',gw:'ip',dh:'n'}[r[2]]:(PERFIL.find(p=>p[0]==k)||[])[2]};
function leerPerfil(t){const p={},mal=[];for(const l of t.replace(/^\ufeff/,'').split(/\r?\n/)){if(!l.trim()||/^\s*#/.test(l))continue;const m=l.match(/^\s*(\w+)\s*=\s*(.*?)\s*$/);if(!m||!(RANGO.test(m[1])||PERFIL.some(q=>q[0]==m[1]))){mal.push((m?m[1]:l.trim()).slice(0,30));continue}
  if(!m[2])continue;const f=FORM[formato(m[1])];if(f?!f(m[2]):/[\x00-\x1f\x7f]/.test(m[2])||m[2].length>200)mal.push(m[1]);else p[m[1]]=m[2]}
 return{p,mal}}
const plantilla=()=>'# Perfil de seguridad. Completa los valores y carga el archivo en "Segurizar equipos".\n# Contiene claves: no lo subas a GitHub ni lo envíes por canales abiertos.\n\n'+PERFIL.map(([k,d])=>`# ${d}\n${k} = `).join('\n')+'\n\n# VPN de gestión para un rango de loopback distinto. Repite con vpn_2_, vpn_3_…\nvpn_1_red = \nvpn_1_gw = \nvpn_1_dh = \nvpn_1_psk = \n';
// ---------- Plantillas. d: datos, P(k): valor del perfil, R(k): red del perfil ----------
const intf=(d,l)=>/^\d+$/.test(d.intf)?l+d.intf:d.intf;
const SERV=['no service pad','service tcp-keepalives-in','service tcp-keepalives-out','service timestamps debug datetime msec localtime show-timezone','service timestamps log datetime msec localtime show-timezone','service password-encryption','service sequence-numbers','security authentication failure rate 3 log','logging buffered 512000','logging console critical','no ip source-route','no ip bootp server','no ip http server','no ip http secure-server','no enable password','no enable secret'];
const redes=(d,R)=>[R('red1'),R('red2'),R('red3')],aclIOS=(d,R)=>['ip access-list standard ACCESO',...redes(d,R).map(r=>`permit ${r.ip} ${r.w}`),d.lan&&`permit ${d.lan.ip} ${d.lan.w}`,`permit ${d.wan.ip} ${d.wan.w}`,'!'];
const rutas=(d,R)=>d.ruteo=='estatico'?[...redes(d,R).map(r=>`ip route ${d.vrf?`vrf ${d.vrf} `:''}${r.ip} ${r.m} ${d.gw}`),'!']:[];
const ntpIOS=(d,P)=>['clock timezone CHILE -3 0',`ntp source ${intf(d,'Loopback')}`,`ntp server ${d.vrf?`vrf ${d.vrf} `:''}${P('ntp')} prefer`,'!'];
const usIOS=P=>[`username ${P('usuario_n14')} privilege 14 secret 5 ${P('cisco_n14_secret5')}`,`username ${P('usuario_n15')} privilege 15 secret 5 ${P('cisco_n15_secret5')}`,'!'];
const NIV=[0,1,14,15],vty=r=>[`line vty ${r}`,'login authentication VTY',...NIV.map(n=>`accounting commands ${n} VTY`),'accounting exec VTY',...NIV.map(n=>`authorization commands ${n} VTY`),'authorization exec VTY','access-class ACCESO in vrf-also','!'];
const RAYA='='.repeat(59);
const tacacs=(d,P,R)=>['aaa new-model','!','aaa group server tacacs+ Claro',...[1,2].map(i=>`server-private ${P('servidor'+i)} single-connection key ${P('tacacs_clave')}`),d.vrf&&`ip vrf forwarding ${d.vrf}`,`ip tacacs source-interface ${intf(d,'Loopback')}`,'!',
 'aaa authentication login VTY group Claro local','aaa authentication enable default none','aaa authorization config-commands','aaa authorization exec VTY group Claro local',...NIV.map(n=>`aaa authorization commands ${n} VTY group Claro local`),'aaa accounting exec VTY start-stop group Claro',...NIV.map(n=>`aaa accounting commands ${n} VTY start-stop group Claro`),'!','no aaa authorization console','aaa authentication login CONSOLE none','!',
 'privilege exec all level 1 ping','privilege exec all level 1 traceroute','file privilege 2','!','privilege configure all level 14 interface','privilege configure all level 14 ip','privilege exec level 14 configure terminal','privilege exec level 14 configure','privilege exec all level 1 show startup-config','privilege exec all level 1 show running-config','privilege exec all level 1 show','privilege exec all level 14 undebug','privilege exec all level 14 debug','!',
 ...usIOS(P),...aclIOS(d,R),'line con 0','login authentication CONSOLE','privilege level 15','!',...vty('1 4'),...vty('5 15'),...ntpIOS(d,P),
 'banner login %',RAYA,'         Equipo Administrado por Claro Chile S.A.','','',' El acceso no autorizado a este equipo esta penado por ley','  Si Ud. no es usuario autorizado, Favor de desconectarse','    inmediatamente.  Todas las conexiones son auditadas.','      (CENTRO DE CONTACTOS EMPRESA 800-000-171)','',RAYA,'%','!',...rutas(d,R),...SERV];
const cfg='banner exception crypto l2tp-class pseudowire-class snmp snmp-server route-map access-list router interface policy-map class-map track chat-script vlan spanning-tree errdisable mls qos ntp ip flow clock hostname call-manager-fallback controller dial-peer voice voice-card voice-port do'.split(' ');
const radius=(d,P,R)=>[...['description','encapsulation','vbr-nrt','vbr-rt','cbr'].map(x=>`privilege atm-vc-config all level 14 ${x}`),...cfg.map(x=>`privilege configure all level 14 ${x}`),
 ...['level 14 copy ftp','level 14 copy flash','level 14 copy tftp','level 14 copy','all level 14 dir','all level 14 license','all level 14 cellular','all level 14 clock','level 14 write memory','level 14 write','all level 7 traceroute','all level 7 ping','level 15 enable','level 14 configure terminal','level 14 configure','all level 7 send','all level 14 reload','all level 14 undebug','all level 7 terminal','all level 7 show startup-config','all level 14 show running-config','all level 7 show','all level 14 debug','all level 14 clear','all level 14 vlan database'].map(x=>'privilege exec '+x),'!','file privilege 7','!',
 'aaa new-model','!','aaa group server radius claro',...[1,2].map(i=>`server-private ${P('servidor'+i)} auth-port 1812 acct-port 1813 key 7 ${P(`cisco_radius${i}_clave7`)}`),d.vrf&&`ip vrf forwarding ${d.vrf}`,`ip radius source-interface ${intf(d,'Loopback')}${d.vrf?' vrf '+d.vrf:''}`,'!',
 'aaa authentication login default group claro local','aaa authorization exec default group claro local','aaa accounting exec default start-stop group claro','no aaa authorization console','aaa authentication login CONSOLE none','aaa session-id common','!',...usIOS(P),...aclIOS(d,R),'line con 0','login authentication CONSOLE','privilege level 15',...['0 15','0 4'].flatMap(r=>['line vty '+r,'access-class ACCESO in vrf-also','default password','default privilege level']),'!',...ntpIOS(d,P),...rutas(d,R),...SERV];
const nxos=(d,P,R)=>[...[1,2].map(i=>`tacacs-server host ${P('servidor'+i)} key 7 "${P('nxos_tacacs_clave7')}" single-connection`),'aaa group server tacacs+ CLARO',` server ${P('servidor1')}`,` server ${P('servidor2')}`,` source-interface ${intf(d,'loopback')}`,d.vrf&&` use-vrf ${d.vrf}`,'!','aaa authentication login default group CLARO local','aaa authentication login console local','aaa authorization config-commands default group CLARO','aaa authorization commands default group CLARO','aaa accounting default group CLARO','!',
 'ip access-list ACCESO',...[...redes(d,R),d.wan,d.lan].filter(Boolean).map((r,i)=>` ${(i+1)*10} permit ${r.t} any`),'!','line vty',' access-class ACCESO in','!'];
const huawei=(d,P,R)=>{const v=d.vrf?`vpn-instance ${d.vrf} `:'',lo=/^\d+$/.test(d.intf),src=lo?`loopback ${d.intf}`:`ip-address ${d.cpe}`,u=[['usuario_n14','huawei_n14_cifrada',2],['usuario_n15','huawei_n15_cifrada',3]];return[
 'command-privilege level 3 view user delete','command-privilege level 3 view system super','command-privilege level 3 view user super','command-privilege level 2 view user save','command-privilege level 2 view cli_8f display current-configuration','command-privilege level 1 view cli_8f display saved-configuration','#',
 'radius-server template claro',`radius-server shared-key cipher ${P('huawei_radius_cifrada')}`,...['authentication','accounting'].flatMap(a=>[1,2].map(i=>`radius-server ${a} ${P('servidor'+i)} 1812 ${v}source ${src} weight ${i==1?80:40}`)),'undo radius-server user-name domain-included','#',
 'aaa','authentication-scheme default','authentication-mode radius local','authentication-super none','authorization-scheme default','authorization-mode if-authenticated local','accounting-scheme default','accounting-mode radius','accounting start-fail online','domain default','radius-server claro','domain default_admin','radius-server claro','#',
 'aaa',...u.flatMap(([a,b,n])=>[`local-user ${P(a)} password cipher ${P(b)}`,`local-user ${P(a)} privilege level ${n}`,`local-user ${P(a)} service-type telnet ssh terminal`]),'#',
 ...(d.ruteo=='estatico'?[...redes(d,R).map(r=>`ip route-static ${v}${r.ip} ${r.m} ${d.gw}`),'#']:[]),
 'acl name ACCESO 2999',...[...redes(d,R),d.wan,d.lan].filter(Boolean).map((r,i)=>`rule ${(i+2)*10} permit ${v}source ${r.ip} ${r.w}`),'#',
 'user-interface con 0','authentication-mode password','user privilege level 15',...['1 4','5 15'].flatMap(r=>['user-interface vty '+r,'acl 2999 inbound','authentication-mode aaa','undo user privilege level']),'#',
 `ntp-service source-interface ${intf(d,'loopback ')}`,`ntp-service unicast-server ${v}${P('ntp')} source-interface ${intf(d,'loopback ')}`,'return','clock timezone CHILE minus 03:00:00','#']};
// Fortinet
const GRP='mntgrp admingrp updategrp authgrp sysgrp netgrp loggrp routegrp fwgrp vpngrp utmgrp endpoint-control-grp wifi'.split(' ');
const perfiles=()=>['    config system accprofile',...[['monitor','read'],['noaccess','none']].flatMap(([n,v])=>[`        edit "${n}"`,'        set scope vdom',"        set comments ''",...GRP.map(g=>`        set ${g} ${v}`),'    next']),'end'];
const fRadius=(d,P,a,b)=>['        config user radius','                edit "Radius"',`                set server "${P('servidor'+a)}"`,`                set secret ${P('fortinet_radius_clave')}`,`                set nas-ip ${d.fip}`,'                set auth-type pap',`                set source-ip ${d.fip}`,`                set secondary-server "${P('servidor'+b)}"`,`                set secondary-secret ${P('fortinet_radius_clave')}`,'            next','    end','config user group','  edit "Remote_Radius"','    set group-type firewall','    set member "Radius"','  next','end'];
const admin=(d,P,R,vpn)=>{const base=redes(d,R),loc=vpn?[]:[d.wan,d.lan],x=vpn&&P.op('fortinet_host_extra'),
  th=l=>l.map((r,i)=>r&&`    set trusthost${i+1} ${r.ip} ${r.m}`),us=(n,prof,enc,l,w)=>[`  edit "${n}"`,'    set remote-auth enable',`    set accprofile "${prof}"`,`    set vdom ${d.vdom?[d.vadm,...d.votros].join(' '):'root'}`,w&&'    set wildcard enable','    set remote-group "Remote_Radius"',enc&&`    set password ENC ${enc}`,'    set accprofile-override enable',...th(l),'  next'];
 return['config system admin',...us('wildcard','noaccess','',[...base,...loc],1),...us(P('usuario_n14'),'prof_admin',P('fortinet_n14_enc'),[...base,...loc]),...us(P('usuario_n15'),'super_admin',P('fortinet_n15_enc'),x?[base[0],base[1],{ip:x,m:'255.255.255.255'},base[2]]:[...base,...loc]),'end']};
const mgmt=d=>d.vdom?['config global','  config system global',`    set management-vdom ${d.vadm}`,'   end','end','config global']:[];
const fNtp=(d,P)=>[d.vdom&&'config global','config system ntp','    set type custom','    config ntpserver','        edit 1',`            set server "${P('ntp')}"`,'        next','    end','    set ntpsync enable',`    set source-ip ${d.fip}`,'    set syncinterval 60','end',d.vdom&&'end'];
const abre=d=>d.vdom?['config vdom',`    edit ${d.vadm}`]:[],cierra=d=>[d.vdom&&'end'];
const cpe=(d,P,R)=>[...mgmt(d),...perfiles(),...cierra(d),...abre(d),...fRadius(d,P,1,2),...admin(d,P,R),
 ...(d.ruteo=='estatico'?['config router static',...redes(d,R).flatMap(r=>['  edit 0',`    set dst ${r.ip} ${r.m}`,`    set gateway ${d.gw}`,`    set device "${d.port}"`,'  next']),'end']:[]),...cierra(d),...fNtp(d,P)];
// Datos de la VPN según el rango de la loopback
const rango=(d,P)=>{const i=[...new Set(Object.keys(P.todo).map(k=>(k.match(RANGO)||[])[1]).filter(Boolean))].find(i=>{const r=red(P.todo[`vpn_${i}_red`]);return r&&en(d.fip,r)}),k=x=>P(i?`vpn_${i}_${x}`:'vpn_'+x);return{gw:k('gw'),dh:k('dh'),psk:k('psk')}};
const tunel=(d,q,s,port)=>['config vpn ipsec phase1-interface',`     edit "Red_Gestion${s}"`,`        set interface ${/^[\w.\-]+$/.test(port)?port:`"${port}"`}`,'        set ike-version 2','        set peertype any','        set net-device disable','        set proposal aes128-sha256',`        set dhgrp ${q.dh}`,`        set remote-gw ${q.gw}`,`        set psksecret ${q.psk}`,s&&'        set monitor Red_Gestion','     next','  end',
 'config vpn ipsec phase2-interface',`     edit "P2_gestion${s}"`,`        set phase1name "Red_Gestion${s}"`,'        set proposal aes128-sha256',`        set dhgrp ${q.dh}`,'        set auto-negotiate enable','        set src-addr-type name','        set dst-addr-type name','        set src-name "L0_Admin"','        set dst-name "RG"','     next',' end',
 'config router static',...['RG','RG_131'].flatMap(a=>['   edit 0',`      set device "Red_Gestion${s}"`,`      set dstaddr "${a}"`,'   next']),'end',
 'config firewall policy','    edit 0',`        set srcintf "Red_Gestion${s}"`,'        set dstintf "loopback"','        set srcaddr "RG"','        set dstaddr "L0_Admin"','        set action accept','        set schedule "always"','        set service "ALL"','    next','end'];
const vpn=(d,P,R)=>{const q=rango(d,P);return[...abre(d),'      config system interface','         edit "loopback"',`         set vdom ${d.vdom?d.vadm:'root'}`,`         set ip ${d.fip} 255.255.255.255`,`         set allowaccess ${d.plano?'ping https http ssh telnet snmp fgfm':'ping https ssh snmp fgfm'}`,'         set type loopback','      next','   end',
 'config firewall address',' edit "L0_Admin"',`   set subnet ${d.fip} 255.255.255.255`,'  next',...redes(d,R).flatMap((r,i)=>[`  edit "RG_${i+1}"`,'    set allow-routing enable',`    set subnet ${r.ip} ${r.m}`,' next']),' edit "RG_131"','    set allow-routing enable',`    set subnet ${P('servidor2')} 255.255.255.255`,' next','end','config firewall addrgrp',' edit "RG"','    set member "RG_1" "RG_2" "RG_3"','    set allow-routing enable','  next','end',
 ...tunel(d,q,'',d.port),...(d.dos?tunel(d,q,'2',d.port2):[]),...cierra(d),...mgmt(d),...perfiles(),...cierra(d),...abre(d),...fRadius(d,P,2,1),...admin(d,P,R,1),...cierra(d),...fNtp(d,P)]};
// ---------- Campos: [clave, texto, ejemplo, tipo] ----------
const C={wan:['Red WAN','ej. 203.0.113.44/30','red'],lan:['Red LAN (opcional)','ej. 198.51.100.96/29','redo'],intf:['Loopback o interfaz de gestión','ej. 0 para loopback, o gi0/0','intf'],vrf:['VRF (opcional)','Vacío si no usa','nomo'],ruteo:['Ruteo','',{estatico:'Estático',dinamico:'Dinámico'}],gw:['Gateway PE','Se calcula de la red WAN','ipo'],cpe:['IP WAN del CPE','Se calcula de la red WAN','ipo'],
 fip:['IP de gestión del Fortinet','Loopback en datos, WAN en internet','ip'],port:['Interfaz WAN','ej. WAN_CLARO','port'],vdom:['Usa VDOM','','ck'],vadm:['VDOM de administración','root','nom','vdom'],votros:['Otros VDOM, separados por espacio (opcional)','ej. datos voz','noms','vdom'],
 dos:['VPN de respaldo por un segundo enlace','','ck'],port2:['Interfaz del segundo enlace','ej. wwan','port','dos'],plano:['Permitir HTTP y Telnet en la loopback','','ck']};
const CIS=['wan','lan','intf','vrf','ruteo','gw'];
const EQ=[['tacacs','Cisco IOS – TACACS+','Routers Cisco, incluido ASR.',CIS,tacacs,'!'],
 ['radius','Cisco IOS – RADIUS','Switches Cisco y routers con problemas en TACACS+. En switches, usa IOS 12.2.58 o superior.',CIS,radius,'!'],
 ['nxos','Cisco Nexus (NX-OS) – TACACS+','Switches Nexus. No incluye rutas ni hora.',['wan','lan','intf','vrf'],nxos,'!'],
 ['huawei','Huawei – RADIUS','AR161, AR161GL, AR1220E, AR2220E, AR2240 y AR3260.',[...CIS,'cpe'],huawei,'#'],
 ['cpe','Fortinet – RADIUS','Los servidores se alcanzan por la WAN o por ruteo dinámico.',['fip','port','wan','lan','ruteo','gw','vdom','vadm','votros'],cpe,'#'],
 ['vpn','Fortinet – RADIUS por VPN de gestión','Crea la loopback y el túnel IPsec hacia la red de gestión.',['fip','port','plano','dos','port2','vdom','vadm','votros'],vpn,'#']];
// Devuelve {l:líneas, e:errores, f:faltan, p:claves ausentes del perfil, a:avisos}
function generar(id,v,perfil){
 const q=EQ.find(x=>x[0]==id),d={votros:[]},e={},f=[],a=[],falta=new Set();
 for(const k of q[3]){const [t,,tp,si]=C[k];if(si&&!v[si])continue;const x=typeof v[k]=='string'?v[k].trim():v[k];
  if(tp=='ck'){d[k]=!!x;continue}if(typeof tp=='object'){d[k]=x||Object.keys(tp)[0];continue}
  if(!x){if(k=='vadm')d[k]='root';else if(!/^(redo|ipo|nomo|noms)$/.test(tp))f.push(k);continue}
  if(/^red/.test(tp)){const r=red(x);if(!r)e[k]='Escribe la red con su prefijo, ej. 203.0.113.44/30.';else if(k=='wan'&&r.c>31)e[k]='El prefijo de la WAN debe ser /31 o menor.';else{d[k]=r;if(r.movida)a.push(`${t.replace(' (opcional)','')}: ${x} no es la dirección de red. Se usa ${r.t}.`)}}
  else if(/^ip/.test(tp)){if(num(x)===null)e[k]='La IP no es válida.';else d[k]=x}
  else if(tp=='intf'){if(!/^(\d{1,4}|[A-Za-z][\w\-]*[ ]?[\d\/.:]+)$/.test(x))e[k]='Escribe el número de loopback o el nombre de la interfaz, ej. gi0/0.';else d[k]=x}
  else if(tp=='noms'){const l=x.split(/\s+/);if(l.some(n=>!/^[\w\-]{1,31}$/.test(n)))e[k]='Separa los nombres con espacios, sin otros símbolos.';else d[k]=l}
  else if(!(tp=='port'?/^[\w.\-\/ ]{1,35}$/:/^[\w.\-]{1,31}$/).test(x))e[k]='El nombre tiene símbolos no permitidos.';else d[k]=x}
 if(d.wan){const s=d.wan.c==31?0:1;for(const [k,n] of [['gw',s],['cpe',s+1]]){if(!q[3].includes(k)||(k=='gw'&&d.ruteo!='estatico'))continue;if(d[k]&&!en(d[k],d.wan))e[k]='No pertenece a la red WAN.';else if(!d[k])d[k]=str(d.wan.n+n)}if(d.gw&&d.gw==d.cpe)e.cpe='Es la misma IP del gateway.'}
 if(id=='cpe'&&d.gw&&d.gw==d.fip)e.gw='Es la misma IP del Fortinet. Escribe el gateway del PE.';
 if(id=='vpn'&&d.dos&&d.port&&d.port==d.port2)e.port2='Debe ser distinta de la interfaz WAN.';
 const P=k=>perfil[k]||(falta.add(k),`<FALTA ${k}>`),R=k=>red(P(k))||{ip:`<FALTA ${k}>`,m:'',w:'',t:`<FALTA ${k}>`};P.todo=perfil;P.op=k=>perfil[k];
 const l=f.length||Object.keys(e).length?[]:q[4](d,P,R).filter(x=>x===''||x);
 return{l,e,f,p:[...falta],a,d}}
window.SEGURIZAR={generar,leerPerfil,plantilla,EQ,PERFIL};

// ---------- Ventana ----------
const h=(t,p={},...c)=>{const e=document.createElement(t);for(const k in p)k in e&&k!='list'?e[k]=p[k]:e.setAttribute(k,p[k]);e.append(...c.filter(x=>x!==undefined));return e};
const LL='perfil-seguridad';let perfil={},V={},abierto=null;
const guardar=si=>{try{sessionStorage.setItem(LL,JSON.stringify(perfil));si?localStorage.setItem(LL,JSON.stringify(perfil)):localStorage.removeItem(LL)}catch(e){}};
try{perfil=leerPerfil(Object.entries(JSON.parse(sessionStorage.getItem(LL)||localStorage.getItem(LL)||'{}')).map(([k,v])=>k+' = '+v).join('\n')).p}catch(e){}
const css=`#sg{width:min(1180px,calc(100vw - 24px));max-width:none;max-height:calc(100dvh - 24px);padding:0;border:1px solid var(--ln);border-radius:12px;background:var(--card);color:var(--tx);overflow:auto}#sg::backdrop{background:#0009}
#sg *{box-sizing:border-box}#sg .sgh{position:sticky;top:0;z-index:2;display:flex;align-items:center;gap:12px;padding:12px 18px;background:var(--card);border-bottom:3px solid var(--ac)}#sg h2{margin:0 auto 0 0;font-size:1.15rem}
#sg button{width:auto;margin:0;padding:8px 12px;color:var(--tx);background:var(--field);border:1px solid var(--ln);border-radius:8px;font:inherit;font-weight:600;cursor:pointer}#sg button:hover:enabled{border-color:var(--ac)}#sg button:disabled{opacity:.45;cursor:not-allowed}#sg button.pri{background:var(--ac);border-color:var(--ac);color:var(--on)}#sg :is(button,summary,input[type=checkbox]):focus-visible{outline:2px solid var(--ac);outline-offset:2px}
#sg .sgc{display:grid;grid-template-columns:minmax(0,5fr) minmax(0,6fr);gap:18px;padding:16px 18px;align-items:start}#sg .sgg{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:12px}#sg .sgg .sgx{grid-column:1/-1}
#sg label{display:flex;flex-direction:column;gap:4px;font-size:.85rem;color:var(--mu);min-width:0}#sg :is(input,select):not([type=checkbox]){width:100%;min-width:0}#sg label.sgk{flex-direction:row;align-items:center;gap:10px;color:var(--tx);grid-column:1/-1}#sg [aria-invalid=true]{border-color:var(--ac);background:var(--er)}#sg .sge{color:var(--ac);font-size:.8rem}
#sg p{margin:8px 0;color:var(--mu)}#sg .sgf{display:flex;flex-wrap:wrap;align-items:center;gap:8px}#sg details{margin:0 0 14px;padding:10px 12px;border:1px solid var(--ln);border-radius:10px}#sg summary{cursor:pointer;font-weight:700}
#sg .sgm{margin:0 0 10px;padding:10px 14px;border-radius:8px;border-left:5px solid #d98e04;background:var(--field);color:var(--tx);white-space:pre-wrap}#sg .sgm.mal{border-color:var(--ac);background:var(--er)}#sg .sgm.ok{border-color:#1b7f43}#sg .sgm:empty{display:none}
#sg .sgo{display:flex;align-items:flex-start;max-height:56vh;margin-top:10px;overflow:auto;background:#080d14;border:1px solid #273445;border-radius:10px;font:13px/1.6 "Cascadia Code",Consolas,monospace}#sg .sgo pre{margin:0;padding:12px;overflow:visible;max-height:none;font:inherit;color:#d5e5f5;background:none}#sg .sgn{position:sticky;left:0;flex:none;padding:12px 10px;text-align:right;white-space:pre;color:#7f91a5;background:#080d14;border-right:1px solid #273445;user-select:none;-webkit-user-select:none}
@media(max-width:900px){#sg .sgc{grid-template-columns:minmax(0,1fr)}#sg .sgo{max-height:70vh}}@media(max-width:480px){#sg .sgg{grid-template-columns:1fr}}`;
const btn=(t,fn,c='')=>h('button',{type:'button',textContent:t,onclick:fn,className:c});
const eq=h('select'),desc=h('p'),campos=h('div',{className:'sgg'}),msg=h('p',{className:'sgm',role:'status'}),av=h('p',{className:'sgm'}),nro=h('div',{className:'sgn','aria-hidden':'true'}),pre=h('pre'),caja=h('div',{className:'sgo',tabIndex:0,role:'region','aria-label':'Configuración generada'},nro,pre),arch=h('input',{type:'file',accept:'.txt,text/plain',hidden:true}),est=h('p',{role:'status'}),rec=h('input',{type:'checkbox'}),sm=h('summary'),pdet=h('details');
EQ.forEach(q=>eq.add(new Option(q[1],q[0])));try{rec.checked=!!localStorage.getItem(LL)}catch(e){}
const bajar=(t,n)=>{const a=h('a',{href:URL.createObjectURL(new Blob([t],{type:'text/plain'})),download:n});a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)};
const copiar=btn('Copiar configuración',async()=>{let ok=true;try{await navigator.clipboard.writeText(pre.textContent)}catch(e){const s=getSelection(),r=document.createRange();r.selectNodeContents(pre);s.removeAllRanges();s.addRange(r);ok=document.execCommand('copy');s.removeAllRanges()}copiar.textContent=ok?'✓ Copiada':'No se pudo copiar';setTimeout(()=>copiar.textContent='Copiar configuración',2000)},'pri'),desc2=btn('Descargar .txt',()=>bajar(pre.textContent,`Segurizar_${eq.value}.txt`));
function verPerfil(t){const n=PERFIL.filter(p=>perfil[p[0]]).length,hay=Object.keys(perfil).length;sm.textContent=hay?`Perfil de seguridad: ${n} de ${PERFIL.length} valores`:'Perfil de seguridad: sin cargar';est.textContent=t||(hay?'Perfil cargado.':'Carga el archivo con las claves, usuarios e IP de gestión. La página no los trae porque es pública.');quitar.hidden=!hay}
const quitar=btn('Quitar perfil',()=>{perfil={};rec.checked=false;try{sessionStorage.removeItem(LL);localStorage.removeItem(LL)}catch(e){}verPerfil('Perfil eliminado de este navegador.');ver()});
arch.onchange=async()=>{const f=arch.files[0];arch.value='';if(!f)return;let t,b=await f.arrayBuffer();try{t=new TextDecoder('utf-8',{fatal:true}).decode(b)}catch(e){t=new TextDecoder('windows-1252').decode(b)}
 const r=leerPerfil(t);if(!Object.keys(r.p).length){pdet.open=true;return verPerfil('El archivo no tiene valores de perfil. Usa "Descargar plantilla" para ver el formato.')}
 perfil=r.p;guardar(rec.checked);pdet.open=!!r.mal.length;verPerfil(r.mal.length?'Valores no válidos, no se cargaron: '+r.mal.slice(0,8).join(', ')+'.':'');ver()};
rec.onchange=()=>guardar(rec.checked);
function armar(){campos.replaceChildren();const q=EQ.find(x=>x[0]==eq.value);desc.textContent=q[2];
 for(const k of q[3]){const [t,ej,tp,si]=C[k];let i;if(tp=='ck'){i=h('input',{type:'checkbox',checked:!!V[k]})}else if(typeof tp=='object'){i=h('select');for(const o in tp)i.add(new Option(tp[o],o));i.value=V[k]||Object.keys(tp)[0]}else i=h('input',{type:'text',placeholder:ej,value:V[k]||'',spellcheck:false,autocomplete:'off',maxLength:120});
  i.id='sg-'+k;const er=h('span',{className:'sge',id:'sge-'+k});i.setAttribute('aria-describedby',er.id);i.oninput=i.onchange=()=>{V[k]=tp=='ck'?i.checked:i.value;ver()};
  const l=tp=='ck'?h('label',{className:'sgk'},i,t):h('label',{},t,i,er);if(si)l.dataset.si=si;campos.append(l)}
 ver()}
function ver(){const q=EQ.find(x=>x[0]==eq.value),r=generar(q[0],V,perfil),ne=Object.keys(r.e).length;
 campos.querySelectorAll('[data-si]').forEach(l=>l.hidden=!V[l.dataset.si]);
 for(const k of q[3]){const i=campos.querySelector('#sg-'+k),s=campos.querySelector('#sge-'+k);if(i){i.setAttribute('aria-invalid',!!r.e[k]);if(s)s.textContent=r.e[k]||'';if((k=='gw'||k=='cpe'))i.placeholder=r.d[k]&&!V[k]?r.d[k]+' (calculada)':C[k][1]}}
 const gw=campos.querySelector('#sg-gw');if(gw)gw.closest('label').hidden=r.d.ruteo=='dinamico';
 const ok=!ne&&!r.f.length&&!r.p.length;pre.textContent=r.l.length?r.l.join('\n')+'\n':'';nro.textContent=r.l.map((_,i)=>i+1).join('\n');caja.hidden=!r.l.length;copiar.disabled=desc2.disabled=!ok;
 msg.className='sgm'+(ne?' mal':ok?' ok':'');msg.textContent=ne?`Corrige ${ne==1?'el dato marcado':`los ${ne} datos marcados`} en rojo.`:r.f.length?'Falta completar: '+r.f.map(k=>C[k][0]).join(', ')+'.':r.p.length?`Faltan ${r.p.length} valores del perfil de seguridad: ${r.p.join(', ')}.`:`Configuración lista: ${r.l.length} líneas.`;
 av.textContent=[...r.a,...(ok?['Contiene claves: compártela solo por canales internos.','Deja abierta tu sesión actual, prueba el acceso desde otra y recién entonces guarda la configuración: un error en la lista de acceso puede dejarte fuera del equipo.']:[])].join('\n')}
eq.onchange=armar;
const dlg=h('dialog',{id:'sg','aria-labelledby':'sgt'});
pdet.append(sm,est,h('div',{className:'sgf'},btn('Cargar perfil',()=>arch.click()),btn('Descargar plantilla',()=>bajar(plantilla(),'perfil-seguridad-plantilla.txt')),quitar,arch),h('label',{className:'sgk',style:'margin-top:10px'},rec,'Recordar en este navegador (no lo uses en un equipo compartido)'));pdet.open=!Object.keys(perfil).length;
dlg.append(h('style',{textContent:css}),h('div',{className:'sgh'},h('h2',{id:'sgt',textContent:'Segurizar equipos'}),btn('Cerrar',()=>dlg.close())),
 h('div',{className:'sgc'},h('div',{},pdet,h('label',{},'Equipo y método',eq),desc,campos,h('div',{className:'sgf',style:'margin-top:14px'},btn('Borrar datos',()=>{V={};armar()}))),h('div',{},msg,av,h('div',{className:'sgf'},copiar,desc2),caja)));
dlg.addEventListener('close',()=>abierto&&abierto.focus());
document.body.append(dlg);
const abrir=h('button',{type:'button',id:'segb',textContent:'Segurizar equipos ▾','aria-haspopup':'dialog',onclick:()=>{abierto=abrir;dlg.showModal();eq.focus()}});
document.getElementById('theme').before(abrir);verPerfil();armar();
})();
