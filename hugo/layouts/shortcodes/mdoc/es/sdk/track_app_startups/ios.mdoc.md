El monitoreo del inicio de la aplicación le ayuda a entender qué tan rápido se vuelve utilizable su aplicación después de que un usuario la abre en su dispositivo Apple. Úselo para identificar tiempos de inicio lentos, rastrear regresiones de rendimiento y optimizar la primera impresión del usuario sobre su aplicación.

## Cómo funciona {% #how-it-works %}

Durante la inicialización, el SDK de RUM para iOS crea una vista llamada `ApplicationLaunch`. La hora de inicio de esta vista coincide con el inicio del proceso de iOS. La vista `ApplicationLaunch` incluye cualquier registro, acción y recurso creado antes de su primera llamada a `startView`.

{% alert level="danger" %}
La acción `application_start` no se recopila en las versiones 3.5.0+ del SDK de iOS. El `rum.measure.app.startup_time metric` está marcado como obsoleto pero continúa reportando datos de dispositivos que ejecutan versiones de la aplicación que utilizan versiones anteriores del SDK.
{% /alert %}

En las versiones 3.5.0+ del SDK de iOS, el tiempo hasta la visualización inicial (TTID) y el tiempo hasta la visualización completa (TTFD) se recopilan durante el período de inicio de la aplicación.

| Medición | Resumen | Detalles |
|-------------|---------|---------|
| Tiempo hasta la visualización inicial | El tiempo que toma mostrar el primer fotograma de la interfaz de usuario de la aplicación. | El tiempo que le toma a una aplicación producir su primer fotograma, incluyendo la inicialización del proceso, la creación de la jerarquía de escenas y vistas, y el renderizado inicial de la interfaz de usuario. La pantalla de inicio, que gestiona iOS, no se incluye en este cálculo. |
| Tiempo hasta la visualización completa | El tiempo que tarda una aplicación en volverse interactiva para el usuario. | El tiempo que toma mostrar el primer fotograma de la interfaz de usuario de la aplicación, así como el contenido que se carga de forma asíncrona después de que se muestra el fotograma inicial. |

El tiempo hasta la visualización inicial y el tiempo hasta la visualización completa se clasifican según el tipo de inicio. iOS no le indica a una aplicación si un inicio es [frío o caliente][1], por lo que el SDK de iOS utiliza una heurística. Compara el proceso actual de la aplicación con el proceso anterior de la aplicación que ejecutó el SDK, incluidos los procesos que iOS inició en segundo plano:
- Inicio en frío: El SDK etiqueta un inicio como inicio en frío cuando no tiene un estado guardado de un inicio anterior (por ejemplo, en el primer inicio después de una instalación), cuando la versión de la aplicación cambió, cuando el dispositivo se reinició desde que comenzó ese proceso anterior, o cuando han pasado más de 7 días desde que comenzó. Los 7 días se miden desde el inicio del proceso anterior de la aplicación, no desde la última vez que el usuario utilizó la aplicación.
- Inicio en caliente: El SDK etiqueta todos los demás inicios de un nuevo proceso de la aplicación como inicios en caliente. Esto incluye los inicios después de que el usuario cierra la aplicación a la fuerza, después de que iOS termina la aplicación en segundo plano y después de un bloqueo. Apple también considera que un inicio es en frío cuando iOS ha eliminado de la memoria el código y los frameworks de la aplicación, por ejemplo, después de que el usuario jugó un juego que consume mucha memoria. El SDK no puede detectar esto, por lo que estos inicios se etiquetan como inicios en caliente.

Tanto los inicios en frío como en caliente pueden estar [precalentados][2], lo cual es una optimización específica de iOS a partir de iOS 15. En este escenario, el sistema prepara proactivamente el proceso de la aplicación en segundo plano para mejorar los tiempos de inicio futuros. El precalentamiento generalmente ocurre cuando:
- El dispositivo se ha reiniciado recientemente.
- El sistema predice que es probable que el usuario abra la aplicación pronto.
- El sistema operativo está ejecutando rutinas de optimización en segundo plano.

Para los inicios precalentados, el SDK mide el tiempo hasta la visualización inicial desde que se carga el SDK, no desde el inicio del proceso. Las duraciones de los inicios precalentados no son directamente comparables con las de otros inicios, así que filtre por `@vital.is_prewarmed` cuando compare las duraciones de inicio.

## Seguimiento automatizado {% #automated-tracking %}

El SDK de iOS mide automáticamente el tiempo hasta la visualización inicial (TTID) para la vista `ApplicationLaunch`. No se requiere configuración para TTID. El TTID puede perfilarse opcionalmente utilizando el [perfilador de iOS][3].

El SDK descarta el TTID si el primer fotograma se renderiza más de 60 segundos después del inicio, y no recopila el TTID para inicios en segundo plano.

**Nota**: En macOS, el tiempo hasta la visualización inicial finaliza cuando la primera ventana de la aplicación es visible, después de que se dibuja por primera vez. Cualquier ventana cuenta, incluida la ventana de un elemento de la barra de menús, incluso cuando otras ventanas la cubren. Si el SDK se inicia después de que aparece la primera ventana, el SDK registra el TTID en la siguiente actualización de esa ventana, así que inicialice el SDK lo antes posible.

Los inicios en macOS no se precalientan, y cada inicio cuenta como un inicio de usuario. La generación de perfiles de TTID no está disponible en macOS.

## Seguimiento manual {% #manual-tracking %}

Cada aplicación define "completamente dibujado" de manera diferente, por lo que el SDK no mide automáticamente el tiempo hasta la visualización completa (TTFD). Llame a `RUMMonitor.shared().reportAppFullyDisplayed()` cuando su aplicación alcance ese estado:

```swift
@MainActor
class HomeViewController: UIViewController {
    override func viewDidLoad() {
        super.viewDidLoad()
        Task { await loadData() }
    }

    private func loadData() async {
        let url = URL(string: "https://api.example.com/data")!
        do {
            let (data, _) = try await URLSession.shared.data(from: url)
            updateUI(with: data)
        } catch {
            // Handle the error if needed
        }

        // Mark the app as fully displayed
        RUMMonitor.shared().reportAppFullyDisplayed()
    }
}
```

Envíe la señal solo después de que la interfaz de usuario se haya actualizado con el contenido recibido o de que se haya gestionado el error. Solo cuenta la primera llamada, y el SDK ignora las llamadas realizadas más de 90 segundos después del inicio.

{% alert level="danger" %}
Si el tiempo hasta la visualización completa no está definido, el SDK de iOS solo recopila el tiempo hasta la visualización inicial.
{% /alert %}

## Explorar datos de inicio de la aplicación {% #explore-application-launch-data %}

### RUM Summary {% #rum-summary %}

El tiempo hasta la visualización inicial y el tiempo hasta la visualización completa se presentan en {% ui %}RUM Summary{% /ui %}, en {% ui %}Mobile Performance{% /ui %}. El {% ui %}Mobile Performance Dashboard{% /ui %} independiente también contiene visualizaciones de distribución para el tiempo hasta la visualización inicial y el tiempo hasta la visualización completa.

{% img src="real_user_monitoring/ios/ios-rum-summary-app-launch.png" alt="iOS RUM Summary" style="width:90%;" /%}

### Eventos vitales {% #vital-events %}

El tiempo hasta la visualización inicial y el tiempo hasta la visualización completa se presentan como eventos vitales en la sesión de RUM. También se encuentran en la primera vista después de la vista `ApplicationLaunch`. TTID y TTFD se capturan como máximo una vez por proceso de aplicación, cuando el usuario inicia la aplicación o abre una aplicación precalentada. Regresar a una aplicación que todavía se está ejecutando en segundo plano no produce TTID ni TTFD, y tampoco lo hace un proceso que iOS inicia en segundo plano, como para obtener datos en segundo plano.

{% img src="real_user_monitoring/ios/ios-app-launch-session.png" alt="Panel lateral de sesión de iOS " style="width:90%;" /%}

El TTID y el TTFD se pueden consultar en {% ui %}RUM Sessions Explorer{% /ui %} utilizando los siguientes atributos en el tipo de evento vital:
- `@vital.type:app_launch`
- `@vital.name:time_to_initial_display` o `@vital.name:time_to_full_display`

Cada panel lateral de TTID y TTFD contiene una visualización de distribución, una indicación de si el inicio fue en frío o en caliente, y una cascada de eventos.

{% img src="real_user_monitoring/ios/ios-ttid-vital.png" alt="Evento vital de tiempo hasta la visualización inicial" style="width:90%;" /%}

### Métricas {% #metrics %}

El tiempo hasta la visualización inicial y el tiempo hasta la visualización completa se calculan como métricas:
- `rum.measure.app.startup_to_initial_display`, que representa el tiempo hasta la visualización inicial
- `rum.measure.app.startup_to_full_display`, que representa el tiempo hasta la visualización completa

Estas métricas contienen atributos para especificar el tipo de inicio para un monitoreo preciso:
- `@vital.startup_type`
- `@vital.is_prewarmed`

{% alert level="danger" %}
La métrica `rum.measure.app.startup_to_full_display` no se calcula si el tiempo hasta la visualización completa no está definido.
{% /alert %}

[1]: https://developer.apple.com/documentation/xcode/reducing-your-app-s-launch-time
[2]: https://developer.apple.com/documentation/uikit/about-the-app-launch-sequence
[3]: /es/real_user_monitoring/enrich_rum_data/collect_frontend_profiles/?platform=ios
