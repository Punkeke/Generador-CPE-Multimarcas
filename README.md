# Generador-CPE-Multimarcas
Sirve para generar configuraciones BÁSICAS y SEMI-AVANZADAS, editar CFG previamente existentes, entre otras opciones. 

## Uso
- **Equipo nuevo:** completa el formulario, revisa el resumen y las advertencias, y copia o descarga la configuración. La pestaña Verificación entrega los comandos para comprobar la instalación.
- **Equipo en producción:** pega la configuración actual (`show`, `show running-config` o `display current-configuration`), edita los valores y copia los cambios y la reversa.
- **FortiLink (opcional, Fortinet):** prepara el FortiGate para ver los switches en Managed FortiSwitches.
- **Plantillas:** se guardan solo en el navegador y sin claves.
- **Tipos de configuración (`configuraciones.html`):** elige en el menú una configuración (internet, NAT, respaldo, VPN, SD-WAN, VXLAN, FortiLink, FortiSwitch, DHCP por MAC, certificación) y completa solo los datos que pide. Al cambiar de tipo se borra lo anterior. Los tipos están en `configuraciones.js`; no agregues ahí claves ni datos de clientes.
- **Topología (`topologia.html`):** copia los comandos sugeridos, pega la salida de un FortiGate y obtén un diagrama editable que se descarga en PNG o SVG. Todo se procesa en el navegador.

Prueba los comandos en un equipo de laboratorio antes de usarlos en un cliente.
