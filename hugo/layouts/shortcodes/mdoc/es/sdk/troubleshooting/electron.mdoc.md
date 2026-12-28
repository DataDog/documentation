<!--
This partial contains troubleshooting content for the Electron SDK.
It can be included in the Electron SDK troubleshooting page or in the unified client_sdks view.
-->

## Descripción general {% #overview %}

Si experimenta un comportamiento inesperado con Datadog Electron SDK, utilice esta guía para resolver los problemas. Si continúa teniendo problemas, comuníquese con el [soporte de Datadog][1] para obtener más ayuda.

## Problemas de tiempo de ejecución {% #runtime-issues %}

### Las ventanas del navegador abiertas antes de que `init` se complete no se rastrean {% #browser-windows-opened-before-init-completes-are-not-tracked %}

Las ventanas abiertas antes de que `init` se complete no se rastrean hasta que las recarga. No envían nada, ni siquiera las interacciones que mantienen la sesión activa. Si los usuarios finales interactúan solo con dichas ventanas, la sesión caduca después de 15 minutos de inactividad y no se inicia ninguna sesión nueva.

Para solucionar esto, espere a que `init` se complete antes de crear cualquier ventana del navegador, como se describe en [Inicializar el SDK en el proceso principal][2]. Si una ventana debe abrirse antes, recárguela después de que `init` se complete. Para esperar el consentimiento del usuario final, llame a `init` al inicio con `trackingConsent: 'pending'` en lugar de posponerlo. Consulte [Consentimiento de seguimiento][8].

### La llamada `init` devuelve `false` {% #the-init-call-returns-false %}

`init` devuelve `false` si la configuración no es válida.

Para solucionar esto, verifique la configuración enviada a `init`. Llame a `init` una vez por ejecución. Para cambiar el consentimiento de seguimiento más tarde, llame a `setTrackingConsent` en lugar de llamar a `init` nuevamente. Consulte [Consentimiento de seguimiento][8].

### Faltan eventos del renderizador {% #renderer-events-are-missing %}

El proceso principal acepta eventos solo de los renderizadores cuyo servidor aparece en `allowedRendererHosts`. Los renderizadores cuyo servidor no aparece en la lista no informan a través del proceso principal. Su Browser SDK se ejecuta por su cuenta, por lo que sus eventos no forman parte de las sesiones de la aplicación.

Para solucionar esto, agregue el servidor de sus páginas de renderizado a `allowedRendererHosts`. Para protocolos personalizados, utilice el componente de nombre de servidor de la URL. Por ejemplo, utilice `myapp` para `app://myapp/index.html`. Consulte [Servidores de renderizador permitidos][3] para ver los patrones admitidos.

Verifique también que el [Browser SDK esté configurado][4] en las páginas cargadas por el renderizador.

### No se recopilan perfiles {% #no-profiles-are-collected %}

La generación de perfiles del renderizador depende de la API JS Self-Profiling, que requiere que la página se sirva con el encabezado de respuesta HTTP `Document-Policy: js-profiling`. Las páginas cargadas desde `file://` no se sirven con este encabezado de forma predeterminada, por lo que la generación de perfiles no está disponible para ellas.

Para solucionar esto, sirva el renderizador a través de un protocolo donde usted controle los encabezados de respuesta: un protocolo personalizado que usted maneje con `protocol.handle` o un servidor HTTP local. Si utiliza un protocolo personalizado, regístrelo como privilegiado con los privilegios `standard` y `secure` antes de que la aplicación esté lista. Consulte [Recopilar perfiles de frontend][5] para ver la configuración completa.

### Una métrica vital de duración personalizada nunca se detiene {% #a-custom-duration-vital-never-stops %}

El SDK registra una métrica vital de duración solo cuando `startDurationVital` y `stopDurationVital` se ejecutan en el mismo proceso. Una métrica vital iniciada en el proceso principal no puede detenerse en un proceso de renderizado y viceversa.

Para solucionar esto, inicie y detenga la métrica vital en el mismo proceso. En los procesos de renderizado, utilice las API `@datadog/browser-rum` equivalentes directamente. Consulte [Métricas vitales de duración personalizadas][6].

### Algunos eventos no son descartados por `beforeSendRum` {% #some-events-are-not-dropped-by-beforesendrum %}

Solo devolver `false` desde `beforeSendRum` descarta un evento. Cualquier otro valor de retorno mantiene el evento. Los eventos de vista, contexto de ejecución y fallos nativos no pueden descartarse.

Para solucionar esto, devuelva `false` para los eventos que pueden descartarse y, en su lugar, modifique los campos editables de los otros eventos. Consulte [Modificar o descartar eventos de RUM][7].

[1]: /es/help
[2]: /es/real_user_monitoring/setup/install/?platform=electron#initialize-the-sdk-in-the-main-process
[3]: /es/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=electron#allowed-renderer-hosts
[4]: /es/real_user_monitoring/setup/install/?platform=browser
[5]: /es/real_user_monitoring/enrich_rum_data/collect_frontend_profiles/?platform=electron
[6]: /es/real_user_monitoring/setup/enable_rum/track_ui_latency/?platform=electron#custom-duration-vitals
[7]: /es/real_user_monitoring/enrich_rum_data/modify_or_drop_rum_events/?platform=electron
[8]: /es/real_user_monitoring/setup/enable_rum/manage_data_collection/?platform=electron#tracking-consent
