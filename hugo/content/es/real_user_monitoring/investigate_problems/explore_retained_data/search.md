---
aliases:
- /es/real_user_monitoring/explorer/search/
- /es/real_user_monitoring/explorer/analytics/
description: Busque y filtre eventos de RUM por tipo, atributos y consultas de texto
  completo para analizar las sesiones de usuario, el rendimiento y los errores.
further_reading:
- link: /real_user_monitoring/investigate_problems/explore_retained_data/group/
  tag: Documentación
  text: Agrupe los eventos de RUM consultados
- link: /real_user_monitoring/investigate_problems/explore_retained_data/visualize/
  tag: Documentación
  text: Aplique visualizaciones a sus eventos
title: Buscar eventos de RUM
---
## Descripción general {#overview}

Después de aplicar un rango de tiempo en la parte superior derecha, puede encontrar eventos mediante pares `key:value` y una búsqueda de texto completo en RUM Explorer.

## Tipos de evento {#event-types}

Aunque RUM captura eventos automáticamente, también puede capturar sus propios eventos. Todos los eventos capturados automáticamente y los eventos personalizados se almacenan en ocho tipos de eventos para aplicaciones de [navegador][1], [iOS][2], [Android][3] y [React Native][4], y se indexan para que se puedan buscar.

| Tipo de evento | Retención | Descripción                                                                                                                                                                                                                                                               |
|------------|-----------|---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| Sesión    | 30 días   | Una sesión de usuario comienza cuando un usuario empieza a navegar por la aplicación web. Contiene información de alto nivel sobre el usuario (como el navegador, el dispositivo y la geolocalización). Agrupa todos los eventos de RUM recopilados durante el recorrido del usuario mediante un atributo `session.id` único. |
| Vista      | 30 días   | Un evento de vista se genera cada vez que un usuario visita una página de la aplicación web. Mientras el usuario permanece en la misma página, los eventos de recurso, tarea larga, error y acción se vinculan a la vista de RUM correspondiente mediante el atributo `view.id`.                                   |
| Acción     | 30 días   | Los eventos de acción de RUM rastrean las interacciones del usuario durante una sesión de usuario y pueden enviarse manualmente para monitorear acciones personalizadas del usuario.                                                                                                                                                  |
| Error      | 30 días   | RUM recopila cada error de frontend emitido por el navegador.                                                                                                                                                                                                                 |
| Recurso   | 15 días   | Se genera un evento de recurso para imágenes, solicitudes XHR y Fetch, archivos CSS o bibliotecas JS cargados en una página web. Incluye información detallada sobre el tiempo de carga.                                                                                                                          |
| Tarea larga  | 15 días   | Se genera un evento de tarea larga para cualquier tarea en el navegador que bloquee el hilo principal durante más de 50ms.                                                                                                                                                                |
| Vital      | 15 días   | Se genera un evento vital para cada vital de duración personalizada.                                                                                                                                                                                                                |
| Operación  | 15 días   | Un evento de operación rastrea un paso crítico de un recorrido del usuario desde el inicio hasta el éxito o el fracaso. Consulte [Critical Operations Monitoring][10].                                                                                                                                   |

Para buscar en sus eventos de RUM, seleccione un tipo de evento en el menú desplegable a la izquierda de la barra de búsqueda. 

{{< img src="real_user_monitoring/explorer/search/rum-explorer-search-4.png" alt="RUM Explorer" style="width:100%;">}}

## Consulta de búsqueda {#search-query}

Para filtrar las sesiones producidas por una aplicación específica por usuarios reales durante el último día, utilice el selector de aplicaciones de la navegación superior y, a continuación, cree una consulta personalizada como `@session.type:user` y establezca el intervalo de tiempo en `1d`.

**Nota:** Si incluye una faceta en su consulta, asegúrese de crear la faceta primero.

### Sintaxis de búsqueda {#search-syntax}

Para obtener más información sobre la búsqueda de eventos de RUM y el uso de intervalos de tiempo, consulte [Sintaxis de búsqueda][5] e [Intervalos de tiempo personalizados][6].

## Configurar facetas y medidas {#setup-facets-and-measures}

Todos los eventos de RUM contienen atributos, que son recopilados automáticamente por los SDK de RUM, y sus atributos personalizados, que se muestran en el [panel lateral del evento][7]. 

La mayoría de los atributos recopilados automáticamente tienen facetas. Puede buscar atributos de eventos personalizados incluso si no tienen una faceta. Cree una faceta o medida para un atributo personalizado para obtener autocompletado, sugerencias de valores, descripciones de facetas y validación en su búsqueda y [visualizaciones][8].

### Facetas {#facets}

Una faceta muestra todos los miembros distintos de un atributo o etiqueta y proporciona análisis básicos, como la cantidad de eventos de RUM representados. Las facetas le permiten desglosar o filtrar sus conjuntos de datos según un atributo determinado. Seleccionar un valor aplica un filtro en la barra de búsqueda.

{{< img src="real_user_monitoring/explorer/rum-facet-3.png" alt="Lista de facetas a la izquierda de la lista de eventos" style="width:90%;">}}

Para crear una faceta, busque un atributo en el [panel lateral del evento][7] y haga clic en él. Esto crea una sección de atributos para los valores en el panel lateral, como "Country subdivision".

{{< img src="real_user_monitoring/explorer/create_facet.png" alt="Crear una faceta" style="width:40%;">}}

También puede tomar metadatos de una sesión y convertirlos en una faceta (por ejemplo, Virginia) haciendo clic en {{< ui >}}\+ Add{{< /ui >}} en el panel lateral izquierdo y, luego, ingresando o seleccionando una ruta a la faceta.

{{< img src="real_user_monitoring/explorer/create-facet-3.png" alt="Cree una faceta usando el botón +Add en la lista de facetas" style="width:40%;">}}

Puede hacer clic en {{< ui >}}Advanced options{{< /ui >}} para personalizar aún más la faceta, por ejemplo, para proporcionar un nombre de visualización, un tipo, un grupo o una descripción diferentes.

{{< img src="real_user_monitoring/explorer/create-facet-2.png" alt="Opciones avanzadas para la nueva faceta" style="width:40%;">}}

El valor del atributo se almacena en todas las vistas nuevas. Puede acceder a estos atributos en la barra de búsqueda, el panel {{< ui >}}Facets{{< /ui >}} y sus [visualizaciones][8].

### Medidas {#measures}

Una medida es un atributo con un valor numérico que se encuentra en sus eventos de RUM.

Para crear una medida, busque un atributo numérico en el [panel lateral del evento][7] y haga clic en él.

{{< img src="real_user_monitoring/explorer/create_measure.png" alt="Crear una medida" style="width:40%;">}}

El valor de este atributo se almacena en todos los nuevos eventos de RUM. Puede acceder a estos atributos en la barra de búsqueda, el panel {{< ui >}}Facets{{< /ui >}} y sus [visualizaciones][8].

{{< img src="real_user_monitoring/explorer/edit_measure.png" alt="Editar una medida" style="width:40%;">}}

Cada medida tiene una unidad que se muestra en una columna del [RUM Explorer][9] y en [sus visualizaciones][8]. 

## Buscar facetas {#search-for-facets}

Para buscar un atributo específico, [agréguelo como faceta](#facets) e ingrese `@` en su consulta de búsqueda. Esto especifica que está buscando una faceta.

Por ejemplo, si su faceta se llama **url** y desea filtrar por el valor `www.datadoghq.com` de **url**, ingrese `@url:www.datadoghq.com`.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/real_user_monitoring/setup/data_collected/?platform=browser
[2]: /es/real_user_monitoring/setup/data_collected/?platform=android
[3]: /es/real_user_monitoring/setup/data_collected/?platform=ios
[4]: /es/real_user_monitoring/setup/install/?platform=react_native
[5]: /es/real_user_monitoring/investigate_problems/explore_retained_data/search_syntax/
[6]: /es/dashboards/guide/custom_time_frames
[7]: /es/real_user_monitoring/investigate_problems/explore_retained_data/events/
[8]: /es/real_user_monitoring/investigate_problems/explore_retained_data/visualize#timeseries
[9]: /es/real_user_monitoring/investigate_problems/explore_retained_data/
[10]: /es/real_user_monitoring/track_critical_operations/