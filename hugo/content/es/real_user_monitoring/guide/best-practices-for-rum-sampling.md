---
description: Guía para el muestreo de RUM.
further_reading:
- link: /monitors/create/types/real_user_monitoring/
  tag: Documentación
  text: Obtenga información sobre los monitores de RUM
- link: https://learn.datadoghq.com/courses/rum-retention-filters
  tag: Centro de aprendizaje
  text: 'Laboratorio interactivo: Filtros de retención de RUM'
title: Prácticas recomendadas para el muestreo de RUM
---
## Descripción general {#overview}

El muestreo en el producto Real User Monitoring de Datadog le permite recopilar datos de un cierto porcentaje del tráfico de usuarios.

Existen dos formas diferentes de muestreo, que controlan los datos que envía a Datadog:

- **Muestreo del lado del cliente (basado en el inicio)**: Toma la decisión de muestreo al comienzo de una sesión de usuario, antes de que se recopile cualquier dato. El SDK de RUM en su aplicación determina si debe rastrear toda la sesión o no, lo que reduce la recopilación de datos y la ingesta de sesiones que no se analizan.

- **Muestreo del lado del servidor (basado en el final)**: Toma la decisión de muestreo después de que los datos se han recopilado y enviado a Datadog. Le permite filtrar y retener sesiones específicas según sus características (como errores o atributos de usuario) mediante filtros de retención.

  **Nota**: El muestreo del lado del servidor solo es posible con los [filtros de retención][12] proporcionados por [RUM without Limits][2]. Si necesita usar esto, pero utiliza el modelo heredado que solo admite el muestreo del lado del cliente, comuníquese con su equipo de cuenta.

Esta guía lo orienta sobre las prácticas recomendadas para el muestreo de RUM para que pueda capturar sesiones y recopilar datos según sus necesidades de monitoreo. Obtenga más información sobre cómo [se definen las sesiones][1] en RUM.

## Configuración de muestreo {#sampling-configuration}

### Configure la tasa de muestreo {#configure-the-sampling-rate}

#### Tasa de muestreo del lado del cliente (basada en el inicio) {#client-side-head-based-sampling-rate}

Con [RUM without Limits][2], la tasa de muestreo del lado del cliente lo ayuda a controlar cuántas sesiones envía desde sus aplicaciones a Datadog.

Antes de cada nueva sesión de usuario, el SDK genera un número de punto flotante aleatorio entre 0 y 100, que luego se compara con el valor establecido en la configuración del SDK. Si el número aleatorio es menor que el valor establecido en la configuración del SDK, la sesión se mantiene y los eventos comienzan a recopilarse. Si el número aleatorio es mayor, la sesión no se mantiene y los eventos no se recopilan hasta el final de la sesión.

Puede configurar la tasa de muestreo con el SDK ([Browser][3], [Android][4], [iOS][5], [Flutter][6], [Kotlin Multiplatform][7], [React Native][8], [Roku][9], [Unity][10]) y luego implementarla en el código de la aplicación.

#### Tasa de muestreo del lado del servidor (basada en el final de la sesión) {#server-side-tail-based-sampling-rate}

Con RUM without Limits, la tasa de muestreo del lado del servidor define qué sesiones desea conservar en Datadog (consulte los detalles sobre el [período de retención][11]).

La tasa de muestreo del lado del servidor se define como parte de los filtros de retención para sus sesiones. Cuando un filtro de retención coincide con una sesión o con uno de los eventos que componen las sesiones (vista/acción/error/recurso, etc.), toda la sesión se almacena junto con todos sus eventos (incluidos los que precedieron a la decisión de muestreo). La tasa de retención le permite almacenar solo un porcentaje específico de sesiones que cumplen con los criterios del filtro y descartar el resto. Obtenga más información sobre [cómo funcionan los filtros de retención][12].

### El efecto del muestreo en los datos y las métricas disponibles en RUM {#the-effect-of-sampling-on-data-and-metrics-that-are-available-in-rum}

Las métricas de RUM, incluidas las que vienen [listas para usar con RUM without Limits][13] (como Core Web Vitals y las cifras de uso) y las [personalizadas][16] que usted mismo puede crear, se calculan todas en función de las sesiones que se ingieren en Datadog. Por ejemplo, si la tasa de muestreo del lado del cliente se configura para capturar el 60 % de las sesiones, las Core Web Vitals y el número total de sesiones se calculan en función del 60 % de esas sesiones.

**Nota**: Con RUM without Limits, esas métricas se calculan antes de los [filtros de retención][12]; es decir, antes del muestreo del lado del servidor.

### Tasa de muestreo recomendada {#recommended-sampling-rate}

#### Tasa de muestreo del lado del cliente (basada en el inicio de la sesión) {#client-side-head-based-sampling-rate-1}

Para un monitoreo óptimo, Datadog recomienda enviar el 100 % de sus sesiones a Datadog. Esto garantiza métricas personalizadas precisas listas para usar y una visibilidad completa de la experiencia de sus usuarios.

Sin embargo, si su aplicación experimenta un tráfico elevado y los costos de ingesta son una preocupación, puede reducir la tasa de muestreo. Tenga en cuenta que las tasas de muestreo más bajas afectan proporcionalmente la precisión de sus [métricas][13].

#### Tasa de muestreo del lado del servidor (basada en el final de la sesión) {#server-side-tail-based-sampling-rate-1}

Para el muestreo del lado del servidor, Datadog recomienda un enfoque de dos pasos:

1. Comience con filtros de retención básicos para capturar sesiones con recorridos críticos de los usuarios, como sesiones con errores o de usuarios específicos.

2. Ajuste la tasa de muestreo según sus necesidades:
   - Asegúrese de tener suficientes sesiones para la resolución de problemas
   - Mantenga suficientes datos para la correlación de APM
   - Conserve suficientes muestras para el análisis de rendimiento (vistas de cascada, tareas largas)

Con RUM without Limits, su muestreo del lado del servidor debería proporcionar suficientes datos tanto para la resolución de problemas como para el análisis de rendimiento, mientras gestiona el volumen de sus datos de manera efectiva.

### Muestreo basado en atributos específicos {#sampling-based-on-specific-attributes}

Puede configurar el muestreo según atributos específicos mediante [filtros de retención][12], por ejemplo, para muestrear el 100 % de las sesiones con errores y el 5 % de las demás, o solo las sesiones que pasan por el flujo de pago. Consulte la guía de [Mejores prácticas de filtros de retención][14] para comprender los tipos comunes de filtros de retención.

### Cambiar la tasa de muestreo en la interfaz de usuario de Datadog RUM {#changing-the-sampling-rate-in-the-datadog-rum-ui}

Durante interrupciones en curso, incidentes o investigaciones de errores, y para clientes que aún no utilizan [RUM without Limits][2], puede aumentar el muestreo del lado del cliente (basado en el inicio) para recopilar el 100 % de sus sesiones y asegurarse de que no se pierda nada, o para tener más ejemplos de un problema en particular.

Solo puede cambiar la tasa de muestreo **basada en el inicio** desde la interfaz de usuario de Datadog si utiliza el [**método de inyección del lado del servidor**][17] para agregar el Browser RUM SDK a su aplicación web. Para hacer esto, [modifique la tasa de muestreo][17] en la página {{< ui >}}SDK Configuration{{< /ui >}}.

{{< img src="/real_user_monitoring/browser/browser-change-sampling.png" alt="Controles deslizantes Session Sampling y Session Replay Sampling visibles en la página RUM SDK Configuration." style="width:100%;" >}}

Para otros métodos de instrumentación (como npm o CDN), para modificar la tasa de muestreo **basada en el inicio**:
- Implemente una nueva versión de su aplicación con un valor de `sessionSampleRate` actualizado
- Utilice un marcador o un servicio de configuración remota para establecer la tasa dinámicamente cuando se inicialice el SDK 

Para modificar la tasa de muestreo **basada en el inicio de la sesión** para los SDK móviles, vuelva a implementar su aplicación con un valor de `sessionSampleRate` actualizado.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/real_user_monitoring/guide/understanding-the-rum-event-hierarchy/#sessions
[2]: /es/real_user_monitoring/retain_and_recover_valuable_sessions/
[3]: /es/real_user_monitoring/guide/sampling-browser-plans/#overview
[4]: /es/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=android#initialization-parameters
[5]: /es/real_user_monitoring/setup/enable_rum/manage_sessions/?platform=ios
[6]: /es/real_user_monitoring/setup/enable_rum/manage_sessions/?platform=flutter
[7]: /es/real_user_monitoring/setup/enable_rum/manage_sessions/?platform=kotlin_multiplatform
[8]: /es/real_user_monitoring/setup/enable_rum/manage_sessions/?platform=react_native
[9]: /es/real_user_monitoring/setup/install/?platform=roku
[10]: /es/real_user_monitoring/setup/enable_rum/manage_sessions/?platform=unity
[11]: /es/data_security/data_retention_periods/
[12]: /es/real_user_monitoring/retain_and_recover_valuable_sessions/configure_retention_filters/
[13]: /es/real_user_monitoring/measure_health_with_metrics/out_of_the_box_metrics/
[14]: /es/real_user_monitoring/guide/retention_filter_best_practices/
[15]: /es/real_user_monitoring/retain_and_recover_valuable_sessions/configure_retention_filters/#modifying-filters
[16]: /es/real_user_monitoring/measure_health_with_metrics/create_custom_metrics
[17]: /es/real_user_monitoring/application_monitoring/browser/setup/server/