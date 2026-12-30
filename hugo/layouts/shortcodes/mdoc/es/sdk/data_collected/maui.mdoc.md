<!--
This partial contains data collected information for the .NET MAUI SDK.
It can be included directly in language-specific pages or wrapped in conditionals.
-->

## Descripción general {% #overview %}

El SDK de Datadog .NET MAUI para RUM genera eventos con telemetría y atributos asociados. La telemetría consiste en valores cuantificables que se pueden utilizar para mediciones relacionadas con el evento. Los atributos son valores no cuantificables que se utilizan para segmentar los valores de telemetría (agrupar por) en el RUM Explorer.

La mayor parte de los datos de monitoreo de .NET MAUI se recopilan mediante los SDK nativos de Datadog para RUM en iOS y Android y se conservan durante los mismos períodos de tiempo.

* Para obtener telemetría y atributos específicos de eventos de iOS, consulte [Datos recopilados de RUM para iOS][1].
* Para obtener telemetría y atributos específicos de eventos de Android, consulte [Datos recopilados de RUM para Android][2].

## Qué recopila la capa de .NET MAUI {% #whats-collected-by-the-net-maui-layer %}

Estos eventos se originan en el SDK de .NET MAUI antes de ser reenviados al SDK nativo de iOS o Android. Utilizan los mismos esquemas de eventos que iOS y Android mencionados anteriormente, con las siguientes notas específicas de MAUI:

| Evento | Desencadenador | Notas |
|---|---|---|
| **Vista** | Navegación entre páginas de MAUI (`Application.PageAppearing`), incluidos los cambios de ruta de Shell, `Navigation.PushAsync` y los modales. | `view.name` es la ruta de Shell resuelta (por ejemplo, `MainPage/DetailPage`) o, para la navegación sin Shell, el nombre de la clase de la página. Consulte [prioridad de nomenclatura de vistas][3]. |
| **Acción** | Toques en `Button`, `ImageButton`, `Switch`, `CheckBox`, `Picker` y `TapGestureRecognizer`/`SwipeGestureRecognizer` | `action.target.name`. El nombre del objetivo se determina a partir de `AutomationId` → `StyleId` (`x:Name`) → nombre del tipo de control. Consulte [prioridad de nomenclatura de objetivos de acción][4]. |
| **Recurso** | Cada solicitud de `HttpClient`, rastreada mediante `DiagnosticListener` (incluidas las solicitudes de bibliotecas de terceros). | Se captura en la capa de .NET en lugar de la capa de la plataforma, por lo que las solicitudes del código administrado son visibles incluso cuando no pasan por la pila HTTP nativa. |
| **Error** | Excepciones de C# no controladas (`AppDomain.UnhandledException`), excepciones de tareas no observadas (`TaskScheduler.UnobservedTaskException`) y, opcionalmente, fallos nativos de iOS/Android cuando `NativeCrashReportEnabled = true` | . Los errores de C# incluyen la traza de pila administrada; los fallos nativos incluyen la traza de pila de la plataforma. Consulte [Informes de fallos y Error Tracking][5]. |

## Deshabilitar la recopilación automática de datos {% #disabling-automatic-data-collection %}

En Datadog, navegue a [**Digital Experience** > **Performance Monitoring** > **Application List**][6] para acceder a la configuración de su aplicación. Para dejar de recopilar direcciones IP de clientes o datos de geolocalización, desmarque la configuración correspondiente.

Para personalizar o deshabilitar rastreadores individuales de MAUI en el código, consulte [Rastrear la navegación][7], [Rastrear las interacciones del usuario][8] y [Rastrear las solicitudes de red][9].

[1]: /es/real_user_monitoring/setup/data_collected/?platform=ios#event-specific-attributes-ios
[2]: /es/real_user_monitoring/setup/data_collected/?platform=android#event-specific-attributes-android
[3]: /es/real_user_monitoring/setup/enable_rum/track_navigation/?platform=maui#view-naming-priority
[4]: /es/real_user_monitoring/setup/enable_rum/track_user_interactions/?platform=maui#action-target-naming-priority
[5]: /es/real_user_monitoring/application_monitoring/maui/error_tracking/
[6]: https://app.datadoghq.com/rum/list
[7]: /es/real_user_monitoring/setup/enable_rum/track_navigation/?platform=maui
[8]: /es/real_user_monitoring/setup/enable_rum/track_user_interactions/?platform=maui
[9]: /es/real_user_monitoring/setup/enable_rum/track_network_requests/?platform=maui
