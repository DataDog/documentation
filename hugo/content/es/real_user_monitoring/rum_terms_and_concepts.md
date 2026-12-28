---
description: Aprenda la terminología esencial de RUM, incluyendo sesiones, vistas,
  acciones, recursos, errores y otros conceptos clave para monitorear aplicaciones
  frontend.
further_reading:
- link: /real_user_monitoring/setup/
  tag: Documentación
  text: Configure RUM para su aplicación
- link: /real_user_monitoring/investigate_problems/explore_retained_data/
  tag: Documentación
  text: Explore sus datos de RUM
- link: /real_user_monitoring/retain_and_recover_valuable_sessions/
  tag: Documentación
  text: Controle qué sesiones retiene Datadog
- link: /real_user_monitoring/enrich_rum_data/
  tag: Documentación
  text: Enriquezca los datos de RUM con contexto adicional
- link: /glossary/
  tag: Documentación
  text: Glosario de Datadog
title: Términos y conceptos de RUM
---
## Descripción general {#overview}

Real User Monitoring (RUM) proporciona visibilidad sobre la actividad y la experiencia en tiempo real de los usuarios de sus aplicaciones web y móviles. Esta página describe los términos y conceptos esenciales utilizados en todo el producto RUM.

Para obtener definiciones y descripciones adicionales de los términos generales de Datadog, consulte el [Glosario principal][1].

| Concepto                                | Descripción                                                                                                                        |
|-----------------------------------------|--------------------------------------------------------------------------------------------------------------------------------------|
| [Aplicación RUM](#rum-application)     | La aplicación o el entorno bajo el cual se agrupa un conjunto de datos de RUM, identificado por un ID de aplicación y un token de cliente.                |
| [Sesión](#session)                     | La actividad de un solo usuario en su aplicación, compuesta por las vistas, acciones, recursos, errores y otros eventos que genera.     |
| [Vista](#view)                           | Una página web, pantalla móvil o vista híbrida que un usuario visita durante una sesión.                                                            |
| [Acción](#action)                       | Una interacción discreta del usuario, como un clic, toque o acción personalizada definida en su código.                                            |
| [Recurso](#resource)                   | Una solicitud de red realizada por su aplicación, como una solicitud XHR, una llamada fetch o la carga de un recurso estático.                                                    |
| [Error](#error)                         | Un error de frontend, excepción no controlada o bloqueo capturado durante una sesión.                                                           |
| [Tarea larga](#long-task)                 | Una tarea que bloquea el hilo principal durante más tiempo que un umbral, afectando la capacidad de respuesta de su aplicación.                     |
| [Vitals](#vitals)                       | Puntajes de rendimiento, como Core Web Vitals o Mobile Vitals, reportados como atributos en eventos de vista. También el nombre de un evento de temporizador personalizado heredado. |
| [Operación](#operation)                 | Un paso técnico crítico en su aplicación, como un inicio de sesión o un pago al finalizar la compra, rastreado desde el inicio hasta que se completa correctamente o falla.     |
| [Señales de frustración](#frustration-signals) | Un comportamiento del usuario, como un clic de furia o un clic de error, que indica una mala experiencia.                                           |
| [Session Replay](#session-replay)       | Una grabación visual y reproducible de la sesión de un usuario en su aplicación web o móvil.                                                |
| [Muestreo](#sampling)                   | Tasas de muestra del lado del cliente que controlan el volumen de datos que el SDK envía a Datadog.                                                   |
| [Filtros de retención y cuotas](#retention-filters-and-quotas) | Controles del lado del servidor que determinan qué sesiones ingeridas retiene Datadog y cuántas se retienen por día.  |
| [Contexto](#context)                     | Atributos personalizados o globales adjuntos a los eventos RUM para agregar información comercial o específica del usuario.                                     |
| [Limitaciones técnicas](#technical-limitations) | Límites que se aplican a las sesiones, eventos y archivos cargados de RUM.                                                              |

## Aplicación RUM {#rum-application}

Una aplicación RUM representa una única aplicación web o móvil, o un entorno de la misma, en Datadog. Cada aplicación RUM tiene su propio ID de aplicación y token de cliente, que usted utiliza para [configurar el SDK][2] para enviar datos a Datadog. Todas las sesiones, vistas, acciones, recursos y errores se agrupan bajo la aplicación RUM que los recopiló.

## Sesión {#session}

Una sesión agrupa la actividad de un solo usuario en su aplicación web o móvil. Una sesión incluye todos los eventos de navegación relacionados (vistas), acciones de usuario, solicitudes de red (recursos), bloqueos y errores, y otros eventos y señales que colectivamente producen una representación fiel de la experiencia del usuario.

Una sesión puede durar hasta 4 horas y expira después de 15 minutos de inactividad. Si el usuario interactúa con la aplicación después de cualquiera de los dos límites, se inicia una nueva sesión automáticamente. Para conocer otros límites que se aplican a las sesiones, consulte la sección [Limitaciones técnicas](#technical-limitations).

## Vista {#view}

Una vista representa una página web, una pantalla móvil o una vista web híbrida que visita un usuario. Las vistas rastrean métricas como el tiempo de carga, Core Web Vitals o Mobile Vitals, y las acciones, recursos y errores que ocurren mientras la vista está activa. Para obtener más información, consulte la sección [Vitals](#vitals).

Para obtener más información, consulte [Seguimiento de la navegación][4].

## Acción {#action}

Una acción es una interacción discreta del usuario con su aplicación, como un clic, un toque o una acción personalizada instrumentada en su código. Datadog rastrea automáticamente las acciones comunes y le permite agregar [acciones personalizadas][5] para rastrear el comportamiento específico de su aplicación.

## Recurso {#resource}

Un recurso es una solicitud de red realizada por su aplicación, como una llamada XHR, una llamada fetch o la carga de una imagen, script u hoja de estilos. Los recursos incluyen información sobre los tiempos que le ayuda a identificar llamadas de red lentas y pueden [vincularse con trazas del backend][6] para ofrecer visibilidad de extremo a extremo.

## Error {#error}

Un error es un error de JavaScript del frontend, un rechazo de promesa no controlado, un cierre inesperado de la aplicación móvil u otra excepción capturada durante una sesión. Datadog agrupa los errores relacionados mediante [Error Tracking][7] para ayudarle a identificar y resolver problemas más rápido.

## Tarea larga {#long-task}

Una tarea larga es una tarea que bloquea el hilo principal durante más tiempo que un umbral (50 ms en navegador, configurable en móvil), lo que impide que la aplicación responda a la entrada del usuario. Las tareas largas son una causa común de resultados deficientes en las métricas de latencia de la interfaz de usuario. Para obtener más información, consulte la sección [Vitals](#vitals).

## Vitals {#vitals}

Vitals son puntuaciones de rendimiento estandarizadas que miden la calidad de la experiencia del usuario. Para aplicaciones web, esto incluye [Core Web Vitals][8] como Largest Contentful Paint y Cumulative Layout Shift. Para aplicaciones móviles, esto incluye [Mobile Vitals][9] como la tasa de interrupciones y la tasa de bloqueos. RUM reporta estas puntuaciones como atributos en eventos de vista, no como eventos separados.

RUM también tiene un tipo de evento **vital** heredado, que registra temporizadores personalizados que usted inicia y detiene en su código. Para medir la duración y el resultado de un paso técnico en su aplicación, utilice operaciones en su lugar. Para obtener más información, consulte la sección [Operación](#operation).

## Operación {#operation}

Una operación representa un paso técnico crítico en su aplicación que los usuarios esperan que se complete de manera confiable, como iniciar sesión, agregar un método de pago o enviar una búsqueda. Usted instrumenta el inicio y el éxito o fracaso de cada operación en su código. Las operaciones están vinculadas a una sesión de RUM, pero pueden abarcar múltiples vistas, y Datadog calcula métricas de disponibilidad y latencia para ellas.

Para obtener más información, consulte [Seguimiento de operaciones críticas][3].

## Señales de frustración {#frustration-signals}

Las señales de frustración son comportamientos del usuario que indican una mala experiencia, como clics de furia (clics repetidos en la misma área), clics de error y clics sin efecto. Las señales de frustración le ayudan a identificar partes de su aplicación donde los usuarios tienen dificultades.

## Session Replay {#session-replay}

Session Replay le permite capturar y reproducir visualmente la experiencia del usuario en su aplicación web o móvil. Combinado con los datos de rendimiento de RUM, Session Replay es útil para la identificación, reproducción y resolución de errores.

Para obtener más información, consulte [Session Replay][10].

## Muestreo {#sampling}

RUM ofrece dos formas complementarias de controlar el volumen de datos:

- **Las tasas de muestreo al inicio de la sesión, del lado del cliente** se configuran en el SDK y determinan, al comenzar una sesión, cuántos datos se envían a Datadog. Se aplican tasas de muestreo independientes a diferentes dimensiones, como sesiones, grabaciones de Session Replay, trazas de backend y perfiles. Para obtener más información, consulte [Administrar sesiones][14].
- **Los controles del lado del servidor basados en una selección posterior** se aplican después de que Datadog ingiere los datos y le permiten conservar selectivamente las sesiones que más importan. Consulte la sección [Filtros de retención y cuotas](#retention-filters-and-quotas).

Datadog recomienda enviar el 100 % de las sesiones y utilizar filtros de retención para controlar qué sesiones se conservan. Las métricas calculadas a partir de las sesiones ingeridas siguen siendo precisas independientemente de cuántas sesiones se conserven.

## Filtros de retención y cuotas {#retention-filters-and-quotas}

Los filtros de retención y las cuotas son parte de [RUM without Limits][11] y determinan qué sesiones conserva Datadog para una investigación posterior. Los filtros de retención utilizan reglas deterministas, basadas en atributos y etiquetas de eventos, para conservar las sesiones que son más importantes para su negocio, mientras que las cuotas de retención limitan la cantidad de sesiones conservadas por aplicación por día.

Para obtener más información, consulte [Conservar y recuperar sesiones valiosas][11].

## Contexto {#context}

El contexto es información personalizada o global adjunta a los eventos de RUM, como el ID de un usuario, el plan de suscripción o los [marcadores][13]. Agregar contexto le permite segmentar y filtrar sus datos de RUM por atributos relevantes para el negocio.

Para obtener más información, consulte [Enriquecer los datos de RUM][12].

## Limitaciones técnicas {#technical-limitations}

| Propiedad                                   | Limitación               |
| ------------------------------------------ | ------------------------ |
| Duración máxima de una sesión              | 4 horas                  |
| Tiempo de espera de una sesión                       | 15 minutos de inactividad |
| Número máximo de eventos por sesión       | 10 millones               |
| Número máximo de atributos por evento     | 2.048                    |
| Profundidad máxima de atributos por evento          | 20                       |
| Tamaño máximo de evento                         | 1 MB                     |
| Tamaño máximo de carga útil de ingesta                | 5 MB                     |
| Tamaño máximo del mapa del código fuente y del archivo de mapeo   | 800 MB por archivo          |
| Tamaño máximo de carga de dSYM                   | 800 MB por archivo zip, 2 GB por archivo descomprimido |
| Tiempo de espera de carga de símbolos de depuración                | 2 minutos                |
| Retraso máximo en la ingesta                 | 24 horas                 |

Datadog rechaza las solicitudes de ingesta mayores a 5 MB con un error HTTP 413. Los eventos que exceden los otros límites de eventos se truncan o se descartan durante el procesamiento. Por ejemplo, los eventos mayores a 1 MB se truncan. El SDK aplica los límites de sesión e inicia una nueva sesión cuando se alcanza un límite.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/glossary/
[2]: /es/real_user_monitoring/setup/
[3]: /es/real_user_monitoring/track_critical_operations/
[4]: /es/real_user_monitoring/setup/enable_rum/track_navigation/
[5]: /es/real_user_monitoring/setup/enable_rum/track_user_interactions/
[6]: /es/real_user_monitoring/enrich_rum_data/track_frontend_to_backend_traces/
[7]: /es/real_user_monitoring/investigate_problems/triage_errors_and_crashes/
[8]: /es/real_user_monitoring/setup/enable_rum/track_ui_latency/?platform=browser#event-timings-and-core-web-vitals
[9]: /es/real_user_monitoring/setup/enable_rum/track_ui_latency/
[10]: /es/session_replay/
[11]: /es/real_user_monitoring/retain_and_recover_valuable_sessions/
[12]: /es/real_user_monitoring/enrich_rum_data/
[13]: /es/real_user_monitoring/enrich_rum_data/track_feature_flags/
[14]: /es/real_user_monitoring/setup/enable_rum/manage_sessions/