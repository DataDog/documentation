**Nota**: La generación de perfiles no está disponible en macOS.

{% img src="real_user_monitoring/ios/ios-profiling-ttid.png" alt="Datos de generación de perfiles de iOS en un evento vital de tiempo hasta la visualización inicial." style="width:90%;" /%}

La generación de perfiles de iOS le ayuda a identificar y optimizar métodos lentos durante momentos importantes en las sesiones de usuario. La generación de perfiles de iOS se basa en la [mach Kernel API][1] y muestrea periódicamente todos los hilos de la aplicación para recopilar pilas de llamadas. 

### Requisitos previos {% #prerequisites %}

- La generación de perfiles de lanzamiento de la aplicación requiere la versión 3.6.0+ del SDK de iOS.
- La generación de perfiles continua requiere la versión 3.14.0+ del SDK de iOS.

### Configuración {% #setup %}

#### Paso 1 - Configure RUM {% #step-1-set-up-rum %}
Para comenzar a recopilar datos, configure [Mobile RUM for iOS][3].

#### Paso 2 - Configure la tasa de muestreo de la generación de perfiles {% #step-2-configure-the-profiling-sampling-rate %}

Inicialice el SDK de RUM y configure los parámetros `applicationLaunchSampleRate` y `continuousSampleRate`, los cuales son independientes entre sí:

- `applicationLaunchSampleRate` determina con qué frecuencia se genera el perfil del tiempo hasta la visualización inicial (por ejemplo, 5 significa que la generación de perfiles se ejecuta en 5 de cada 100 lanzamientos).
- `continuousSampleRate` determina si se generan perfiles del tiempo hasta la visualización completa, los bloqueos de la aplicación, las tareas largas o las [Operaciones críticas][7] (por ejemplo, 5 significa que se generan perfiles del tiempo hasta la visualización completa, los bloqueos de la aplicación, las tareas largas y las operaciones en 5 de cada 100 sesiones).

Ambas tasas de muestreo se aplican sobre la [tasa de muestreo de sesiones de RUM][4].

La generación de perfiles de lanzamiento de la aplicación se aplica a partir del siguiente lanzamiento después de llamar a `Profiling.enable`. El SDK almacena la tasa de muestreo y la lee antes de que se ejecute `main`.

{% alert level="danger" %}
Si no se especifica ningún valor, el valor predeterminado para `applicationLaunchSampleRate` y `continuousSampleRate` es 5 %.
{% /alert %}

```swift
    import DatadogCore
    import DatadogRUM
    import DatadogProfiling

    // Initialize Datadog SDK with your configuration
    Datadog.initialize(
      with: Datadog.Configuration(
        clientToken: "<client token>",  // From Datadog UI
        env: "<environment>",           // for example, "production", "staging"
        service: "<service name>"       // Your app's service name
      ),
      trackingConsent: trackingConsent  // GDPR compliance setting
    )

    // Enable RUM feature
    RUM.enable(
      with: RUM.Configuration(
        applicationID: "<rum application id>"
      )
    )

    // Enable Profiling feature
    Profiling.enable(with:
        Profiling.Configuration(
            applicationLaunchSampleRate: 5.0,
            continuousSampleRate: 5.0
        )
    )
```

### Explorar datos de generación de perfiles {% #explore-profiling-data %}

Puede utilizar el atributo `@profiling.has_profile` en Sessions Explorer para filtrar por eventos perfilados e investigar qué código se ejecutó y cómo afectó la experiencia del usuario. Esto está disponible para sesiones, vistas, errores, tareas largas, métricas vitales y operaciones.

#### Durante el tiempo hasta la visualización inicial y el tiempo hasta la visualización completa {% #during-the-time-to-initial-display-and-time-to-full-display %}

Los datos de generación de perfiles del inicio de la aplicación iOS (muestreados por `applicationLaunchSampleRate`) se adjuntan al evento vital de [tiempo hasta la visualización inicial][5], y la generación de perfiles se detiene al llegar al tiempo hasta la visualización inicial. El [tiempo hasta la visualización completa][5] se perfila solo en sesiones muestreadas por `continuousSampleRate`. Puede acceder a los perfiles para el tiempo hasta la visualización inicial y el tiempo hasta la visualización completa desde el panel lateral de la sesión, el panel lateral de la vista o directamente desde los paneles laterales de métricas vitales.

{% img src="real_user_monitoring/ios/ios-profiling-ttfd.png" alt="Datos de perfilado de iOS en un evento vital de tiempo hasta la visualización completa." style="width:90%;" /%}

Utilice el **gráfico de llamas** para identificar qué funciones consumen la mayor parte del tiempo de reloj durante el inicio, la **línea de tiempo de hilos** para ver patrones de ejecución paralela y el **gráfico de llamadas** para rastrear las dependencias de las funciones. También puede descargar los datos de perfilado para un análisis externo o una investigación más profunda.

{% img src="real_user_monitoring/ios/ios-profiling-thread-timeline.png" alt="Datos de perfilado de iOS para el tiempo hasta la visualización inicial en una línea de tiempo de hilos." style="width:90%;" /%}

#### Durante bloqueos de la aplicación {% #during-application-hangs %}

Los datos de perfilado de iOS se adjuntan a los [bloqueos de la aplicación][6] en una sesión de RUM. Puede acceder a los perfiles de los bloqueos de la aplicación desde el panel lateral de la vista o desde el panel lateral del evento de error.

{% img src="real_user_monitoring/ios/ios-profiling-app-hang.png" alt="Datos de perfilado de iOS en un evento de bloqueo de la aplicación." style="width:90%;" /%}

#### Durante tareas largas {% #during-long-tasks %}

Los datos de perfilado de iOS se adjuntan a los eventos de tareas largas en una sesión de RUM. Puede acceder a los perfiles de las tareas largas desde el panel lateral de la vista o desde el panel lateral del evento de tarea larga.

{% img src="real_user_monitoring/ios/ios-profiling-long-task.png" alt="Datos de perfilado de iOS en un evento de tarea larga." style="width:90%;" /%}

#### Durante las operaciones {% #during-operations %}

Los datos de perfilado de iOS se adjuntan a los eventos de operaciones en una sesión de RUM. Puede acceder a los perfiles de las operaciones desde el panel lateral de la vista o desde el panel lateral del evento de operación.

{% img src="real_user_monitoring/ios/ios-profiling-operation.png" alt="Datos de perfilado de iOS en un evento de operación." style="width:90%;" /%}

#### En la página Profiling {% #within-the-profiling-page %}
{% img src="real_user_monitoring/ios/ios_profiler_aggregate_experience.png" alt="Experiencia agregada de perfilado de iOS." style="width:100%;" /%}

La página Profiling, en [**Real User Monitoring > Investigate > Profiles**][8], le permite analizar y comparar datos de perfilado entre sesiones en un solo lugar. Úsela para detectar patrones a nivel de sistema, comparar los métodos que consumen más tiempo y priorizar optimizaciones en lugar de inspeccionar las sesiones perfiladas una por una. La experiencia guiada le permite seguir estos pasos:

1. **Seleccione una medición**: Elija una medición de inicio de aplicación (ya sea el [tiempo hasta la visualización inicial][5] o el [tiempo hasta la visualización completa][5]), una tarea larga o una operación de [Operaciones críticas][7]. Opcionalmente, filtre por atributos de RUM, como la versión o el sistema operativo, o acote los resultados a una distribución específica, como p95.
{% img src="real_user_monitoring/ios/ios_profiler_aggregate_experience_step_2.png" alt="Paso 2 de la experiencia agregada de perfilado de iOS que muestra en qué medición enfocarse." style="width:100%;" /%}

2. **Comparar (opcional)**: Defina dos grupos para comparar lado a lado (por ejemplo, diferentes versiones, tipos de sistema operativo o rangos de percentiles) para aislar las diferencias de rendimiento entre ellos.
{% img src="real_user_monitoring/ios/ios_profiler_aggregate_experience_step_3.png" alt="Paso 3 de la experiencia agregada de perfilado de iOS que muestra cómo comparar." style="width:100%;" /%}

3. **Investigue los métodos más lentos**: Revise qué métodos consumen la mayor parte del tiempo en el perfil agregado para que pueda priorizar qué optimizar primero. Explore la jerarquía de llamadas para ver cómo se relacionan esos métodos y dónde se emplea el tiempo en toda la pila, o, si eligió comparar, vea las diferencias entre el grupo A y el grupo B.
{% img src="real_user_monitoring/ios/ios_profiler_aggregate_experience_step_4a.png" alt="Paso 4 de la experiencia agregada de perfilado de iOS que muestra los resultados para comparar entre grupos." style="width:100%;" /%}
{% img src="real_user_monitoring/ios/ios_profiler_aggregate_experience_step_4b.png" alt="Paso 4 de la experiencia agregada de perfilado de iOS que muestra una comparación de gráficos de llamas entre grupos." style="width:100%;" /%}

#### Analice los datos de perfilado con IA {% #analyze-profiling-data-with-ai %}

- **[Bits Chat][9]**: Abra el panel lateral de un evento lento, como un tiempo hasta la visualización inicial, tiempo hasta la visualización completa, bloqueo de aplicación, tarea larga u operación. Luego pregúntele a Bits Chat qué hizo que el evento fuera lento. En la página Profiling, pídale a Bits Chat que identifique los cuellos de botella a nivel de sistema en todas las sesiones.
- **[Datadog MCP Server][10]**: Desde sus agentes de IA e IDE, busque eventos RUM y analice sus datos de perfilado. Requiere el [`profiling` conjunto de herramientas][11].

[1]: https://developer.apple.com/documentation/kernel/mach
[3]: /es/real_user_monitoring/application_monitoring/ios
[4]: /es/real_user_monitoring/setup/enable_rum/manage_sessions/?platform=ios
[5]: /es/real_user_monitoring/setup/enable_rum/track_application_startups/?platform=ios
[6]: /es/real_user_monitoring/setup/data_collected/?platform=ios#error-attributes
[7]: /es/real_user_monitoring/track_critical_operations/?tab=ios
[8]: https://app.datadoghq.com/rum/profiling
[9]: /es/real_user_monitoring/investigate_problems/troubleshoot_with_ai/bits_chat/
[10]: /es/mcp_server/tools/#profiling
[11]: /es/mcp_server/setup/#toolsets
