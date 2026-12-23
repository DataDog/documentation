RUM recopila tres tipos de señales de frustración:

Clics de rabia
: Un usuario hace clic en un elemento más de tres veces en una ventana deslizante de un segundo.

Clics muertos
: Un usuario hace clic en un elemento estático que no produce ninguna acción en la página.

Clics de error
: Un usuario hace clic en un elemento justo antes de que ocurra un error de JavaScript.

## Requisitos {% #requirements %}

Las señales de frustración requieren la versión 4.14.0 o superior del SDK de RUM para navegador.

Para comenzar a recopilar señales de frustración, agregue lo siguiente a su configuración del SDK:

{% collapse-content title="Versión más reciente" level="h4" expanded=true %}

```javascript
window.DD_RUM.init({
  trackUserInteractions: true,
})
```

{% /collapse-content %}

{% collapse-content title="Antes de la v5.0.0" level="h4" expanded=false %}

```javascript
window.DD_RUM.init({
  trackUserInteractions: true,
  trackFrustrations: true
})
```

Las señales de frustración requieren acciones. Habilitar `trackFrustrations` habilita automáticamente `trackUserInteractions`.

{% /collapse-content %}

Al habilitar las señales de frustración, Datadog recopila los tres tipos de señales de forma predeterminada.

## Uso {% #usage %}

Las señales de frustración aparecen como puntos de datos de alto nivel que representan fuentes de frustración del usuario en la página [{% ui %}RUM Applications{% /ui %}][1]. Para mostrar una lista de conteos de frustración en [RUM Explorer][2], haga clic en el botón {% ui %}Options{% /ui %} y agregue una columna para `@session.frustration.count`.

### Lista de aplicaciones {% #application-list %}

Pase el cursor sobre la lista de sesiones del navegador y haga clic en una sesión para observar el comportamiento de clic frustrado de un usuario. O bien, haga clic en {% ui %}Frustrated Sessions{% /ui %} para acceder a las sesiones con una señal de frustración.

### Explore el panel de señales de frustración {% #explore-the-frustration-signals-dashboard %}

El panel {% ui %}Frustration Signals{% /ui %} ofrece una visión general de los niveles de frustración en toda su aplicación y muestra información como los usuarios más frustrados y las páginas con la mayor cantidad de señales de frustración.

Puede clonar este Dashboard y personalizarlo para que se ajuste a sus necesidades. Para obtener más información, consulte [Dashboard de señales de frustración][3].

### Buscar señales de frustración {% #search-for-frustration-signals %}

Busque en todos los datos recopilados por RUM en el [RUM Explorer][4] para identificar tendencias en las señales de frustración, analizar patrones con mayor contexto o exportarlos a [Dashboards][5] y [Monitors][6].

Ingrese una faceta en la consulta de búsqueda para comenzar su búsqueda. Los campos de búsqueda disponibles incluyen:

Tipo de frustración
: Encuentre acciones con señales de frustración. Por ejemplo, si desea ver cualquier acción que haya tenido un clic de rabia, agregue `action.frustration.type:rage_click` a la consulta de búsqueda.

Conteo de frustración
: Encuentre sesiones y visualizaciones donde ocurrió alguna señal de frustración. Por ejemplo, si desea encontrar sesiones de usuario o visualizaciones con al menos una señal de frustración, agregue `@session.frustration.count:>=1` o `@view.frustration.count:>=1` a la consulta de búsqueda.

#### Sesiones {% #sessions %}

Haga clic en una sesión con un valor en la columna {% ui %}Frustration Count{% /ui %} para examinar la frustración del usuario detectada. Puede ver el tipo de señal (`rage click`, `dead click` o `error click`) y la línea de tiempo del evento, que muestra lo que ocurrió durante la sesión.

#### Visualizaciones {% #views %}

Haga clic en una visualización para identificar si un usuario estuvo frustrado en una página específica con la etiqueta `frustration detected`.

{% img src="real_user_monitoring/frustration_signals/frustration_signals_in_performance_tab.png" alt="Frustration Signals Actions en el menú desplegable Eventos del gráfico de cascada de rendimiento" /%}

La cascada de rendimiento muestra las acciones que contienen señales de frustración.

{% img src="real_user_monitoring/frustration_signals/actions_frustration_signal.png" alt="Señales de frustración detectadas como una acción" /%}

#### Actions {% #actions %}

La pestaña {% ui %}Actions{% /ui %} muestra la etiqueta `frustration detected` si la acción seleccionada contiene una señal de frustración.

Si ocurren múltiples señales de frustración en una acción, se muestran en {% ui %}What Happened{% /ui %} en el panel de acciones.

{% img src="real_user_monitoring/frustration_signals/actions_panel_multiple_frustration_signals.png" alt="Múltiples tipos de señales de frustración detectados en la acción en What Happened" /%}

#### Errors {% #errors %}

Haga clic en un error en la pestaña {% ui %}Errors{% /ui %} para abrir un panel lateral con los detalles del error. Puede ver si ocurrió una señal de frustración.

{% img src="real_user_monitoring/frustration_signals/errors_tab.png" alt="Pestaña Errors en el panel lateral de Actions" /%}

## Observe las señales de frustración en Session Replay {% #watch-frustration-signals-in-session-replay %}

En [Session Replay][7], puede observar una réplica similar a un video de la actividad real del usuario. Las reproducciones proporcionan evidencia en video de las acciones que realizan los usuarios cuando muestran signos de frustración.

La línea de tiempo de Session Replay enumera los eventos que ocurren en orden cronológico. Pase el cursor sobre un evento para moverse a ese punto en el tiempo en la reproducción: por ejemplo, cuando ocurrió un clic muerto.

{% img src="real_user_monitoring/frustration_signals/session_replay_frustration_signals.png" alt="Las señales de frustración aparecen en una grabación del navegador" /%}

Para obtener más información, consulte la [documentación de Session Replay][8].

## Crear alertas para señales de frustración {% #create-alerts-for-frustration-signals %}

Puede crear Monitors y configurar alertas sobre señales de frustración para notificarle a usted o a su equipo si ocurre alguna señal de frustración en una página importante de su aplicación.

Por ejemplo, para configurar una alerta que le notifique si ocurre alguna señal de frustración en una página específica:

{% img src="real_user_monitoring/frustration_signals/rum_monitor_frustration_count.png" alt="Crear un RUM Monitor que envíe alertas según la cantidad de señales de frustración" /%}

Para obtener más información, consulte la [Real User Monitoring Monitor documentation][9].

## Solución de problemas {% #troubleshooting %}

### Los rage clicks no se crean cuando un usuario presiona una tecla (como Delete) en el teclado {% #rage-clicks-are-not-being-created-when-a-user-presses-a-key-like-delete-on-the-keyboard %}

Las señales de frustración se generan a partir de clics del mouse, no de pulsaciones de teclado.

### El panel lateral no muestra que una sesión tenga una cantidad de señales de frustración diferente de la que aparece en la línea de tiempo de eventos {% #the-side-panel-does-not-show-that-a-session-has-a-different-number-of-frustration-signals-than-in-the-event-timeline %}

Si una sesión está activa, está obteniendo información y puede hacer que los banners reflejen un número diferente al de la línea de tiempo.

{% alert level="danger" %}
Para enviar comentarios o solicitar una función, comuníquese con [Soporte de Datadog][10].
{% /alert %}

[1]: https://app.datadoghq.com/rum/list
[2]: /es/real_user_monitoring/investigate_problems/explore_retained_data/
[3]: /es/real_user_monitoring/administer_and_extend_rum/dashboards/usage#frustration-signals
[4]: https://app.datadoghq.com/rum/explorer
[5]: /es/dashboards/
[6]: /es/monitors/
[7]: https://app.datadoghq.com/rum/replay/sessions/
[8]: /es/session_replay/
[9]: /es/monitors/types/real_user_monitoring/
[10]: /es/help/
