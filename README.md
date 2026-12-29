# Generador-CPE-Multimarcas
Sirve para generar configuraciones BÁSICAS y SEMI-AVANZADAS, editar CFG previamente existentes, entre otras opciones. 

## Uso
- **Equipo nuevo:** completa el formulario, revisa el resumen y las advertencias, y copia o descarga la configuración. La pestaña Verificación entrega los comandos para comprobar la instalación.
- **Equipo en producción:** pega la configuración actual (`show`, `show running-config` o `display current-configuration`), edita los valores y copia los cambios y la reversa.
- **FortiLink (opcional, Fortinet):** prepara el FortiGate para ver los switches en Managed FortiSwitches.
- **Administración del equipo (opcional):** cada dato es opcional y, si no se completa, no agrega comandos. Incluye zona horaria, IP que pueden administrar, SNMP y FortiManager. La comunidad SNMP no se guarda. Los comandos van al final, porque limitar el acceso puede cortar la sesión de quien los pega.
- **Plantillas:** se guardan solo en el navegador y sin claves.
- **Tipos de configuración (`configuraciones.html`):** elige en el menú una configuración (internet, NAT, respaldo, VPN, SD-WAN, VXLAN, FortiLink, FortiSwitch, DHCP por MAC, certificación) y completa solo los datos que pide. Al cambiar de tipo se borra lo anterior. Los tipos están en `configuraciones.js`; no agregues ahí claves ni datos de clientes.
- **Topología (`topologia.html`):** elige la marca (FortiGate, Cisco o Huawei), copia los comandos sugeridos, pega la salida de un equipo y obtén un diagrama editable que se descarga en PNG o SVG. Todo se procesa en el navegador.
  - Todas las IP del ARP aparecen en el dibujo: las primeras de cada red con icono y el resto en una lista con IP, MAC y nombre.
  - Al dibujar, los pasos se ocultan para dejar más espacio: vuelve a ellos con "Ver pasos". Hay pantalla completa y una vista "Solo nombre e IP", que también se aplica a la imagen y al informe.
  - **Dibujo a mano:** la barra de la izquierda pone equipos, textos, lápiz, líneas, flechas, rectángulos y elipses, con color, grosor y relleno. También hay borrador, selección de varios elementos, duplicar, deshacer y rehacer. Funciona sobre una topología ya dibujada o desde una hoja en blanco. Las figuras se guardan en el proyecto y salen en la imagen y el informe. El código está en `topologia-dibujo.js`.
  - **Cuadros de texto:** cambia el color de letra, fondo y borde, la fuente, el tamaño, la alineación, las esquinas, la transparencia, el margen y la sombra, o parte de un estilo listo. Los cuadros de las redes también cambian de color, borde y esquinas.
  - Debajo del dibujo salen un resumen, los puntos para revisar y una tabla por cada comando pegado. También lee ping, traceroute y rendimiento; el resto de los comandos se muestra tal como viene.
  - **Informe en PDF:** junta el dibujo, el resumen, las observaciones y las tablas que elijas. Se guarda desde el cuadro de impresión con "Guardar como PDF". El proyecto guardado incluye el detalle y los datos del informe.
  - **Cisco y Huawei:** lee IOS, IOS XE, NX-OS y VRP, también con comandos abreviados. La marca se reconoce sola al dibujar. Estos equipos no indican qué interfaz es WAN: se deduce de la ruta por defecto o de la palabra WAN, Internet, ISP o MPLS en la descripción. La lectura está en `topologia-marcas.js`.
  - **Desde el generador:** "Ver en topología" dibuja lo planificado (WAN, LAN, VLAN, rutas, BGP y FortiLink) en otra pestaña, antes de instalar. No envía usuarios ni claves.
  - **Sin límite de equipos:** todos se dibujan con icono, ordenados por piso si el nombre lo indica (ej. `ap05-piso1`). También se pueden agrupar en listas por tipo. El fabricante de la tarjeta de red se reconoce por la MAC, con `fabricantes.js`, sin consultar a internet. No siempre es la marca del equipo.
  - **Varios equipos en un texto:** si la salida trae más de un equipo o VDOM, se separan y se elige cuál dibujar. También acepta registros con fecha y hora en cada línea.
  - **Modelo de los vecinos:** se lee de LLDP, CDP, DHCP, la detección de dispositivos del FortiGate o el número de serie de FortiSwitch y FortiAP. El paso 4 agrega los modelos que conoce un switch o router de la red. También se puede escribir a mano, y el navegador lo recuerda por la MAC.
  - **PE (Provider Edge):** el gateway de un enlace WAN punto a punto, o con BGP u OSPF, se clasifica como PE. Si la salida no dice cuál es, se elige con clic derecho y el navegador lo recuerda por su MAC.
  - **Comparar antes y después:** con las salidas de un equipo previa y posterior a un trabajo, muestra qué se perdió, qué cambió y qué se recuperó. Solo compara los comandos que están en las dos. El proyecto guardado conserva la salida de "Antes", con las claves más comunes ocultas. La lógica está en `topologia-comparar.js`.
  - **Red del operador (opcional):** con un CSV de columnas `nombre;ip;modelo;sitio;tipo` (tipo: `pe`, `nucleo`, `agregacion`, `router` o `acceso`) la topología reconoce los PE y switches por su nombre LLDP, por el alias de la interfaz o por la IP del gateway. Solo `nombre` es obligatoria. El archivo se guarda en el navegador de cada persona: no lo subas a este repositorio, porque es público.
- **Estilo:** los colores, el encabezado y el menú de las tres páginas están en `estilo.css`. El rojo se reserva para la acción principal y los errores.

Prueba los comandos en un equipo de laboratorio antes de usarlos en un cliente.
