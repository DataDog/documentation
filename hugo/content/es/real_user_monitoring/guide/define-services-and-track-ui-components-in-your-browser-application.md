---
description: Organice aplicaciones de navegador grandes definiendo servicios y rastreando
  componentes de la interfaz de usuario para mejorar la asignación de responsabilidades
  entre los equipos y la resolución de problemas.
disable_toc: false
further_reading:
- link: /real_user_monitoring/application_monitoring/browser/
  tag: Documentación
  text: Supervisión de navegador de RUM
title: Defina servicios y rastree componentes de la interfaz de usuario en su aplicación
  de navegador
---
## Descripción general {#overview}

RUM captura eventos de sus aplicaciones de navegador y le permite explorarlos para solucionar problemas de páginas lentas y errores de código, o para analizar el uso de la aplicación. Todos los eventos capturados están disponibles en [RUM Explorer][1] para realizar consultas, crear paneles y configurar alertas.

Si su aplicación de navegador es grande, es probable que haya sido creada por múltiples equipos de desarrollo web. Cada equipo tiene un área de responsabilidad en la que se enfoca al solucionar errores o problemas de lentitud, o al analizar el uso.

Esta guía describe cómo definir una aplicación en RUM. Además, cubre casos de uso comunes en aplicaciones grandes donde los equipos de desarrollo web pueden requerir visibilidad sobre el estado y el uso de su área de responsabilidad.

## Cree una aplicación RUM {#create-a-rum-application}

El primer paso para rastrear y analizar su aplicación de navegador es [crear una aplicación RUM][2]. Una aplicación RUM representa una aplicación de navegador disponible en un dominio determinado que ofrece la experiencia que los clientes percibirían como un sitio web.

## Rastree páginas en su aplicación de navegador {#track-pages-in-your-browser-application}

Ya sea que su aplicación de navegador sea una aplicación de una sola página o una que utilice renderizado del lado del servidor, el SDK de RUM para navegador rastrea automáticamente los cambios de ruta y crea un evento de vista para cada cambio de ruta.

- Una vista tiene una **URL** disponible en `@view.url`, como `https://www.yourwebsite.com/about`.
- Una vista tiene una **ruta** disponible en `@view.url_path`, como `/about`.

Si, por ejemplo, la captura automática de vistas de página por cambio de ruta no proporciona suficiente visibilidad, puede especificar un nombre diferente para sus páginas. Para hacer esto, puede [rastrear vistas manualmente][3] y asignarles a cada una un nombre disponible en `@view.name`, como "About Us".

## Rastree tiempos durante el ciclo de vida de renderizado de sus páginas {#track-timings-during-the-rendering-lifecycle-of-your-pages}

El SDK de navegador rastrea automáticamente un conjunto de tiempos estándar de la industria, Core Web Vitals, tiempos de carga de página [y más][4].

Además, puede rastrear el tiempo que tarda en renderizarse un elemento específico en la página, como una imagen o un componente. Puede realizar un seguimiento de más tiempos capturándolos en el código y luego pegando los valores en sus eventos de vista. Para obtener detalles sobre cómo hacerlo, consulte la documentación sobre [cómo agregar su propia medición de rendimiento][5].

Una vez capturados los tiempos, estarán disponibles como cualquier tiempo recopilado automáticamente. Puede usar los tiempos para hacer lo siguiente:

- Analizar la distribución del tiempo entre las versiones del código en el RUM Explorer
- Investigar posibles valores altos en la [vista de cascada][6]

## Rastree los componentes en las páginas web {#track-components-in-web-pages}

Si su aplicación de navegador utiliza componentes de interfaz de usuario que están presentes en varias páginas de una aplicación y/o en varias aplicaciones, puede usar la instrumentación personalizada para realizar un seguimiento del uso y el tiempo de renderizado de estos componentes en todas las páginas.

[Genere un vital personalizado][7] para realizar un seguimiento del ciclo de vida de los componentes en todas las páginas. Imaginemos que la página `/myorders` y la página `/search` utilizan el componente de cuadro de búsqueda que aparece a continuación.

{{< img src="real_user_monitoring/guide/define-applications-services-components-rum/rum-guide-autofill.jpg" alt="Genere un vital personalizado para realizar un seguimiento del ciclo de vida de los componentes en todas las páginas" style="width:30%;">}}

Puede realizar un seguimiento de los siguientes hitos en el ciclo de vida del componente de búsqueda enviando un vital personalizado cada vez:

- `search_component_render`: El componente de búsqueda se renderiza
- `search_component_input`: El componente de búsqueda recibe información del teclado del usuario
- `search_component_suggestions_display`: El componente de búsqueda muestra sugerencias

El vital personalizado incluye automáticamente atributos para:

- La aplicación RUM en la que se utilizó
- `@view`: La página en la que se renderizó
- `@geo`: Información de geolocalización (si está habilitada)
- `@session`: El identificador de sesión del usuario

Por ejemplo, con la instrumentación personalizada, al vital personalizado se le pueden asignar atributos para:

- El equipo al que pertenece
- El tiempo que tardó en renderizarse
- Contexto adicional como elementos sugeridos

```javascript
window.DD_RUM.startDurationVital('search_component_render', {
    context: {
        'team': 'Team A',
        'suggested_items': ['tomato', 'strawberries']
    }
})
// ... component renders ...
window.DD_RUM.stopDurationVital('search_component_render')
```

El tiempo que tardó en renderizarse se calcula automáticamente y está disponible en `@vital.duration`.

Desde el RUM Explorer, puede analizar:

- La página donde más se utiliza un componente
- La aplicación de navegador donde más se utiliza un componente
- El percentil P75 para el tiempo que tarda el componente en renderizarse por completo

## Haga seguimiento de los equipos responsables {#track-team-ownership}

Puede usar [responsabilidad basada en vistas][11] para asignar automáticamente equipos a las vistas de RUM según los nombres de los servicios, lo que permite a los equipos filtrar y monitorear sus áreas de responsabilidad específicas directamente en la página {{< ui >}}RUM Applications Overview{{< /ui >}}.

### Los equipos son responsables de un conjunto de páginas {#teams-own-a-set-of-pages}

Imagine que un equipo de desarrollo web es responsable de un conjunto de páginas como el del ejemplo a continuación.

{{< img src="real_user_monitoring/guide/define-applications-services-components-rum/rum-guide-track-team-ownership-2.png" alt="Ejemplos de conjuntos de páginas de los que podría ser responsable un equipo de desarrollo web" style="width:90%;">}}

Dentro de su aplicación RUM, cree servicios para cada conjunto de páginas del que sea responsable un equipo haciendo lo siguiente:

1. Active el seguimiento manual de vistas configurando la opción de configuración `trackViewsManually` en `true`.
2. Para cada página de su sitio web, asigne un nombre de vista y un servicio siguiendo [las instrucciones para anular los nombres de vista de RUM predeterminados][8].
   - `"purchase"` servicio para las páginas disponibles en `/checkout`, `/payment`, `/confirmOrder`.
   - `"catalog"` servicio para las páginas disponibles en `/beds`, `/chairs/123`, `/search`.
3. [Cargue un mapa del código fuente para cada servicio][9] para ver seguimientos de pila sin minificar en Error Tracking.

Obtenga información sobre el rendimiento o la adopción del contexto de un equipo determinado mediante el uso del atributo `service` en RUM:

1. Desde la página {{< ui >}}RUM Application Overview{{< /ui >}}, limite todos los gráficos por `service` para obtener una visión integral del contexto de un equipo
2. Cualquier consulta realizada en RUM Explorer puede utilizar el atributo `service` para filtrar:
   - Errores por servicio
   - Vistas de página por servicio

{{< img src="real_user_monitoring/guide/define-applications-services-components-rum/rum-guide-rum-applications-overview-page-5.png" alt="Consulta de búsqueda de acciones agrupadas por nombre de usuario en la página del carrito de Shopist" style="width:90%;">}}

### Los equipos son propietarios de los componentes de la interfaz de usuario {#teams-own-ui-components}

{{< img src="real_user_monitoring/guide/define-applications-services-components-rum/rum-guide-team-owns-ui-components-2.png" alt="Los componentes se pueden rastrear mediante vitales personalizados" style="width:90%;">}}

Los componentes se rastrean mediante vitales personalizados [mencionados anteriormente][10]:

1. Agregue un atributo de equipo dentro de la definición del vital personalizado.
2. Realice un seguimiento del tiempo de carga y otros tiempos durante el ciclo de vida del componente como atributos en los vitales personalizados.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/real_user_monitoring/investigate_problems/explore_retained_data/
[2]: /es/real_user_monitoring/setup/install/?platform=browser
[3]: /es/real_user_monitoring/setup/enable_rum/track_navigation/?platform=browser#manually-track-views
[4]: /es/real_user_monitoring/setup/enable_rum/track_ui_latency/?platform=browser#all-performance-telemetry
[5]: /es/real_user_monitoring/setup/enable_rum/track_ui_latency/?platform=browser#track-additional-performance-timings
[6]: /es/real_user_monitoring/investigate_problems/explore_retained_data/
[7]: /es/real_user_monitoring/setup/enable_rum/track_ui_latency/?platform=browser#measure-component-level-performance-with-custom-vitals
[8]: /es/real_user_monitoring/setup/enable_rum/track_navigation/?platform=browser#manually-track-views
[9]: /es/real_user_monitoring/guide/upload-javascript-source-maps/?tabs=webpackjs#upload-your-source-maps
[10]: #track-components-in-web-pages
[11]: /es/real_user_monitoring/enrich_rum_data/define_view_owners/