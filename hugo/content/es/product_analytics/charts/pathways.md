---
aliases:
- /es/real_user_monitoring/product_analytics/sankey
- /es/product_analytics/sankey
- /es/product_analytics/journeys/sankey
- /es/product_analytics/journeys/pathways
further_reading:
- link: /dashboards/widgets/sankey/
  tag: Documentación
  text: Cree widgets de Sankey en los paneles
title: Pathways
---
Los gráficos de Pathways visualizan todos los recorridos de los usuarios a través de su aplicación para analizar la ruta crítica.

{{< img src="/product_analytics/journeys/pathways/pathways_chart.png" alt="El diagrama de Pathways predeterminado para una aplicación." style="width:90%;" >}}

Cada nodo representa una vista que el usuario visitó o una acción que realizó. El grosor de cada nodo representa el recuento de sesiones de usuario que realizaron el evento. Por ejemplo, una página con menos visitantes tiene un nodo más delgado en el diagrama que una página con muchos visitantes.

Si un usuario visita la misma página o realiza la misma acción varias veces durante su sesión, esa sesión solo se cuenta una vez.

Las vistas, las acciones y las acciones personalizadas se muestran con un color distinto en el diagrama, para que pueda identificar el tipo de evento en cada paso de una ruta. Utilice los controles Views y Actions para determinar qué tipos de eventos aparecen como nodos de ruta. 


## Crear un gráfico de Pathways {#create-a-pathways-chart}

Cree un gráfico de Pathways en torno a cualquier vista o acción, luego elija si desea mostrar los pasos que siguen los usuarios antes o después de ella.

1. En {{< ui >}}Product Analytics{{< /ui >}}, seleccione {{< ui >}}Create New{{< /ui >}} > {{< ui >}}Pathways{{< /ui >}}.

1. {{< ui >}}Select a step{{< /ui >}} en su recorrido de usuario para explorar, y utilice el menú desplegable adyacente para mostrar los pasos {{< ui >}}before{{< /ui >}} o {{< ui >}}after{{< /ui >}} de ese punto.

   <div class="alert alert-tip">Los gráficos de Pathways admiten <a href="/real_user_monitoring/investigate_problems/explore_retained_data/search_syntax/#wildcards">wildcards de Datadog</a>, por lo que puede hacer coincidir varias vistas o acciones con una sola entrada, como <code>/department/*</code>.</div>

1. (Opcional) Filtre los resultados del gráfico según propiedades como el país o el tipo de dispositivo utilizando criterios de {{< ui >}}Filter by{{< /ui >}}.

## Analizar un gráfico de Pathways {#analyze-a-pathways-chart}

Después de crear un gráfico de Pathways, el diagrama muestra las rutas más comunes que siguieron los usuarios a través del número de pasos seleccionado.

Cada nodo muestra el porcentaje y el número de sesiones que llegaron a esa vista o acción en relación con el paso anterior. Pase el cursor sobre un nodo para ver el recuento exacto. Dropoff representa las sesiones que se detuvieron antes de llegar a otro evento dentro del número de pasos seleccionado.

{{< img src="/product_analytics/journeys/pathways/pathways_analysis.png" alt="Un gráfico de Pathways con indicadores numerados de las rutas principales y los controles de pasos, el selector de rango de tiempo, un nodo del diagrama, un menú de nodo abierto y el botón Build Funnel." style="width:90%;" >}}

Puede refinar un gráfico de Pathways de varias maneras para centrarse en las rutas que desea analizar.

1. Utilice los controles de vista para cambiar cuántas rutas se muestran y cuántos pasos incluye cada ruta.

2. Utilice el selector de rango de tiempo para cambiar el período de datos que analiza el gráfico.

3. Un nodo representa una vista que un usuario visitó o una acción que realizó. El grosor de un nodo refleja la cantidad de sesiones que realizaron ese evento.

4. Haga clic en un nodo para abrir un menú con opciones para iniciar un nuevo gráfico de Pathways desde ese evento (en cualquier dirección), ocultar un evento que genera ruido de las rutas mostradas, ver todas las apariciones del evento en Live Feed, ver un session replay de muestra o ver datos de heatmap (solo para eventos de View).

5. Haga clic en {{< ui >}}Build Funnel{{< /ui >}} y, a continuación, haga clic en los nodos que desea incluir. Haga clic en {{< ui >}}Create Funnel From Selection{{< /ui >}} para convertir su selección en un [funnel][1], un gráfico que muestra la conversión a lo largo de una secuencia fija y ordenada de pasos.

## Lecturas adicionales {#further-reading}
{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/product_analytics/charts/funnel_analysis/