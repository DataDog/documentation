El SDK del navegador rastrea las vistas en los procesos de renderizado. Consulte [Seguimiento de la navegación para el SDK del navegador][1].

Los eventos del proceso principal no están vinculados a una vista. Para identificar el proceso que generó un evento, utilice los atributos `execution_context`. Por ejemplo, `@execution_context.type:main-process` muestra solo los eventos generados por el proceso principal. Consulte [Datos recopilados][2].

[1]: /es/real_user_monitoring/setup/enable_rum/track_navigation/?platform=browser
[2]: /es/real_user_monitoring/setup/data_collected/?platform=electron#execution-context
