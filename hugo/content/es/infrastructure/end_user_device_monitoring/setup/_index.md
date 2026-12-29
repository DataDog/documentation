---
description: Configure End User Device Monitoring para recopilar datos de rendimiento
  y conectividad de las computadoras de escritorio y portátiles de los empleados.
further_reading:
- link: /infrastructure/end_user_device_monitoring/
  tag: Documentación
  text: End User Device Monitoring
title: Configure End User Device Monitoring
---
Configure el Datadog Agent en las computadoras de escritorio y portátiles de los empleados para recopilar [End User Device Monitoring data][11].

## Plataformas compatibles {#supported-platforms}

- Windows 10 y versiones posteriores
- macOS 13 y versiones posteriores

## Permisos {#permissions}

Los siguientes permisos controlan el acceso a End User Device Monitoring:

| Nombre | Descripción | Rol predeterminado |
| --- | --- | --- |
| End User Devices Read (`end_user_devices_read`) | Ver End User Device Monitoring, incluidos Command Center, el resumen y el explorador de dispositivos. | Datadog Standard Role |
| End User Devices Config Read (`end_user_devices_config_read`) | Ver la configuración de la organización de End User Device Monitoring. | Datadog Admin Role |
| End User Devices Config Write (`end_user_devices_config_write`) | Cambiar la configuración de la organización de End User Device Monitoring. | Datadog Admin Role |

El Datadog Standard Role incluye End User Devices Read. El Datadog Admin Role incluye los tres permisos. Si su organización utiliza [roles personalizados][23], un administrador con el permiso User Access Manage debe agregar estos permisos a los roles que deban utilizar End User Device Monitoring. Para obtener más detalles, consulte [Permisos de roles de Datadog][24].

End User Device Monitoring también utiliza permisos de otros productos de Datadog para que el producto completo funcione.

Command Center requiere **Work Items Read** (`cases_read`) y **Work Items Write** (`cases_write`).

La asignación de identidad requiere **Reference Tables Read** (`reference_tables_read`) o **Reference Tables Write** (`reference_tables_write`), dependiendo de la acción. También se aplican las restricciones de acceso a la tabla de referencia configurada.

Los siguientes permisos se aplican a la función correspondiente, no al acceso básico a End User Device Monitoring:

- Los datos de Network Path requieren **Network Path Data Read** (`network_path_config_read`).
- La información de dispositivos de red y puntos de acceso requiere **NDM Read** (`ndm_devices_read`).
- Los datos de conexión de red requieren **Network Connections Read** (`network_connections_read`) cuando la aplicación de permisos de conexión de red está habilitada para la organización.

## Configure el Datadog Agent {#set-up-the-datadog-agent}

Siga las instrucciones de configuración para su plataforma:
- [macOS][14]
- [Windows][15]

## Próximos pasos {#next-steps}

Para recopilar datos adicionales de los dispositivos monitoreados, habilite una o más de las siguientes funciones o integraciones:

- [Live Processes][5]
- [Logs][6]
- [Network Path][7] en [macOS][21] o [Windows][22]
- [Integración de WiFi/WLAN][8]
- [Windows Crash Detection integration][9]
- [Windows Event Log][13]

## Primeros pasos {#getting-started}
Una vez que los dispositivos comiencen a aparecer, empiece a explorar los dispositivos de usuario final mediante:
1. **Asignar dispositivos a usuarios finales con una Reference Table.** En la página Configuración, haga clic en Editar para cargar una asignación entre los identificadores de dispositivo, como el nombre de host, y los atributos de usuario, como el nombre, el correo electrónico y el equipo.
2. **Pregunte a Bits sobre la salud y las tendencias de los dispositivos.** Abra [Bits Chat][16] y haga preguntas sobre el parque de dispositivos en lenguaje natural. Por ejemplo, pregunte qué dispositivos están usando la mayor cantidad de CPU, qué laptops tienen poca capacidad de batería o qué usuarios perdieron la conectividad.
3. **Consultar datos de dispositivos con el Datadog MCP Server.** Conecte un cliente de IA, como Cursor o Claude, al [Datadog MCP Server][17] para recuperar métricas de dispositivos, registros y telemetría relacionada a través de ese cliente. Consulte [Set up the Datadog MCP Server][18] para comenzar.
4. **Revisar el estado de la batería.** Cree un panel con [métricas de batería][20] como la capacidad máxima, el recuento de ciclos y el estado de carga para identificar las laptops que deben reemplazarse.
5. **Rastrear la latencia hacia los destinos.** Configure [Network Path][7] en dispositivos [macOS][21] o [Windows][22] monitoreados para medir la latencia desde un dispositivo hasta un destino, como una aplicación SaaS, y encontrar el salto donde se introduce el retraso. Las pruebas dinámicas básicas seleccionan hasta 20 destinos por hora del tráfico observado (se requiere Agent v7.85 o posterior). Lea [Trazar Network Path desde dispositivos de usuario hasta aplicaciones SaaS][19] para ver ejemplos.


## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[5]: /es/infrastructure/process/
[6]: /es/logs/
[7]: /es/network_monitoring/network_path/setup/
[8]: /es/integrations/wlan/
[9]: /es/integrations/wincrashdetect/
[11]: /es/infrastructure/end_user_device_monitoring/
[13]: /es/integrations/event-viewer/?tab=logs
[14]: /es/infrastructure/end_user_device_monitoring/setup/macos/
[15]: /es/infrastructure/end_user_device_monitoring/setup/windows/
[16]: /es/bits_ai/bits_chat/
[17]: /es/mcp_server/
[18]: /es/mcp_server/setup/
[19]: /es/infrastructure/end_user_device_monitoring/#trace-network-paths-from-user-devices-to-saas-applications
[20]: /es/integrations/battery/#data-collected
[23]: /es/account_management/rbac/permissions/#custom-roles
[24]: /es/account_management/rbac/permissions/#end-user-device-monitoring
[21]: /es/infrastructure/end_user_device_monitoring/setup/macos/#set-up-network-path
[22]: /es/infrastructure/end_user_device_monitoring/setup/windows/#set-up-network-path