{% img src="real_user_monitoring/android/android-profiling-ttid.png" alt="Datos de perfilado de Android en un evento vital de tiempo hasta la visualización inicial." style="width:90%;" /%}

El perfilado de Android le ayuda a identificar y optimizar métodos lentos durante momentos importantes en las sesiones de usuario. El perfilado de Android se basa en la [API de Android ProfilingManager][1] y muestrea la CPU del dispositivo para recopilar pilas de llamadas a métodos del proceso de la aplicación.

{% alert level="warning" %}
Solo los dispositivos que ejecutan Android 15 (nivel de API 35) o superior generan datos de perfilado. Se requiere Android 16 (nivel de API 36) o superior para generar seguimientos del sistema ANR.
{% /alert %}

### Requisitos previos {% #prerequisites %}

- El perfilado de Android requiere la versión 3.16.0+ del SDK de Android.

### Configuración {% #setup %}

#### Paso 1 - Configurar RUM {% #step-1-set-up-rum %}

Para comenzar a recopilar datos, configure [Mobile RUM for Android][3].

#### Paso 2 - Configurar la tasa de muestreo de perfilado {% #step-2-configure-the-profiling-sampling-rate %}

Inicialice el SDK de RUM y configure los parámetros `setApplicationLaunchSampleRate` y `setContinuousSampleRate`, los cuales son independientes entre sí:

- `setApplicationLaunchSampleRate` determina con qué frecuencia se perfila el tiempo hasta la visualización inicial (por ejemplo, 15 significa que el perfilado se ejecuta en 15 de cada 100 inicios).
- `setContinuousSampleRate` determina si se perfilan el tiempo hasta la visualización completa, los errores de aplicación que no responde (ANR), las tareas largas o las [Critical Operations][4] (por ejemplo, 15 significa que se perfilan el tiempo hasta la visualización completa, los ANR, las tareas largas y las operaciones en 15 de cada 100 sesiones).

Ambas tasas de muestreo se aplican además de la [tasa de muestreo de sesiones de RUM][5]. 

{% alert level="danger" %}
Si no se especifica ningún valor, el valor predeterminado para `setApplicationLaunchSampleRate` y `setContinuousSampleRate` es 15%.
{% /alert %}

```kotlin
  class SampleApplication : Application() {
      override fun onCreate() {
          super.onCreate()
          val configuration = Configuration.Builder(
              clientToken = "<CLIENT_TOKEN>",
              env = "<ENV_NAME>",
              variant = "<APP_VARIANT_NAME>"
          ).build()

          Datadog.initialize(this, configuration, trackingConsent)

          // Enable RUM (required for Profiling)
          val rumConfig = RumConfiguration.Builder(applicationId)
              .build()
          Rum.enable(rumConfig)

          // Enable Profiling
          Profiling.enable(
              ProfilingConfiguration.Builder()
                  .setApplicationLaunchSampleRate(15f)
                  .setContinuousSampleRate(15f)
                  .build()
          )
      }
  }
```

{% alert level="warning" %}
Es posible que el volumen total de perfiles no coincida con el porcentaje configurado en `setApplicationLaunchSampleRate` o `setContinuousSampleRate`. Esta variación se debe a las [limitaciones de frecuencia][6] del recopilador de datos, incluida la compatibilidad con el perfilado en dispositivos más antiguos y la frecuencia máxima de perfilado por dispositivo.
{% /alert %}

La [API de ProfilingManager][7] también permite deshabilitar los límites de frecuencia durante las compilaciones de depuración.

#### Paso 3 - (Opcional) Deshabilitar el perfilado de ANR con seguimientos del sistema {% #step-3-optional-disable-anr-profiling-with-system-traces %}

En dispositivos con Android 16 (nivel de API 36) o superior, el SDK registra un activador de ANR con la [API de ProfilingManager][2]. Cuando el sistema detecta un ANR en su aplicación, captura un [seguimiento del sistema][10] del período previo al ANR. El SDK informa el ANR como un error de RUM y le adjunta el seguimiento del sistema.

La generación de perfiles de ANR con seguimientos del sistema está habilitada de forma predeterminada y funciona independientemente de `setContinuousSampleRate`. Los seguimientos del sistema se recopilan solo para las sesiones rastreadas por la [frecuencia de muestreo de sesiones de RUM][5].

Los seguimientos del sistema ayudan a diagnosticar los ANR, que generalmente son causados por contención de subprocesos, operaciones de E/S bloqueantes o retrasos en la comunicación entre procesos (IPC) en lugar de cálculos intensivos de CPU. Un seguimiento del sistema muestra los estados de los subprocesos y los eventos a nivel del sistema a lo largo del tiempo, lo que revela estas causas.

Para deshabilitar la generación de perfiles de ANR con seguimientos del sistema, agregue `enableAnrTrigger(false)` a la llamada `ProfilingConfiguration.Builder()` del paso 2:

```kotlin
  Profiling.enable(
      ProfilingConfiguration.Builder()
          .setApplicationLaunchSampleRate(15f)
          .setContinuousSampleRate(15f)
          .enableAnrTrigger(false)
          .build()
  )
```

{% alert level="info" %}
El sistema aplica sus propios [límites de frecuencia][6] a la generación de perfiles basada en activadores, por lo que no todos los ANR tienen un seguimiento del sistema adjunto.
{% /alert %}

### Explorar datos de perfilado {% #explore-profiling-data %}

Puede usar el atributo `@profiling.has_profile` en Sessions Explorer para filtrar los eventos perfilados e investigar qué código se ejecutó y cómo afectó la experiencia del usuario. Esto está disponible para sesiones, vistas, errores, tareas largas, métricas vitales y operaciones.

#### Durante el tiempo hasta la visualización inicial y el tiempo hasta la visualización completa {% #during-the-time-to-initial-display-and-time-to-full-display %}

Los datos de perfilado del inicio de la aplicación de Android se adjuntan a los eventos de métricas vitales [tiempo hasta la visualización inicial][8] y [tiempo hasta la visualización completa][8] en una sesión de RUM. Puede acceder a los perfiles de tiempo hasta la visualización inicial y tiempo hasta la visualización completa desde el panel lateral de sesión, el panel lateral de vista o directamente desde los paneles laterales de métricas vitales.

{% img src="real_user_monitoring/android/android-profiling-ttfd.png" alt="Datos de perfilado de Android para un evento de tiempo hasta la visualización completa." style="width:90%;" /%}

Utilice el **gráfico de llamas** para identificar qué métodos consumen la mayor cantidad de tiempo de CPU durante el inicio, la **línea de tiempo de subprocesos** para ver patrones de ejecución paralela y el **gráfico de llamadas** para rastrear las dependencias de los métodos. También puede descargar los datos de perfilado para un análisis externo o una investigación más profunda.

{% img src="real_user_monitoring/android/android-profiling-thread-timeline.png" alt="Datos de perfilado de Android para el tiempo hasta la visualización inicial en una línea de tiempo de subprocesos." style="width:90%;" /%}

#### Durante los errores de aplicación que no responde {% #during-application-not-responding-errors %}

Los datos de perfilado de Android se adjuntan a los errores de [aplicación que no responde (ANR)][9] en una sesión de RUM. Puede acceder a los perfiles de errores ANR desde el panel lateral de vista o desde el panel lateral de eventos de error.

{% img src="real_user_monitoring/android/android-profiling-anr-1.png" alt="Datos de perfilado de Android para un error de aplicación que no responde, que muestran la pestaña System Trace con contención de bloqueos en el subproceso principal." style="width:90%;" /%}

En dispositivos con Android 16 (nivel de API 36) o superior, los errores ANR también pueden incluir un seguimiento del sistema capturado por el sistema operativo cuando ocurrió el ANR. Utilice el seguimiento del sistema para investigar qué bloqueó el subproceso principal, como la contención de bloqueos, las operaciones de E/S o el trabajo en otros subprocesos. Para obtener más información, consulte la sección [Paso 3 - (Opcional) Deshabilitar el perfilado de ANR con seguimientos del sistema](#step-3---optional-disable-anr-profiling-with-system-traces).

#### Durante tareas largas {% #during-long-tasks %}

Los datos de perfilado de Android se adjuntan a los eventos de tareas largas en una sesión de RUM. Puede acceder a los perfiles de tareas largas desde el panel lateral de vista o desde el panel lateral de eventos de tareas largas.

{% img src="real_user_monitoring/android/android-profiling-long-task.png" alt="Datos de perfilado de Android para un evento de tarea larga." style="width:90%;" /%}

#### Durante operaciones {% #during-operations %}

Los datos de perfilado de Android se adjuntan a los eventos de operaciones en una sesión de RUM. Puede acceder a los perfiles de operaciones desde el panel lateral de vista o desde el panel lateral de eventos de operaciones.

{% img src="real_user_monitoring/android/android-profiling-operation.png" alt="Datos de perfilado de Android para una operación." style="width:90%;" /%}

#### Dentro de la página Profiling {% #within-the-profiling-page %}
{% img src="real_user_monitoring/android/android_profiler_aggregate_experience.png" alt="Experiencia agregada de perfilado de Android." style="width:100%;" /%}

La página Profiling, en [**Real User Monitoring > Investigate > Profiles**][13], le permite analizar y comparar datos de perfilado entre sesiones en un solo lugar. Úsela para detectar patrones a nivel de sistema, comparar los métodos que más consumen y priorizar optimizaciones en lugar de inspeccionar las sesiones perfiladas una por una. La experiencia guiada le permite seguir estos pasos:

1. **Seleccione una medición**: Elija una medición de inicio de aplicación (ya sea el [tiempo hasta la visualización inicial][11] o el [tiempo hasta la visualización completa][12]), una tarea larga o una operación de [Critical Operations][4]. Opcionalmente, filtre por atributos de RUM como la versión o el SO, o limítese a una distribución específica como p95.
{% img src="real_user_monitoring/android/android_profiler_aggregate_experience_step_2.png" alt="Paso 2 de la experiencia agregada de perfilado de Android que muestra en qué medición enfocarse." style="width:100%;" /%}

2. **Comparar (opcional)**: Defina dos grupos para comparar lado a lado (por ejemplo, diferentes versiones, tipos de SO o rangos de percentiles) para aislar las diferencias de rendimiento entre ellos.
{% img src="real_user_monitoring/android/android_profiler_aggregate_experience_step_3.png" alt="Paso 3 de la experiencia agregada de perfilado de Android que muestra cómo comparar." style="width:100%;" /%}

3. **Investigar los métodos más lentos**: Revise qué métodos consumen la mayor parte del tiempo en el perfil agregado para que pueda priorizar qué optimizar primero. Explore la jerarquía de llamadas para ver cómo se relacionan esos métodos y dónde se emplea el tiempo en toda la pila, o, si eligió comparar, vea las diferencias entre el grupo A y el grupo B.
{% img src="real_user_monitoring/android/android_profiler_aggregate_experience_step_4a.png" alt="Paso 4 de la experiencia agregada de perfilado de Android que muestra los resultados para comparar entre grupos." style="width:100%;" /%}
{% img src="real_user_monitoring/android/android_profiler_aggregate_experience_step_4b.png" alt="Paso 4 de la experiencia agregada de perfilado de Android que muestra una comparación de gráficos de llama entre grupos." style="width:100%;" /%}

#### Analice los datos de perfilado con IA {% #analyze-profiling-data-with-ai %}

- **[Bits Chat][14]**: Abra el panel lateral de un evento lento, como un tiempo hasta la visualización inicial, tiempo hasta la visualización completa, error ANR, tarea larga u operación. Luego pregúntele a Bits Chat qué hizo que el evento fuera lento. En la página Profiling, pídale a Bits Chat que identifique los cuellos de botella a nivel de sistema en todas las sesiones.
- **[Datadog MCP Server][15]**: Desde sus agentes de IA e IDE, busque eventos de RUM y analice sus datos de perfilado. Requiere el [`profiling` conjunto de herramientas][16].

[1]: https://developer.android.com/topic/performance/tracing/profiling-manager/overview
[2]: https://developer.android.com/topic/performance/tracing/profiling-manager/trigger-based-capture
[3]: /es/real_user_monitoring/application_monitoring/android
[4]: /es/real_user_monitoring/track_critical_operations/?tab=android
[5]: /es/real_user_monitoring/setup/enable_rum/manage_sessions/?platform=android
[6]: https://developer.android.com/topic/performance/tracing/profiling-manager/will-my-profile-always-be-collected#how-rate-limiting-works
[7]: https://developer.android.com/topic/performance/tracing/profiling-manager/debug-mode
[8]: /es/real_user_monitoring/setup/enable_rum/track_application_startups/?platform=android
[9]: /es/real_user_monitoring/setup/data_collected/?platform=android#error-attributes
[10]: https://developer.android.com/topic/performance/tracing
[11]: https://developer.android.com/topic/performance/issues/launch-time#time-initial
[12]: https://developer.android.com/topic/performance/issues/launch-time#time-full
[13]: https://app.datadoghq.com/rum/profiling
[14]: /es/real_user_monitoring/investigate_problems/troubleshoot_with_ai/bits_chat/
[15]: /es/mcp_server/tools/#profiling
[16]: /es/mcp_server/setup/#toolsets
