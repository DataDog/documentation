El monitoreo del inicio de la aplicación le ayuda a entender qué tan rápido su aplicación de Android se vuelve utilizable después de que un usuario toca el ícono de la aplicación. Úselo para identificar tiempos de inicio lentos, rastrear regresiones de rendimiento y optimizar la primera impresión del usuario sobre su aplicación.

## Cómo funciona {% #how-it-works %}

Durante la inicialización, el SDK de RUM para Android crea una vista llamada `ApplicationLaunch`. La hora de inicio de esta vista coincide con el inicio del proceso de Android. La vista `ApplicationLaunch` incluye cualquier registro, acción y recurso creado antes de su primera llamada a `startView`.

{% alert level="danger" %}
La acción `application_start` no se recopila en las versiones 3.5.0+ del SDK de Android. El `rum.measure.app.startup_time metric` está marcado como obsoleto, pero continúa reportando datos de dispositivos que ejecutan versiones de la aplicación que utilizan versiones anteriores del SDK.
{% /alert %}

En las versiones 3.5.0+ del SDK de Android, el tiempo hasta la visualización inicial (TTID) y el tiempo hasta la visualización completa (TTFD) se recopilan durante el período de inicio de la aplicación.

| Medición | Resumen | Detalles |
|-------------|---------|---------|
| [Tiempo hasta la visualización inicial][1] | El tiempo que toma mostrar el primer fotograma de la interfaz de usuario de la aplicación. | El tiempo que toma una aplicación para producir su primer fotograma, incluyendo la inicialización del proceso durante un inicio en frío, la creación de la actividad durante un inicio en frío o en caliente y la visualización del primer fotograma. |
| [Tiempo hasta la visualización completa][2] | El tiempo que tarda una aplicación en volverse interactiva para el usuario. | El tiempo que toma mostrar el primer fotograma de la interfaz de usuario de la aplicación, así como el contenido que se carga de forma asíncrona después de que se muestra el fotograma inicial. |

Cada medición del tiempo hasta la visualización inicial y del tiempo hasta la visualización completa se clasifica por tipo de inicio:
- [Inicio en frío][3]: La aplicación se inicia desde cero. Los inicios en frío ocurren cuando la aplicación se inicia por primera vez desde el arranque del dispositivo o desde que el sistema terminó el proceso de la aplicación.
- [Inicio en caliente][4]: La aplicación se inicia utilizando un subconjunto de las operaciones que tienen lugar durante un inicio en frío. Los inicios en caliente resultan de situaciones como que un usuario salga de la aplicación o vuelva a iniciarla. Los inicios en caliente también pueden resultar de que el usuario inicie la `Activity` cuando el proceso del SO ya existe, como la llegada de una notificación push silenciosa o la ejecución de un trabajo `WorkManager`.

## Seguimiento automatizado {% #automated-tracking %}

El SDK de Android mide automáticamente el tiempo hasta la visualización inicial (TTID) para la vista `ApplicationLaunch`. No se requiere configuración para el TTID. El TTID se puede perfilar de forma opcional con [Android profiler][5].

## Seguimiento manual {% #manual-tracking %}

El tiempo hasta la visualización completa (TTFD) no se mide automáticamente. Llame a `GlobalRumMonitor.get().reportAppFullyDisplayed()` cuando su aplicación alcance su propia definición de "completamente renderizada":

```kotlin
class HomeActivity : AppCompatActivity() {

    private val viewModel: HomeViewModel by viewModels()

    override fun onCreate(savedInstanceState: Bundle?) {
        setContentView(R.layout.activity_home)
        super.onCreate(savedInstanceState)

        viewModel.uiState.observe(this) { state ->
            if (state.isLoaded) {
                 GlobalRumMonitor.get().reportAppFullyDisplayed()
            }
        }
    }
}
```

Si utiliza `reportFullyDrawn` para identificar el momento de la visualización completa, utilice [`getFullyDrawnReporter`][6] para suscribirse y llamar a `GlobalRumMonitor.get().reportAppFullyDisplayed()` desde allí en su lugar.

{% alert level="danger" %}
Si el tiempo hasta la visualización completa no está definido, el SDK de Android solo recopila el TTID.
{% /alert %}

## Explore los datos de inicio de la aplicación {% #explore-application-launch-data %}

### Resumen de RUM {% #rum-summary %}

El TTID y el TTFD se presentan en RUM Summary, en Mobile Performance. El Mobile Performance Dashboard independiente también contiene visualizaciones de distribución para el TTID y el TTFD.

{% img src="real_user_monitoring/android/android-rum-summary-app-launch.png" alt="Android RUM Summary" style="width:90%;" /%}

### Eventos vitales {% #vital-events %}

El tiempo hasta la visualización inicial y el tiempo hasta la visualización completa se presentan como eventos vitales en la sesión de RUM. También se encuentran bajo la primera vista después de la vista `ApplicationLaunch`. TTID y TTFD se capturan si el usuario inicia la aplicación en la sesión. Ni el TTID ni el TTFD aparecen si el usuario no inicia la aplicación durante la sesión.

{% img src="real_user_monitoring/android/android-app-launch-session.png" alt="Panel lateral de sesión de Android" style="width:90%;" /%}

El TTID y el TTFD se pueden consultar en RUM Sessions Explorer mediante los siguientes atributos del tipo de evento vital:
- `@vital.type:app_launch`
- `@vital.name:time_to_initial_display` o `@vital.name:time_to_full_display`

Cada panel lateral de TTID y TTFD contiene una visualización de distribución, una indicación de si el inicio fue en frío o en caliente, y una cascada de eventos.

{% img src="real_user_monitoring/android/android-ttid-vital.png" alt="Evento vital de tiempo hasta la visualización inicial" style="width:90%;" /%}

### Métricas {% #metrics %}

El tiempo hasta la visualización inicial y el tiempo hasta la visualización completa se calculan como métricas:
- `rum.measure.app.startup_to_initial_display`, que representa el tiempo hasta la visualización inicial
- `rum.measure.app.startup_to_full_display`, que representa el tiempo hasta la visualización completa

Estas métricas contienen el atributo `@vital.startup_type` para especificar el tipo de inicio para un monitoreo preciso.

{% alert level="danger" %}
La métrica `rum.measure.app.startup_to_full_display` no se calcula si el tiempo hasta la visualización completa no está definido.
{% /alert %}

[1]: https://developer.android.com/topic/performance/vitals/launch-time#time-initial
[2]: https://developer.android.com/topic/performance/vitals/launch-time#time-full
[3]: https://developer.android.com/topic/performance/vitals/launch-time#cold
[4]: https://developer.android.com/topic/performance/vitals/launch-time#warm
[5]: /es/real_user_monitoring/enrich_rum_data/collect_frontend_profiles/?platform=android
[6]: https://developer.android.com/reference/androidx/activity/ComponentActivity#getFullyDrawnReporter()
