# Generador-CPE-Multimarcas
Sirve para generar configuraciones BÁSICAS y SEMI-AVANZADAS, editar CFG previamente existentes, entre otras opciones. 

## Uso
- **Equipo nuevo:** completa el formulario, revisa el resumen y las advertencias, y copia o descarga la configuración. La pestaña Verificación entrega los comandos para comprobar la instalación.
- **Equipo en producción:** pega la configuración actual (`show`, `show running-config` o `display current-configuration`), edita los valores y copia los cambios y la reversa.
- **FortiLink (opcional, Fortinet):** prepara el FortiGate para ver los switches en Managed FortiSwitches.
- **Plantillas:** se guardan solo en el navegador y sin claves.
- **Tipos de configuración (`configuraciones.html`):** elige en el menú una configuración (internet, NAT, respaldo, VPN, SD-WAN, VXLAN, FortiLink, FortiSwitch, DHCP por MAC, certificación) y completa solo los datos que pide. Al cambiar de tipo se borra lo anterior. Los tipos están en `configuraciones.js`; no agregues ahí claves ni datos de clientes.
- **Segurizar equipos (`segurizar.js`):** botón en el encabezado de las tres páginas. Abre una ventana aparte que genera el acceso por TACACS+ o RADIUS, los usuarios locales, la lista de acceso y la hora para Cisco IOS, Nexus, Huawei y Fortinet (directo o por VPN de gestión). Las claves, usuarios e IP de gestión se cargan desde un perfil de texto: usa "Descargar plantilla" para ver el formato. No subas ese perfil a este repositorio, porque es público.
- **Topología (`topologia.html`):** copia los comandos sugeridos, pega la salida de un FortiGate y obtén un diagrama editable que se descarga en PNG o SVG. Todo se procesa en el navegador.
  - Todas las IP del ARP aparecen en el dibujo: las primeras de cada red con icono y el resto en una lista con IP, MAC y nombre.
  - Debajo del dibujo salen un resumen, los puntos para revisar y una tabla por cada comando pegado. También lee ping, traceroute y rendimiento; el resto de los comandos se muestra tal como viene.
  - **Red del operador (opcional):** con un CSV de columnas `nombre;ip;modelo;sitio;tipo` (tipo: `pe`, `nucleo`, `agregacion`, `router` o `acceso`) la topología reconoce los PE y switches por su nombre LLDP, por el alias de la interfaz o por la IP del gateway. Solo `nombre` es obligatoria. El archivo se guarda en el navegador de cada persona: no lo subas a este repositorio, porque es público.

Prueba los comandos en un equipo de laboratorio antes de usarlos en un cliente.
