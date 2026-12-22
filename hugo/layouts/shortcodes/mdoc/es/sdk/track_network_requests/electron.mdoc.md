## Solicitudes del proceso principal {% #main-process-requests %}

El SDK de Electron usa y configura `dd-trace-js`, por lo que no requiere configuración adicional. Las solicitudes de red realizadas por el proceso principal se recopilan como recursos RUM y generan trazas. Los recursos del proceso principal no están adjuntos a una vista.

Para controlar cuántas trazas del proceso principal se conservan, consulte [Seguimiento de trazas del frontend al backend][1].

## Solicitudes del proceso de renderizado {% #renderer-process-requests %}

El SDK del navegador recopila las solicitudes de red realizadas por los procesos de renderizado. Consulte [Seguimiento de solicitudes de red para el SDK del navegador][2].

[1]: /es/real_user_monitoring/enrich_rum_data/track_frontend_to_backend_traces/?platform=electron
[2]: /es/real_user_monitoring/setup/enable_rum/track_network_requests/?platform=browser
