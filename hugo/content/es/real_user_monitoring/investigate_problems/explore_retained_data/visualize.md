---
aliases:
- /es/real_user_monitoring/explorer/visualize/
description: Cree visualizaciones a partir de datos de RUM, incluyendo listas, series
  temporales, tablas y gráficos para analizar el rendimiento y las tendencias de comportamiento
  del usuario.
further_reading:
- link: /real_user_monitoring/investigate_problems/explore_retained_data/search/
  tag: Documentación
  text: Busque sus eventos
title: Visualizar
---
## Descripción general {#overview}

Las visualizaciones definen los resultados de los filtros y agregados que se muestran en el [RUM Explorer][1]. Seleccione el tipo de visualización relevante para mostrar la información que necesita bajo la consulta de búsqueda.

## Listas {#lists}

Las listas son resultados paginados de eventos y son ideales cuando los resultados individuales son importantes. No necesita conocimiento previo de lo que define un resultado coincidente para usar listas.

{{< img src="real_user_monitoring/explorer/visualize/rum_explorer_lists-1.mp4" alt="Listas en el RUM Explorer" video="true" style="width:70%;" >}}

La información que busca se muestra en columnas. Puede administrar lo siguiente:

- La tabla con las interacciones disponibles en la primera fila. Puede ordenar, reorganizar y eliminar columnas.
- El panel de facetas a la izquierda o el [panel lateral de eventos][2] de RUM a la derecha. Puede agregar una columna para un campo. 

De forma predeterminada, los eventos de RUM en la visualización de lista están organizados por marca de tiempo, con los eventos más recientes listados primero. Puede ordenar los eventos de la manera que desee, como con facetas. Muestre primero los eventos de RUM con el valor más bajo o más alto para una medida, luego ordene sus eventos lexicográficamente por el valor único de una faceta. Esto ordena una columna de acuerdo con la faceta.

Aunque puede agregar atributos y etiquetas en las columnas, Datadog recomienda ordenar la tabla si primero ha [declarado una faceta][3]. Para ver el valor de un atributo personalizado para un elemento de línea en la tabla, puede agregar atributos sin facetas en las columnas, pero es posible que no se ordenen correctamente.

La configuración de la tabla de eventos de RUM se almacena con elementos adicionales de su contexto de solución de problemas en [Saved Views][4].

### Widget de lista {#list-widget}

El [widget de lista en los paneles][8] muestra eventos individuales para una fuente de datos determinada, incluidos los datos de RUM. Puede usar el widget de lista para ver cualquier evento de RUM en un panel, como todos los errores en una página en particular, por ejemplo. 

Además de los paneles, el widget de lista también se puede usar en Notebooks, lo que le permite agregar eventos de RUM como parte de informes e investigaciones. 

## series temporales {#timeseries}

Visualice la evolución de una sola medida (o del recuento de valores únicos de una [faceta][5]) durante un período de tiempo seleccionado y, opcionalmente, divídala según una [faceta][5] disponible.

{{< img src="real_user_monitoring/explorer/visualize/timeseries-2.png" alt="Gráfico de series temporales en el RUM Explorer" style="width:90%;" >}}

El gráfico de series temporales representa la evolución del número de visitas a la página en la aplicación Shopist durante el último día para cada ruta de vista.

Elija opciones de visualización adicionales, tales como:

- Display: Los resultados se muestran como barras (recomendadas para conteos y conteos únicos), líneas (recomendadas para agregaciones estadísticas) o áreas, y hay varios conjuntos de colores disponibles.
- El intervalo de resumen: Determina el ancho de los intervalos en las barras.

## Lista principal {#top-list}

Visualice los valores principales de una faceta según la medida elegida.

{{< img src="real_user_monitoring/explorer/visualize/top-list-2.png" alt="Gráfico de barras de la lista principal en el RUM Explorer" style="width:90%;" >}}

La lista principal incluye los navegadores más utilizados para visitar el sitio web de Shopist durante el último día.

## Tablas anidadas {#nested-tables}

Visualice los valores principales de hasta tres [facetas][5] según la [medida][5] elegida (la primera medida que elija en la lista) y muestre el valor de medidas adicionales para los elementos que aparecen en la tabla anidada. Actualice la consulta de búsqueda o investigue los eventos de RUM correspondientes a cualquiera de las dimensiones.

* Cuando hay varias medidas, la lista principal o inferior se determina según la primera medida.
* El subtotal puede diferir de la suma real de los valores en un grupo, ya que solo se muestra un subconjunto (superior o inferior). Los eventos con un valor nulo o vacío para esta dimensión no se muestran como un subgrupo.

 **Nota**: Una visualización de tabla utilizada para una sola medida y una sola dimensión es igual a una [lista principal](#top-list), solo que con una visualización diferente.

 La siguiente tabla de RUM Analytics muestra las **5 rutas de URL principales** para **dos países**, EE. UU. y Japón, agrupadas por navegador, durante el último día:

{{< img src="real_user_monitoring/explorer/visualize/nested-table-4.png" alt="Tabla anidada en el RUM Explorer" style="width:90%;">}}

## Distribuciones {#distributions}

Puede mostrar la distribución de los atributos de medida durante el marco de tiempo seleccionado para ver cómo fluctúan los valores. 

{{< img src="real_user_monitoring/explorer/visualize/distribution-2.png" alt="Gráfico de distribución en el RUM Explorer" style="width:90%;">}}

El gráfico de distribución muestra la distribución del Largest Contentful Paint que mide la experiencia del usuario de la página de destino de Shopist. 

## Mapas geográficos {#geomaps}

Visualice una sola [medida][5] (o un recuento de valores únicos de una [faceta][5]) en el mapa mundial.

{{< img src="real_user_monitoring/explorer/visualize/geomap-2.png" alt="Mapa geográfico en el RUM Explorer" style="width:90%;">}}

El mapa geográfico de RUM Analytics muestra el percentil 75 del **Largest Contentful Paint** durante el último día.

## Embudos {#funnels}

El análisis de embudo le ayuda a realizar un seguimiento de las tasas de conversión en flujos de trabajo clave para identificar y abordar cualquier cuello de botella en los flujos de trabajo de usuario de extremo a extremo. Específicamente, usted puede:

- Ver si los clientes abandonan en un punto determinado debido al bajo rendimiento del sitio web
- Realizar un seguimiento de cómo cambia la tasa de conversión con el tiempo a medida que se crean nuevas funciones
- Mida cómo la adición de nuevos pasos a un flujo de trabajo afecta la tasa de abandono

**Nota**: La tasa de conversión es la proporción de visitantes de su sitio web que completaron un objetivo deseado (una conversión) respecto del número total de visitantes.

### Crear un embudo {#build-a-funnel}

Para crear un embudo, elija su vista o acción inicial y haga clic en el icono de más para crear pasos adicionales. También puede usar la funcionalidad de arrastrar y soltar para mover los pasos.

{{< img src="real_user_monitoring/funnel_analysis/funnel-analysis-building-a-funnel-1.mp4" alt="Filtrado del mapa de red con búsqueda" video=true >}}

### Siguientes pasos sugeridos {#suggested-next-steps}

Cuando tenga un punto de partida en mente, pero no esté seguro de qué hicieron sus usuarios después, haga clic en el cuadro de entrada de búsqueda donde dice {{< ui >}}Search for View or Action Name{{< /ui >}} para ver los siguientes pasos sugeridos. Este cuadro de entrada carga automáticamente las **vistas** y **acciones** más comunes que los usuarios suelen ver y realizar a continuación. Esto le permite crear embudos más rápido al conocer las rutas que sus usuarios están tomando en secuencia.

{{< img src="real_user_monitoring/funnel_analysis/funnel-analysis-suggested-next-steps-1.png" alt="Crear un embudo" style="width:90%;" >}}

**Nota**: Cualquier acción o vista que ocurra entre dos pasos en un embudo no afecta la tasa de conversión paso a paso ni la general. Siempre que el paso 1 y el paso 2 ocurran en el orden correcto en una sesión determinada al menos una vez, cuenta como una única sesión convertida.

### Filtrado {#filtering}

Al construir su embudo, puede agregar [atributos predeterminados][2] (core, dispositivo, sistema operativo, geolocalización y usuario) y atributos [específicos de la sesión][3] para analizar los datos más a fondo. Haga clic en el botón {{< ui >}}Add Filter{{< /ui >}} para ver la lista completa de atributos disponibles.

{{< img src="real_user_monitoring/funnel_analysis/funnel-analysis-filtering.png" alt="Utilice atributos para filtrar información al construir su embudo" style="width:80%;" >}}

### Analice su embudo {#analyze-your-funnel}

Después de crear un embudo, haga clic en {{< ui >}}View Funnel Insights{{< /ui >}} para abrir el panel {{< ui >}}Funnel Analysis{{< /ui >}}, que ofrece datos correlacionados sobre el rendimiento y las tendencias de comportamiento del usuario. Esta información le ayuda a comprender la tasa de conversión.

- Para ver las tendencias generales, puede consultar la tasa de conversión de extremo a extremo de todo el flujo de trabajo, así como las tasas de conversión y abandono entre cada paso. Si desea entender cómo es la experiencia de alguien que completó la conversión frente a la de alguien que abandonó, puede ver una [Session Replay][4] de cada caso.

  {{< img src="real_user_monitoring/funnel_analysis/funnel-analysis-analyzing-funnel.jpg" alt="Utilice el panel de Funnel Insights para revisar el rendimiento y las tendencias de comportamiento del usuario" style="width:90%;" >}}

- La sección {{< ui >}}Performance{{< /ui >}} le permite comprender si un bajo rendimiento podría haber afectado la conversión. Puede ver un gráfico con una correlación entre el tiempo de carga de esa página y la tasa de conversión, y también ver si ocurrió algún problema (detectado por [Error Tracking][5]) en esa página.
- La sección {{< ui >}}User Behavior{{< /ui >}} le permite comparar la cantidad promedio de señales de frustración (a partir de [frustration signals][6]) con la tasa de conversión, y analizar más a fondo las señales de frustración detectadas en acciones individuales. Junto a esta sección hay un gráfico que muestra la tasa de conversión y de abandono para países específicos, lo que le permite comprender si la región geográfica desempeña un papel en la conversión de un usuario. 

{{< img src="real_user_monitoring/funnel_analysis/funnel-analysis-user-behavior.jpg" alt="Sección de comportamiento del usuario dentro del análisis de embudo" style="width:90%;" >}}

## Gráficos circulares {#pie-charts}
Un gráfico circular le ayuda a organizar y mostrar datos como un porcentaje de un todo. Es útil para comparar la relación entre diferentes dimensiones, como servicios, usuarios, servidores, países, etc., dentro de sus datos de registro.

El siguiente gráfico circular muestra el desglose porcentual por **View Path**.

{{< img src="real_user_monitoring/explorer/visualize/pie-chart.png" alt="Gráfico circular en RUM Explorer" style="width:90%;">}}

## Eventos relacionados {#related-events}

Para todas las visualizaciones, seleccione una sección del gráfico o haga clic en él para ampliar la vista o ver una lista de eventos que corresponden a su selección.

{{< img src="real_user_monitoring/explorer/visualize/related-events-2.png" alt="Enlace de eventos relacionados disponible al hacer clic en el gráfico" width="90%" >}}

Para las opciones de visualización restantes, haga clic en el gráfico y haga clic en {{< ui >}}View events{{< /ui >}} para ver una lista de eventos que corresponden a su selección. 

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/real_user_monitoring/investigate_problems/explore_retained_data/
[2]: /es/real_user_monitoring/investigate_problems/explore_retained_data/events/
[3]: /es/logs/explorer/facets/
[4]: /es/real_user_monitoring/investigate_problems/explore_retained_data/saved_views/
[5]: /es/real_user_monitoring/investigate_problems/explore_retained_data/search#setup-facets-and-measures
[6]: /es/notebooks
[8]: /es/dashboards/widgets/list/