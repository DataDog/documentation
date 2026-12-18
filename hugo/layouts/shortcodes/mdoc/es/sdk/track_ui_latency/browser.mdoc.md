
## Core Web Vitals {% #event-timings-and-core-web-vitals %}

{% alert level="danger" %}
La telemetría de Core Web Vitals de Datadog está disponible a partir del paquete [@datadog/browser-rum](https://github.com/DataDog/browser-sdk) v2.2.0+.
{% /alert %}

El SDK de navegador recopila automáticamente [Core Web Vitals](https://web.dev/vitals/) (Largest Contentful Paint, Interaction to Next Paint y Cumulative Layout Shift) para cada vista. No se requiere configuración. Se trata de un conjunto de tres KPI diseñados para monitorear la experiencia del usuario de un sitio, centrándose en el rendimiento de carga, la interactividad y la estabilidad visual. Cada KPI viene con una guía sobre el rango de valores que se traducen en una buena experiencia de usuario. Datadog recomienda monitorear el percentil 75 para estos KPI.

- LCP y FCP no se recopilan para páginas que comienzan ocultas (por ejemplo, abiertas en una pestaña en segundo plano). Para obtener más información sobre cuándo se informa cada métrica vital y cómo solucionar problemas de un valor faltante, consulte [Cuándo se recopila cada Core Web Vital](#when-each-core-web-vital-is-collected).
- La telemetría recopilada de las vistas de página de sus usuarios reales puede diferir de la calculada para las páginas cargadas en un entorno fijo y controlado, como una [prueba de navegador sintética](/synthetics/browser_tests/). Synthetic Monitoring muestra Largest Contentful Paint y Cumulative Layout Shift como telemetría de laboratorio, no como telemetría real.

| Punto de datos | Enfoque | Descripción | Valor objetivo |
|---|---|---|---|
| [Largest Contentful Paint](https://web.dev/lcp/) | Rendimiento de carga | Momento en la línea de tiempo de carga de la página en el que se renderiza el objeto DOM más grande en el viewport (es decir, visible en la pantalla). | <2.5s |
| [Interaction To Next Paint](https://web.dev/inp/) | Interactividad | Duración más larga entre la interacción de un usuario con la página y el siguiente renderizado (paint). Requiere RUM SDK v5.1.0. | <200ms |
| [Cumulative Layout Shift](https://web.dev/cls/) | Estabilidad visual | Cuantifica el movimiento inesperado de la página debido a contenido cargado dinámicamente (por ejemplo, anuncios de terceros), donde 0 significa que no ocurren desplazamientos. | <0.1 |

### Elementos objetivo de Core Web Vitals {% #core-web-vitals-target-elements %}

Identificar qué elemento activó un KPI alto de Core Web Vitals es el primer paso para comprender la causa raíz y poder mejorar el rendimiento. RUM reporta el elemento que está asociado con cada instancia de Core Web Vital:

- Para Largest Contentful Paint, RUM reporta el selector CSS del elemento correspondiente al renderizado del contenido más grande.
- Para Interaction to Next Paint, RUM reporta el selector CSS del elemento asociado con la interacción más prolongada hasta el siguiente renderizado.
- Para First Input Delay, RUM reporta el selector CSS del primer elemento con el que interactuó el usuario.
- Para Cumulative Layout Shift, RUM reporta el selector CSS del elemento que más se desplazó y que contribuyó al CLS.

### Cuándo se recopila cada Core Web Vital {% #when-each-core-web-vital-is-collected %}

El SDK de navegador de RUM reporta cada Core Web Vital bajo diferentes condiciones. Si falta una métrica en un evento de vista, lo más probable es que el SDK no haya capturado un valor para ella.

- **Largest Contentful Paint**: Se reporta solo en la vista inicial. Se captura cuando la entrada `largest-contentful-paint` PerformanceObserver se activa antes de que la página se oculte y antes de la primera interacción del usuario. No se reporta si la página comienza oculta, si el usuario interactúa antes de que llegue cualquier entrada LCP, o después de un límite de 10 minutos. Consulte [LCP: Diferencias entre la métrica y la API](https://web.dev/articles/lcp#differences-metric-api) para la definición original.
- **Interaction to Next Paint**: Se reporta en cada vista, incluidos los cambios de ruta de SPA. Requiere al menos una interacción del usuario durante el tiempo de vida de la vista (consulte [INP en web.dev](https://web.dev/articles/inp)). Si el usuario nunca interactúa, no se emite ningún valor de INP. Requiere compatibilidad del navegador para el tipo de entrada `event` PerformanceObserver y `PerformanceEventTiming.interactionId`. Si no es compatible, no se emite ningún valor de INP.
- **Cumulative Layout Shift**: Se reporta en cada vista, incluidos los cambios de ruta de SPA. Requiere compatibilidad del navegador con el tipo de entrada [`layout-shift` PerformanceObserver](https://web.dev/articles/cls). El SDK también depende de `WeakRef` internamente; si falta alguno, no se emite ningún valor de CLS.
- **First Contentful Paint**: Se informa solo en la vista inicial (consulte [FCP en web.dev](https://web.dev/articles/fcp)). Se captura cuando la entrada se activa antes de que la página se oculte. El SDK aplica un límite de 10 minutos por vista.

**Nota**: Informar CLS e INP en cada vista, incluidos los cambios de ruta de SPA, es intencional. Esto sigue el [experimento Soft Navigations API](https://developer.chrome.com/docs/web-platform/soft-navigations) de Chrome, que extiende estas métricas más allá de la carga inicial de la página. LCP y FCP utilizan la definición estándar de carga de página y se informan solo en la vista inicial.

Los valores se capturan hasta que la página pasa a segundo plano; no se descartan si se oculta más tarde. Una página que está oculta al inicio de la vista (por ejemplo, abierta en una pestaña en segundo plano) no emite LCP ni FCP.

### Solución de problemas de Core Web Vitals faltantes {% #troubleshooting-missing-core-web-vitals %}

Si falta un Core Web Vital en una vista en [RUM Explorer](/real_user_monitoring/investigate_problems/explore_retained_data/), verifique lo siguiente:

| Síntoma | Causa probable |
|---|---|
| INP faltante en una vista | El usuario no interactuó con la página durante esta vista; el navegador no es compatible con INP; o la vista terminó antes de cualquier interacción. |
| LCP o FCP faltante en una vista | La página se abrió en una pestaña en segundo plano o en una ventana oculta; la entrada tardó más de 10 minutos en activarse; o esta es una vista de cambio de ruta de SPA (LCP y FCP se informan solo en la vista inicial). |
| CLS faltante en una vista | El navegador no es compatible con el tipo de entrada `layout-shift` PerformanceObserver o carece de `WeakRef`. |
| Cualquier métrica vital por debajo del umbral esperado | Verifique que la versión `@datadog/browser-rum` cargada cumpla con los requisitos de [Core Web Vitals](#event-timings-and-core-web-vitals). |

Para verificar que el SDK esté recopilando métricas vitales:

1. Abra las herramientas de desarrollador de su navegador y ejecute `window.DD_RUM.getInternalContext()` para confirmar que el SDK se cargó.
2. En la pestaña {% ui %}Network{% /ui %}, busque los eventos de vista que se envían a la ingesta de Datadog.
3. En el [RUM Explorer](/real_user_monitoring/investigate_problems/explore_retained_data/), abra el evento de vista en cuestión y confirme que tiene los atributos `@view.*` esperados.

### Diagnostique Core Web Vitals con subpartes {% #diagnose-core-web-vitals-with-subparts %}

Largest Contentful Paint e Interaction to Next Paint se desglosan en subpartes, cada una de las cuales aísla una fase específica de la métrica. Utilice los datos de las subpartes para identificar qué fase contribuye más a un LCP o INP lento.

#### Subpartes de Largest Contentful Paint {% #largest-contentful-paint-subparts %}

{% alert level="info" %}
Estos atributos requieren la versión 6.32.0 o posterior del SDK de navegador.
{% /alert %}

LCP se desglosa en cuatro fases. Time to First Byte se recopila por separado como `view.first_byte`. Las tres subpartes restantes se recopilan bajo `view.performance.lcp.sub_parts`:

| Fase | Atributo | Descripción |
|---|---|---|
| Time to First Byte | `view.first_byte` | Tiempo hasta que el navegador recibe el primer byte de la respuesta HTML, incluyendo el tiempo de respuesta del servidor, la latencia de la CDN y el tiempo de redirección. |
| Retraso de carga del recurso | `view.performance.lcp.sub_parts.load_delay` | Tiempo entre el TTFB y el inicio de la carga del recurso LCP. Refleja sugerencias de prioridad, precargas y recursos que bloquean la renderización. `0` cuando el elemento LCP no requiere un recurso. |
| Tiempo de carga del recurso | `view.performance.lcp.sub_parts.load_time` | Tiempo para cargar el recurso LCP, afectado por el formato de imagen, la compresión y las condiciones de la red. `0` cuando el elemento LCP no requiere un recurso. |
| Retraso de renderización | `view.performance.lcp.sub_parts.render_delay` | Tiempo entre que el recurso LCP termina de cargarse y el elemento LCP se pinta. Los valores altos indican tareas largas o JavaScript o CSS bloqueante. |

#### Subpartes de Interaction to Next Paint {% #interaction-to-next-paint-subparts %}

{% alert level="info" %}
Estos atributos requieren Browser SDK v6.33.0 o una versión posterior.
{% /alert %}

INP se divide en tres fases, recopiladas bajo `view.performance.inp.sub_parts`:

| Fase | Atributo | Descripción |
|---|---|---|
| Retraso de entrada | `view.performance.inp.sub_parts.input_delay` | Tiempo desde la entrada del usuario hasta que el controlador de eventos comienza a ejecutarse. Los valores altos indican contención del hilo principal y tareas largas. |
| Duración del procesamiento | `view.performance.inp.sub_parts.processing_duration` | Duración de la ejecución del controlador de eventos. Los valores altos indican un trabajo del controlador complejo o sincrónico. |
| Retraso de presentación | `view.performance.inp.sub_parts.presentation_delay` | Tiempo que tardó el navegador en renderizar el siguiente fotograma. Los valores altos indican operaciones costosas de estilo, diseño, pintura o composite. |

## Tiempo de carga de la vista {% #view-loading-time %}

El SDK calcula automáticamente `view.loading_time` observando las solicitudes de red y las mutaciones del DOM.

### Cómo se calcula el tiempo de carga {% #how-loading-time-is-calculated %}

Para aplicaciones de una sola página (SPA), RUM Browser SDK diferencia entre la navegación `initial_load` y `route_change` con el atributo `loading_type`. Si una interacción en su página web conduce a una URL diferente sin una actualización completa de la página, RUM SDK inicia un nuevo evento de vista con `loading_type:route_change`. RUM rastrea los cambios de URL mediante la [History API](https://developer.mozilla.org/en-US/docs/Web/API/History). El KPI `loading_time` funciona tanto para la navegación `initial_load` como para la `route_change`:

- **Carga inicial**: el tiempo de carga es igual a _la mayor de las siguientes duraciones_:
  - La diferencia entre `navigationStart` y `loadEventEnd`, o
  - La diferencia entre `navigationStart` y la primera vez que la página no tiene actividad. Consulte [Cómo se calcula la actividad de la página](#how-page-activity-is-calculated) para obtener más detalles.
- **Cambio de ruta de SPA**: el tiempo de carga es igual a la diferencia entre el cambio de URL y la primera vez que la página no tiene actividad. Consulte [Cómo se calcula la actividad de la página](#how-page-activity-is-calculated) para obtener más detalles.

### Establecer manualmente el tiempo de carga {% #manually-set-the-loading-time %}

Si el cálculo automático no refleja con precisión cuándo terminó de cargarse la vista, establezca manualmente el tiempo de carga con `setViewLoadingTime`. Llame a este método cuando su vista esté completamente cargada y se muestre al usuario. El tiempo de carga se calcula como el tiempo transcurrido desde que comenzó la vista actual:

```javascript
window.DD_RUM.setViewLoadingTime()
```

Cada llamada reemplaza cualquier valor establecido previamente (la última llamada gana) y detiene la detección automática para esa vista. Después de enviar el tiempo de carga, este es accesible como `@view.loading_time` y es visible en la interfaz de usuario de RUM.

### Cómo se calcula la actividad de la página {% #how-page-activity-is-calculated %}

RUM Browser SDK rastrea la actividad de la página para estimar el tiempo hasta que la interfaz vuelva a estar estable. Se considera que la página tiene actividad cuando:

Hay solicitudes - `xhr` o `fetch` en curso.
- El navegador emite entradas de temporización de recursos de rendimiento (finalización de carga de JS, CSS, etc.).
- El navegador emite mutaciones del DOM.

Se considera que la actividad de la página ha finalizado cuando no ha tenido ninguna actividad durante 100ms. **Nota**: Solo se toma en cuenta la actividad que ocurre después de la inicialización del SDK.

**Advertencias**: El criterio de 100ms desde la última solicitud o mutación del DOM podría no ser una determinación precisa de la actividad en los siguientes escenarios:

- La aplicación recopila análisis enviando solicitudes a una API periódicamente o después de cada clic.
- La aplicación utiliza técnicas de "[comet](https://en.wikipedia.org/wiki/Comet_(programming))" (es decir, streaming o long polling), y la solicitud permanece en espera por un tiempo indefinido.

Para mejorar la precisión de la determinación de la actividad en estos casos, configure `excludedActivityUrls` durante la inicialización del SDK con una lista de recursos que RUM Browser SDK debe excluir al calcular la actividad de la página:

```javascript
window.DD_RUM.init({
    ...
    excludedActivityUrls: [
        // Exclude exact URLs
        'https://third-party-analytics-provider.com/endpoint',

        // Exclude any URL ending with /comet
        /\/comet$/,

        // Exclude any URLs for which the function return true
        (url) => url === 'https://third-party-analytics-provider.com/endpoint',
    ]
})
```

También puede ignorar mutaciones específicas del DOM marcando un elemento (o uno de sus ancestros) con el atributo `data-dd-excluded-activity-mutations`. Esto es útil para elementos que se actualizan constantemente pero no indican una inestabilidad real de la interfaz de usuario, como indicadores de carga, barras de progreso o relojes en tiempo real.

```html
<div id="loading-spinner" data-dd-excluded-activity-mutations>
  <svg> ... </svg>
</div>
```

### Navegación SPA con hash {% #hash-spa-navigation %}

RUM SDK monitorea automáticamente los frameworks que dependen de la navegación por hash (`#`). El SDK observa `HashChangeEvent` y emite una nueva vista. Los eventos provenientes de una etiqueta de anclaje HTML que no afectan el contexto de la vista actual se ignoran.

## Métricas vitales y tiempos personalizados {% #custom-vitals-and-timings %}

### Mida el rendimiento a nivel de componente con métricas vitales personalizadas {% #measure-component-level-performance-with-custom-vitals %}

Use la API `customVital` para medir el rendimiento de su aplicación a nivel de componente. Por ejemplo, puede medir cuánto tiempo tarda en renderizarse una parte de su página o en responder un componente a una interacción del usuario. **Nota**: Los nombres de las métricas vitales personalizadas deben contener solo letras, dígitos o los caracteres `- _ . @ $`.

Inicie una medición de duración llamando a `startDurationVital` y detenga una medición con `stopDurationVital`:

```javascript
window.DD_RUM.startDurationVital("dropdownRendering")
window.DD_RUM.stopDurationVital("dropdownRendering")
```

Después de llamar al método `stopDurationVital`, la duración de la métrica vital personalizada se envía a Datadog y se puede consultar usando `@vital.name:dropdownRendering`. También puede filtrar por duración, por ejemplo con `@vital.duration:>10`.

Use la referencia devuelta por `startDurationVital` y especifique una cadena `description` para diferenciar entre instancias de la misma métrica vital personalizada en varias páginas. Por ejemplo, para rastrear la duración de `dropdownRendering` en la página `login`:

```javascript
const reference = window.DD_RUM.startDurationVital("dropdownRendering", { description: "login" })
window.DD_RUM.stopDurationVital(reference)
```

Este código agrupa por `@vital.description` para que pueda rastrear el comportamiento de renderizado del mismo componente en diferentes páginas. También puede agregar contexto a su métrica vital personalizada usando la propiedad `context`:

```javascript
window.DD_RUM.startDurationVital("dropdownRendering", {context: { clientId: "xxx" }})
window.DD_RUM.stopDurationVital("dropdownRendering")
```

Para reportar una duración en una sola llamada, use `addDurationVital`:

```javascript
window.DD_RUM.addDurationVital("dropdownRendering", {startTime: 1707755888000, duration: 10000})
```

**Nota**: El parámetro `startTime` espera una marca de tiempo UNIX en milisegundos (el número de milisegundos desde el 1 de enero de 1970).

### Rastree tiempos de rendimiento adicionales {% #track-additional-performance-timings %}

Además del tiempo de rendimiento predeterminado de RUM, puede medir con mayor flexibilidad en qué emplea su tiempo la aplicación. La API `addTiming` proporciona una forma de agregar tiempo de rendimiento adicional. Para agregar una marca de tiempo relativa al inicio de la vista actual (como cuando aparece una imagen principal), use `addTiming`:

```javascript
window.DD_RUM.addTiming('hero_image')
```

Por ejemplo, usando un controlador `onload` de HTML:

```html
<html>
  <body>
    <img onload="window.DD_RUM.addTiming('hero_image')" src="/path/to/img.png" />
  </body>
</html>
```

O cuando los usuarios se desplazan por primera vez:

```javascript
document.addEventListener("scroll", function handler() {
    // Remove the event listener so that it only triggers once
    document.removeEventListener("scroll", handler);
    window.DD_RUM.addTiming('first_scroll');
});
```

Después de enviar la temporización, esta es accesible en nanosegundos como `@view.custom_timings.<timing_name>`, por ejemplo: `@view.custom_timings.first_scroll`. Debe [crear una medida](/real_user_monitoring/investigate_problems/explore_retained_data/search/#setup-facets-and-measures) antes de crear una visualización en el RUM Explorer o en sus paneles.

Para aplicaciones de una sola página, la API `addTiming` emite una temporización relativa al inicio de la vista RUM actual. Por ejemplo, si un usuario llega a su aplicación (carga inicial), luego va a una página diferente después de 5 segundos (cambio de ruta) y finalmente activa `addTiming` después de 8 segundos, la temporización es igual a `8-5 = 3` segundos.

Si está utilizando una configuración asíncrona, puede proporcionar su propia temporización (como una marca de tiempo UNIX) como segundo parámetro:

```javascript
document.addEventListener("scroll", function handler() {
    // Remove the event listener so that it only triggers once
    document.removeEventListener("scroll", handler);

    const timing = Date.now()
    window.DD_RUM.onReady(function() {
      window.DD_RUM.addTiming('first_scroll', timing);
    });
});
```

## Toda la telemetría de rendimiento {% #all-performance-telemetry %}

| Atributo | Tipo | Descripción |
|---|---|---|
| `view.time_spent` | número (ns) | Tiempo transcurrido en la vista actual. |
| `view.first_byte` | número (ns) | Tiempo transcurrido hasta que se ha recibido el primer byte de la vista. |
| `view.largest_contentful_paint` | número (ns) | El momento en la línea de tiempo de carga de la página en el que el objeto DOM más grande de la ventana gráfica se renderiza y es visible en pantalla. |
| `view.largest_contentful_paint_target_selector` | cadena (selector CSS) | Selector CSS del elemento correspondiente al renderizado del contenido más grande. |
| `view.first_input_delay` | número (ns) | Tiempo transcurrido entre la primera interacción de un usuario con la página y la respuesta del navegador. |
| `view.first_input_delay_target_selector` | cadena (selector CSS) | Selector CSS del primer elemento con el que interactuó el usuario. |
| `view.interaction_to_next_paint` | número (ns) | Duración más larga entre la interacción de un usuario con la página y el siguiente renderizado. |
| `view.interaction_to_next_paint_target_selector` | cadena (selector CSS) | Selector CSS del elemento asociado con la interacción más larga hasta el siguiente renderizado. |
| `view.cumulative_layout_shift` | número | Cuantifica el movimiento inesperado de la página debido a contenido cargado dinámicamente (por ejemplo, anuncios de terceros), donde 0 significa que no hay desplazamientos. |
| `view.cumulative_layout_shift_target_selector` | cadena (selector CSS) | Selector CSS del elemento que más se desplazó y que contribuye al CLS de la página. |
| `view.loading_time` | número (ns) | Tiempo hasta que la página está lista y no ocurre ninguna solicitud de red ni mutación del DOM. Para obtener más información, consulte [Tiempo de carga de la vista](#view-loading-time). |
| `view.first_contentful_paint` | número (ns) | Momento en el que el navegador renderiza por primera vez cualquier texto, imagen (incluidas las imágenes de fondo), lienzo no blanco o SVG. Para obtener más información sobre el renderizado del navegador, consulte la [definición del W3C](https://www.w3.org/TR/paint-timing/#sec-terminology). |
| `view.dom_interactive` | número (ns) | El momento en el que el analizador termina su trabajo en el documento principal. Para obtener más información, consulte la [documentación de MDN](https://developer.mozilla.org/en-US/docs/Web/API/PerformanceTiming/domInteractive). |
| `view.dom_content_loaded` | número (ns) | Evento que se dispara cuando el documento HTML inicial está completamente cargado y analizado, sin esperar a que terminen de cargarse las hojas de estilo, las imágenes y los subcuadros que no bloquean el renderizado. Para obtener más información, consulte la [documentación de MDN](https://developer.mozilla.org/en-US/docs/Web/API/Document/DOMContentLoaded_event). |
| `view.dom_complete` | número (ns) | La página y todos los subrecursos están listos. Para el usuario, el indicador de carga ha dejado de girar. Para obtener más información, consulte la [documentación de MDN](https://developer.mozilla.org/en-US/docs/Web/API/Window/DOMContentLoaded_event). |
| `view.load_event` | número (ns) | Evento activado cuando la página está completamente cargada. Por lo general, sirve como disparador de lógica de aplicación adicional. Para obtener más información, consulte la [documentación de MDN](https://developer.mozilla.org/en-US/docs/Web/API/Window/load_event). |
| `view.error.count` | número | Recuento de todos los errores recopilados para esta vista. |
| `view.long_task.count` | número | Recuento de todas las tareas largas recopiladas para esta vista. |
| `view.resource.count` | número | Recuento de todos los recursos recopilados para esta vista. |
| `view.action.count` | número | Recuento de todas las acciones recopiladas para esta vista. |
