---
aliases:
- /es/graphing/faq/how-can-i-set-up-custom-units-for-custom-metrics
- /es/graphing/metrics/summary/
- /es/metrics/summary/
- /es/metrics/volume/
description: Busque, filtre y administre todas las métricas que se reportan a Datadog
  y monitoree el volumen de sus métricas personalizadas.
further_reading:
- link: /metrics/explorer/
  tag: Documentación
  text: Metrics Explorer
- link: /metrics/distributions/
  tag: Documentación
  text: Distribución de métricas
- link: /metrics/metrics-without-limits/
  tag: Documentación
  text: Metrics without Limits™
- link: /metrics/custom_metrics/
  tag: Documentación
  text: Custom Metrics
title: Metrics Catalog
---
## Descripción general {#overview}

La [página Metrics Catalog][1] enumera todas sus métricas reportadas a Datadog, tanto personalizadas como estándar, para un período determinado. El período predeterminado abarca las últimas 4 horas.

{{< img src="metrics/catalog/catalog_overview_2026-11-04.png" alt="La página Metrics Catalog, que muestra los gráficos de uso de métricas personalizadas, los campos de búsqueda de Metric y Tag, el panel de facetas y la tabla de métricas." style="width:100%;" >}}

Utilice la página Metrics Catalog para descubrir y comprender sus métricas y para administrar el volumen de sus métricas personalizadas.

Para descubrir y comprender sus métricas, puede:
- Busque métricas por nombre de métrica o etiqueta, con coincidencia difusa y filtros de etiquetas booleanos.
- Filtre métricas con facetas, como tipo de métrica, origen de métrica y actividad de consulta.
- Vea los metadatos, las etiquetas, el código fuente y los recursos que utilizan una métrica.

Para administrar el volumen de sus métricas personalizadas, puede:
- Monitoree en tiempo real el uso estimado de sus métricas personalizadas indexadas e ingeridas en su cuenta.
- Encuentre los nombres de las métricas con mayor volumen y los nombres de las métricas con el mayor cambio de volumen.
- Identifique las métricas que no se consultan ni se utilizan en ningún recurso.
- Configure etiquetas, percentiles e ingesta histórica de métricas para sus métricas.

## Descubra métricas {#discover-metrics}

Utilice la búsqueda, las facetas, la tabla de métricas y el panel lateral de detalles de métricas para encontrar métricas y comprender cómo se configuran y utilizan.

### Buscar y filtrar {#search-and-filter}

Busque sus métricas por nombre de métrica o etiqueta usando los campos de búsqueda {{< ui >}}Metric{{< /ui >}} o {{< ui >}}Tag{{< /ui >}}:

{{< img src="metrics/catalog/tag_advanced_filtering_2026-11-12.png" alt="La página Metrics Catalog con shopist en el campo de búsqueda Metric y NOT team:* en el campo de búsqueda Tag, que se muestra como ! team:*." style="width:100%;">}}

**Nota**: Los valores de las etiquetas se conservan en el campo de búsqueda {{< ui >}}Tag{{< /ui >}} durante 28 horas. Los valores que no se enviaron en las últimas 28 horas no aparecen como opciones de búsqueda, incluso si permanecen visibles en el panel lateral de detalles de la métrica.

También puede descubrir métricas relevantes mediante el soporte de coincidencia difusa mejorada en el campo de búsqueda de métricas:

{{< img src="metrics/catalog/metric_advanced_filtering_fuzzy_2026-11-12.png" alt="La página Metrics Catalog con una búsqueda difusa de shopist checkout en el campo de búsqueda Metric." style="width:100%;">}}

El filtrado de etiquetas admite sintaxis booleana y comodines para que pueda identificar: 
* Métricas que están etiquetadas con una clave de etiqueta particular, por ejemplo, `team`: `team:*`
* Métricas a las que les falta una clave de etiqueta particular, por ejemplo, `team`: `NOT team:*`

**Nota**: El campo de búsqueda {{< ui >}}Tag{{< /ui >}} muestra `NOT` como `!`. Por ejemplo, `NOT team:*` aparece como `! team:*`.

### Panel de facetas {#facet-panel}

Los campos de búsqueda proporcionan el conjunto de acciones más completo para filtrar la lista de métricas. También puede filtrar sus métricas con facetas, las cuales están agrupadas en las secciones {{< ui >}}Core{{< /ui >}}, {{< ui >}}Usage{{< /ui >}} y {{< ui >}}Configuration{{< /ui >}}.

#### Facetas principales {#core-facets}

- {{< ui >}}Metric Category{{< /ui >}}: Si la métrica es una métrica personalizada o una métrica de integración estándar.
- {{< ui >}}Metric Type{{< /ui >}}: Si la métrica es una métrica de distribución o una métrica que no es de distribución (recuento, gauge o tasa).
- {{< ui >}}Metric Origin{{< /ui >}}: El producto del cual se originó la métrica (por ejemplo, métricas generadas a partir de registros o intervalos de APM). Para obtener más información sobre los diferentes tipos de origen de métricas, consulte la sección [Definiciones de origen de métricas](#metric-origin-definitions).

#### Facetas de uso {#usage-facets}

- {{< ui >}}Query Activity{{< /ui >}}: Métricas no consultadas en Datadog o mediante la API en los últimos 30, 60 o 90 días.
- {{< ui >}}Related Assets{{< /ui >}}: Métricas que se utilizan en paneles, notebooks, monitors y SLOs.
- {{< ui >}}First Submitted{{< /ui >}}: Hace cuánto tiempo se envió la métrica por primera vez a Datadog, desde {{< ui >}}Less than 1 week ago{{< /ui >}} hasta {{< ui >}}Over 1 year ago{{< /ui >}}.

Una métrica está **sin consultar** si no se ha accedido a ella en monitores, SLOs, cuadernos ejecutados, paneles abiertos, utilizada en consultas de Metrics Explorer o accedida a través de llamadas a la API en los últimos 30, 60 o 90 días.

Una métrica se considera **utilizada** siempre que exista en un activo, independientemente de si se ha consultado activamente.

#### Facetas de configuración {#configuration-facets}

- {{< ui >}}Tag Configuration{{< /ui >}}: Métricas con configuraciones de etiquetas.
- {{< ui >}}Percentiles{{< /ui >}}: Métricas de distribución con percentiles y capacidades de consulta avanzada habilitadas.
- {{< ui >}}Historical Metrics{{< /ui >}}: Métricas que tienen habilitada la ingesta de métricas históricas.

{{< img src="metrics/catalog/facet_panel_2026-11-03.png" alt="El panel de facetas con los grupos Core, Usage y Configuration expandidos." style="width:40%;" >}}

### Tabla de métricas {#metrics-table}

La tabla de métricas enumera sus métricas con sus detalles de configuración y volumen. Puede ocultar cualquier columna excepto {{< ui >}}Metric Name{{< /ui >}}. De forma predeterminada, la tabla muestra las siguientes columnas:

| Columna | Descripción |
|--------|-------------|
| {{< ui >}}Metric Name{{< /ui >}} | El nombre de la métrica. Haga clic en el nombre de una métrica para abrir su panel lateral de detalles. Para obtener más información, consulte la sección [Panel lateral de detalles de la métrica](#metric-details-sidepanel). |
| {{< ui >}}First Submitted{{< /ui >}} | Hace cuánto tiempo se envió la métrica por primera vez. |
| {{< ui >}}Last Tag Configuration{{< /ui >}} | Cuándo se cambió por última vez la configuración de etiquetas de la métrica. |
| {{< ui >}}Est. Ingested Metrics{{< /ui >}} | El número estimado de métricas personalizadas ingeridas que emite el nombre de la métrica. |
| {{< ui >}}Est. Indexed Metrics{{< /ui >}} | El número estimado de métricas personalizadas indexadas que emite el nombre de la métrica. |
| {{< ui >}}Change in Volume{{< /ui >}} | El cambio en el volumen de métricas personalizadas indexadas del nombre de la métrica durante el período de tiempo seleccionado. |

Las columnas de volumen se aplican solo a las métricas personalizadas. Para las métricas estándar, las columnas {{< ui >}}Est. Ingested Metrics{{< /ui >}}, {{< ui >}}Est. Indexed Metrics{{< /ui >}} y {{< ui >}}Change in Volume{{< /ui >}} muestran un guion (—).

**Nota**: Para los clientes con el modelo Metric Name Pricing, "Points" reemplaza a "Metrics" en los nombres de las columnas de volumen.

Para ordenar la lista, haga clic en el encabezado de una columna.

#### Personalizar columnas {#customize-columns}

Puede mostrar, ocultar, reordenar y cambiar el tamaño de las columnas en la tabla de métricas. Datadog guarda sus selecciones de columnas en su cuenta de usuario.

Para mostrar, ocultar o reordenar columnas:
1. Haga clic en {{< ui >}}Columns{{< /ui >}} sobre la tabla de métricas.
2. En el menú {{< ui >}}Manage Columns{{< /ui >}}, use los interruptores para mostrar u ocultar columnas. La columna {{< ui >}}Metric Name{{< /ui >}} siempre se muestra.
3. Arrastre las columnas en el menú para reordenarlas.

Para cambiar el tamaño de una columna, arrastre el borde de su encabezado en la tabla de métricas.

Para restaurar las columnas predeterminadas, haga clic en {{< ui >}}Reset default columns{{< /ui >}}.

{{< img src="metrics/catalog/manage_columns_2026-11-04.png" alt="El menú Manage Columns, con interruptores para mostrar u ocultar cada columna y la opción Reset default columns." style="width:40%;" >}}

#### Descargar como CSV {#download-as-csv}

Para descargar la tabla de métricas, haga clic en el icono de descarga ({{< ui >}}Download as CSV{{< /ui >}}) junto a {{< ui >}}Columns{{< /ui >}}. El archivo CSV incluye solo las columnas que están visibles en la tabla.

### Panel lateral de detalles de la métrica {#metric-details-sidepanel}

Haga clic en cualquier nombre de métrica para abrir su panel lateral de detalles, que muestra los metadatos y las etiquetas de la métrica:

{{< img src="metrics/summary/mwl_sidepanel.jpg" alt="El panel lateral de detalles de la métrica, que muestra métricas personalizadas ingeridas e indexadas, hosts, valores de etiquetas, metadatos y la tabla de etiquetas." style="width:75%;">}}

El panel lateral muestra los siguientes detalles de la métrica:

| Campo | Descripción |
|-------|-------------|
| Nombre de la métrica | El nombre de su métrica en [Metrics Explorer][2], [paneles][3], etc. |
| Métricas personalizadas ingeridas | Un nombre de métrica puede emitir varias métricas personalizadas ingeridas según las combinaciones de valores de etiquetas asociadas. Las métricas personalizadas ingeridas representan todos los datos enviados originalmente con código. Obtenga más información en la documentación de [métricas personalizadas][4]. |
| Métricas personalizadas indexadas | A diferencia de las métricas personalizadas ingeridas, las métricas personalizadas indexadas se pueden consultar en toda la plataforma Datadog. Este número puede verse afectado al agregar o eliminar agregaciones de percentiles o mediante el uso de Metrics without Limits™. Obtenga más información en la documentación de [Metrics without Limits™][0]. |
| Hosts | El número total de hosts que reportan una métrica. |
| Valores de etiqueta | El número total de valores de etiqueta únicos asociados a una métrica. [Obtenga más información sobre etiquetar][5]. |

#### Metadatos de métricas {#metrics-metadata}

Los metadatos adjuntos a su métrica. Puede editar la mayor parte de los metadatos en la página Metrics Catalog o con la [Datadog API][6].

##### Unidad de métrica {#metric-unit}

La unidad para su métrica (byte, segundo, solicitud, consulta, etc.). Consulte la página de [unidad de métrica][7] para obtener más detalles.

Cuando envía métricas personalizadas a Datadog, puede cambiar la [unidad de medida][7] que se muestra al pasar el cursor sobre la métrica en su gráfico.

**Nota**: Esto no cambia la forma en que se muestra un gráfico de métricas. Solo cambia las unidades de medida que se consideran para los valores sin procesar cuando pasa el cursor sobre una métrica. El formato se aplica automáticamente para facilitar la lectura. Por ejemplo, los bytes (`B`) pueden mostrarse como kilobytes (`KiB`).

##### Tipo de métrica {#metric-type}

El tipo de su métrica (gauge, rate, count, distribution). Consulte la página de [tipo de métrica][8] para obtener más detalles.

**Advertencia**: Editar el tipo de métrica cambia el comportamiento de esa métrica para **ALL** sus dashboards y monitors.

##### Nombre de la integración {#integration-name}

Si la métrica proviene de una [integración][9] compatible, los metadatos enumeran el nombre de la integración. Esta información no se puede editar.

##### Intervalo {#interval}

El intervalo de recolección de la métrica en segundos.

##### Descripción de la métrica {#metric-description}

La descripción de la métrica le ayuda a entender qué representa una métrica, por qué existe y cómo se utiliza normalmente. Utilice este campo para visualizar y actualizar las descripciones de sus [métricas personalizadas][4]. Las descripciones se completan previamente para las métricas que provienen de [integraciones][9] compatibles.

##### Descripción generada por IA {#ai-generated-description}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-info">Las descripciones de métricas generadas por IA no están disponibles para su sitio de Datadog seleccionado ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

Para métricas personalizadas, Datadog puede generar descripciones automáticamente utilizando el contexto disponible, incluido el nombre de la métrica, etiquetas significativas, actividad de consulta y código fuente conectado. Para usar el código fuente como contexto adicional, instale la integración de [GitHub][36], [GitLab][37] o [Azure DevOps][38] de Datadog y conecte sus [repositorios][39].

{{< img src="metrics/summary/metric_ai_generated_descriptions_03062026.png" alt="Una descripción de métrica generada por IA en el panel lateral de detalles de la métrica." style="width:80%;">}}


#### Source Code {#source-code}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-info">Metric Source Code no está disponible para su sitio de Datadog seleccionado ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

La sección de Metric Source Code en el panel lateral de métricas proporciona una vista centralizada de cada métrica personalizada y su contexto subyacente.

Utilice la sección de Metric Source Code en el panel lateral de métricas para identificar el código fuente de una métrica, comprender cómo se genera y determinar la propiedad. Proporciona visibilidad sobre el contexto y la propiedad, lo que le ayuda a solucionar problemas y optimizar más rápido al vincular directamente al archivo fuente, al historial de confirmaciones y a los datos de atribución de la métrica.

{{< img src="metrics/summary/metric_source_code_03262026.png" alt="La sección Source Code en el panel lateral de detalles de la métrica, que enlaza al archivo fuente de la métrica." style="width:80%;">}}

##### Solución de problemas de métricas faltantes {#troubleshooting-missing-metrics}

Si una métrica no aparece en Metric Source Code, puede deberse a cómo está definida.

Datadog detecta mejor las métricas cuando los nombres están escritos como cadenas explícitas. Es posible que no se detecten las métricas creadas mediante variables, constantes o ayudantes personalizados.

Razones comunes por las que faltan métricas:
- El nombre de la métrica se genera dinámicamente  
- La métrica se emite a través de envoltorios personalizados  
- El repositorio no está completamente indexado  

Mejor práctica:
- Defina los nombres de las métricas como cadenas explícitas cuando sea posible  

Ejemplo:

Envío de métrica mediante una variable (no recomendado)

```java
public static final String METRIC_NAME = "my.metric.name";
statsEmitter.distribution(METRIC_NAME, value, tags);
```

Envío de métrica como cadena explícita (recomendado):

```java
timer = meterRegistry.timer("my.metric.name");
```

Para ayudar a garantizar una cobertura completa del código fuente de su métrica, instale la integración de [GitHub][36], [GitLab][37] o [Azure DevOps][38] de Datadog y conecte todos sus [repositorios][39].

#### Tabla de etiquetas {#tags-table}

La tabla de etiquetas ofrece múltiples formas de explorar todas las claves de etiqueta y los valores de etiqueta que informan activamente en los datos de su métrica.

Utilice la tabla de etiquetas para:

- Ordenar las claves de etiqueta por la columna {{< ui >}}Count{{< /ui >}} (recuento de valores de etiqueta únicos).
- Busque en la tabla paginada de etiquetas una clave de etiqueta específica.
- Exporte la tabla de etiquetas como un archivo CSV descargable.
- Alterne entre las etiquetas que ha configurado en su métrica frente a las etiquetas enviadas originalmente de la métrica

Para cualquier clave de etiqueta en particular, puede:

- Inspeccione todos los valores de etiqueta de esa clave de etiqueta.
- Utilice una etiqueta específica `key:value` para filtrar aún más la lista de métricas que se muestran en la página Metrics Catalog.
- Abra un gráfico de esta métrica filtrado por su par de etiquetas `key:value` en el Metrics Explorer.
- Copie cualquier etiqueta `key:value` para filtrar en toda la aplicación.

{{< img src="metrics/summary/updated_tags_table.mp4" alt="Tabla de etiquetas" video=true style="width:75%;">}}

[Obtenga más información sobre etiquetar][5].

#### Activos relacionados con métricas {#metrics-related-assets}

{{< img src="metrics/summary/related_assets_dashboards_08_05_2025.png" alt="Activos relacionados para un nombre de métrica especificado" style="width:80%;">}}

Para determinar el valor de cualquier nombre de métrica para su organización, utilice Activos relacionados con métricas. Los activos relacionados con métricas se refieren a cualquier panel, notebook, monitor o SLO que consulte una métrica en particular. 

1. Desplácese hasta la parte inferior del panel lateral de detalles de la métrica, a la sección {{< ui >}}Related Assets{{< /ui >}}.
2. Haga clic en el botón desplegable para ver el tipo de activo relacionado que le interesa (tableros, monitores, notebooks, SLOs). Adicionalmente, puede usar la barra de búsqueda para validar activos específicos.
3. La columna {{< ui >}}Tags{{< /ui >}} muestra exactamente qué etiquetas se utilizan en cada activo.
   
## Administrar el volumen de métricas personalizadas {#manage-custom-metrics-volume}

Utilice las siguientes herramientas para monitorear el uso de sus métricas personalizadas, encontrar las métricas que lo impulsan y reducir su volumen.

Para ver solo las métricas personalizadas, filtre la lista con la faceta {{< ui >}}Metric Category{{< /ui >}}.

<div class="alert alert-info">Para clientes que utilizan el modelo <a href="/account_management/billing/metric_name_pricing/">Metric Name Pricing</a>, consulte la guía <a href="/metrics/guide/metric_name_pricing_experience/">Metrics Experience Changes for Metric Name Pricing</a> para optimizar el uso de sus métricas.</div>

### Gráficos de uso de métricas personalizadas {#custom-metrics-usage-graphs}

Los gráficos de uso en la parte superior de la página Metrics Catalog muestran el uso estimado de métricas personalizadas de su cuenta en tiempo real. Los gráficos muestran diferentes dimensiones de facturación según su modelo de precios:

- **Precios por cardinalidad**: {{< ui >}}Total Estimated Indexed Custom Metrics{{< /ui >}} (las métricas y etiquetas que siguen siendo consultables en Datadog) y {{< ui >}}Total Estimated Ingested Custom Metrics{{< /ui >}} (el volumen original de todas las métricas configuradas con Metrics without Limits™).
- **Metric Name Pricing**: los nombres de métricas únicos estimados de su cuenta, el volumen de puntos indexados facturables y la relación de puntos ingeridos a indexados. Para obtener más información, consulte la guía [Metrics Experience Changes for Metric Name Pricing][41].

Para explorar la consulta detrás de un gráfico, haga clic en {{< ui >}}Open in Metrics Explorer{{< /ui >}}.

{{< img src="metrics/catalog/usage_graphs_2026-11-04.png" alt="Los gráficos de uso Total Estimated Indexed Custom Metrics y Total Estimated Ingested Custom Metrics para precios por cardinalidad." style="width:100%;" >}}

### Ordenar métricas por volumen {#sort-metrics-by-volume}

Ordene la tabla de métricas por una columna de volumen. Por ejemplo:
- Ordene por {{< ui >}}Est. Indexed Metrics{{< /ui >}} para encontrar los nombres de métricas con mayor volumen de métricas personalizadas indexadas.
- Ordene por {{< ui >}}Change in Volume{{< /ui >}} para encontrar los nombres de métricas con el mayor cambio en el volumen. Estas métricas pueden haber tenido picos involuntarios en el marco de tiempo seleccionado. Si recibe una alerta sobre el uso estimado de métricas personalizadas de su cuenta en tiempo real, utilice esta vista para investigar el pico.

### Compare el volumen de una métrica a lo largo del tiempo {#compare-a-metrics-volume-over-time}

{{< img src="metrics/catalog/change_in_volume_popover_2026-11-03.png" alt="La ventana emergente Change in Volume, que muestra un gráfico de las métricas personalizadas indexadas de una métrica a lo largo del tiempo y el cambio de volumen durante el período seleccionado." style="width:70%;" >}}

Utilice la columna {{< ui >}}Change in Volume{{< /ui >}} para comparar a lo largo del tiempo la cantidad de métricas personalizadas indexadas de un nombre de métrica (su cardinalidad). Un solo nombre de métrica puede emitir varias métricas personalizadas indexadas. Para obtener más información, consulte [Custom Metrics Billing][42].

Para comparar la cardinalidad de la métrica que presentó un pico a lo largo del tiempo:
1. Seleccione un marco de tiempo en la esquina superior derecha de la página. Datadog recomienda {{< ui >}}Past 1 Day{{< /ui >}} o {{< ui >}}Past 4 Weeks{{< /ui >}}.
2. En la fila de la métrica cuya cardinalidad desea ver, haga clic en el valor de la columna {{< ui >}}Change in Volume{{< /ui >}}. Se abre una ventana emergente con un gráfico que compara la cardinalidad de su métrica a lo largo del tiempo y el aumento porcentual en su pico.
3. (Opcional) Cree un monitor de cambio para `% change` a fin de alertar sobre esta métrica que presenta un pico. Para obtener más información, consulte la documentación de [Change Alert Monitor][43].

### Identifique métricas sin consultas {#identify-unqueried-metrics}

Para reducir los costos de métricas personalizadas, comience con los nombres de métricas más grandes que no se consultan activamente. Para encontrar estas métricas, seleccione un marco de tiempo en la faceta {{< ui >}}Query Activity{{< /ui >}}. La lista se filtra para mostrar solo los nombres de métricas que no se consultan en paneles, cuadernos, monitores, SLO, Metrics Explorer o la API. Ordene por {{< ui >}}Est. Indexed Metrics{{< /ui >}} para ver primero las más grandes de estas métricas.

Para reducir el volumen y el costo de estas métricas, configure sus etiquetas de forma masiva. Para obtener más información, consulte la sección [Configurar varias métricas](#configuration-of-multiple-metrics). Para obtener un flujo de trabajo completo de optimización de costos, consulte [Best Practices for Custom Metrics Governance][44].

### Custom Metrics Tags Cardinality Explorer {#custom-metrics-tags-cardinality-explorer}

{{< img src="metrics/tagsexplorer.png" alt="Custom Metrics Tags Cardinality Explorer para un nombre de métrica con picos" style="width:80%;">}}
Para determinar por qué un nombre de métrica en particular está emitiendo una gran cantidad de Custom Metrics, o tiene picos, utilice Custom Metrics Tags Cardinality Explorer. Esto le ayuda a identificar las claves de etiqueta que provocan el pico, las cuales puede excluir inmediatamente usando Metrics without Limits™ para ahorrar costos.

### Configurar varias métricas {#configuration-of-multiple-metrics}

Haga clic en {{< ui >}}Actions{{< /ui >}} sobre la tabla de métricas para configurar más de una métrica a la vez:

{{< img src="metrics/catalog/actions_menu_2026-11-04.png" alt="El menú Actions, con las opciones Manage Metric Name Filtering Rules, Manage Agent-Side Tag Aggregation Rules, Manage Percentile Aggregations y Manage Historical Metrics." style="width:60%;" >}}

* {{< ui >}}Manage Metric Name Filtering Rules{{< /ui >}} (Vista previa): Descarte métricas personalizadas por nombre en el Datadog Agent antes de la ingesta. Consulte la guía [Agent-Side Filtering for Custom Metrics][47] para obtener más información.
* {{< ui >}}Manage Agent-Side Tag Aggregation Rules{{< /ui >}} (Vista previa): Elimine etiquetas y vuelva a agregar métricas personalizadas en el Datadog Agent antes de que se envíen a Datadog. Consulte la guía [Agent-Side Tag Aggregation][48] para obtener más información.
* {{< ui >}}Manage Percentile Aggregations{{< /ui >}}: Habilite o deshabilite consultas de percentiles, umbrales y desviaciones estándar en múltiples métricas de distribución. Consulte la [Distributions page][31] para obtener más información.

{{< img src="metrics/summary/percentile_aggregations_toggle_2025-04-16.png" alt="Alternar para administrar agregaciones de percentiles" style="width:100%;">}}

* {{< ui >}}Manage Historical Metrics{{< /ui >}}: Habilite o deshabilite la ingesta de métricas históricas para completar o corregir datos de métricas anteriores. Consulte la [Historical Metrics Ingestion page][30] para obtener más información.

Para configurar etiquetas en múltiples métricas, utilice [Tag Indexing Rules][45]. Las reglas se aplican a nombres de métricas, espacios de nombres o a todas las métricas personalizadas, y rigen automáticamente las nuevas métricas que coincidan. Por ejemplo, una regla puede desindexar etiquetas que no se consultan ni se utilizan en activos. Las etiquetas desindexadas ya no se pueden consultar, pero Datadog sigue ingiriéndolas. Las configuraciones existentes de Metrics without Limits™ tienen prioridad sobre las Tag Indexing Rules.

Para crear una regla, navegue a [{{< ui >}}Metrics → Settings{{< /ui >}}][46] y haga clic en {{< ui >}}+ Create Rule{{< /ui >}}. Para configurar etiquetas en una sola métrica, consulte la sección [Metrics without Limits™](#metrics-without-limits).

### Metrics without Limits™ {#metrics-without-limits}
Metrics without Limits™ le brinda control sobre el tamaño de sus métricas personalizadas sin requerir cambios en el agente o en el nivel del código. 

**Nota**: Metrics without Limits™ solo está disponible para métricas personalizadas.

Para configurar etiquetas en una sola métrica, siga estos pasos. Para configurar etiquetas en varias métricas, consulte la sección [Configurar varias métricas](#configuration-of-multiple-metrics).

{{< img src="metrics/distributions/managetags.png" alt="Configuración de etiquetas en una distribución" style="width:80%;">}}

1. Haga clic en el nombre de su métrica personalizada en la tabla de métricas para abrir el panel lateral de detalles de la métrica.
2. Haga clic en el botón {{< ui >}}Manage Tags{{< /ui >}} para abrir el modal de configuración de etiquetas.
3. Seleccione {{< ui >}}Include tags...{{< /ui >}} o {{< ui >}}Exclude tags...{{< /ui >}} para personalizar las etiquetas que desea o no desea buscar. Para obtener más información sobre la configuración de etiquetas, consulte la documentación de [Metrics without Limits][0].
4. Visualice los efectos de su configuración de etiquetas propuesta con el estimador de cardinalidad antes de seleccionar {{< ui >}}Save{{< /ui >}}.

**Nota**: El estimador de cardinalidad requiere que la métrica tenga más de 48 horas de antigüedad.

#### Etiquetas consultables {#queryable-tags}

Después de configurar su métrica con Metrics without Limits™, puede ver qué etiquetas siguen siendo consultables. Estas son las etiquetas que contribuyen a su volumen de _Indexed Custom Metrics_. También puede volver a mostrar todas las etiquetas enviadas e ingeridas originalmente que contribuyen a su volumen de _Ingested Custom Metrics_.

## Definiciones del origen de las métricas {#metric-origin-definitions}

Esta tabla muestra la asignación entre el origen de la métrica tal como se ve en la faceta y desde dónde se envió:

| Origen de la métrica           | Enviado desde                                                                |
| ------------------------| ----------------------------------------------------------------------------- |
| Catálogo de API             | Series temporales enviadas por el producto [Catálogo][13] de Datadog desde el punto de conexión de APIM.
| APM                     | Series temporales enviadas por el producto Datadog APM para métricas generadas a partir de trazas y métricas de tramo.
| Agent                   | Series temporales enviadas por el Datadog Agent, recopiladas de [Agent integrations][10], [built-in integrations][9], [DogStatsD][32] o [custom Agent checks][33].
| Cloud Security                     | Series temporales enviadas por el producto [Cloud Security][14] de Datadog.
| Cloud Integrations      | Series temporales recopiladas de proveedores de nube como AWS, Azure y Google Cloud, etc., a partir de sus respectivas Integrations. 
| DBM                     | Series temporales enviadas por el producto [Database Monitoring][15] de Datadog, que incluye información sobre actividades/consultas/bloqueos de MySQL, Oracle y Postgres.
| DSM                     | Series temporales enviadas por el producto [Data Streams Monitoring][16] de Datadog, para métricas generadas a partir de tramos y trazas de DSM.
| Datadog Exporter        | Series temporales enviadas por el [OpenTelemetry Collector][17] o el [Datadog Exporter][18].
| Datadog Platform        | Series temporales enviadas por la ingesta de métricas que se utilizan para [informar el uso de métricas][11].
| Datadog Events                  | Series temporales generadas a partir de la plataforma Datadog Events.
| Agent Observability       | Series temporales emitidas por el producto Agent Observability utilizando el servicio `llmobs_to_metrics`.
| Logs                    | Series temporales generadas a partir de la plataforma [Logs][28] de Datadog.
| Metrics API             | Series temporales enviadas mediante el [OTLP Ingestion endpoint][21] de Datadog y el receptor OTel con contrapartes de integración de Datadog o puntos para métricas de uso estimado o el Datadog API Client.
| CNM                     | Series temporales enviadas por el producto [Cloud Network Monitoring][19] de Datadog.
| Observability Pipelines | Series temporales enviadas por [Observability Pipelines][20] de Datadog, incluidas métricas de error y rendimiento.
| Other                   | Series temporales que no tienen una contraparte de integración de DD.
| Procesos               | Series temporales generadas a partir del producto [Procesos][22] de Datadog.
| RUM                     | Series temporales generadas a partir del producto [Real User Monitoring][23] de Datadog.
| Integraciones SAAS       | Series temporales recopiladas de plataformas SAAS populares como Slack, Docker, PagerDuty, etc.
| Serverless              | Series temporales enviadas por la plataforma [Serverless][24] de Datadog, incluidas Function, App Services, Cloud Run y Container App Metrics.
| Catalog         | Series temporales enviadas por el producto [Catalog][25] de Datadog, incluidas las métricas de [Scorecard][29].
| Synthetic Monitoring    | Métricas de Synthetic Monitoring y pruebas continuas generadas a partir del producto [Synthetic Monitoring][26] de Datadog. 
| USM                     | Series temporales generadas a partir del producto [Universal Service Monitoring][27] de Datadog. 

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[0]: /es/metrics/metrics-without-limits
[1]: https://app.datadoghq.com/metric/catalog
[2]: /es/metrics/explorer/
[3]: /es/dashboards/
[4]: /es/metrics/custom_metrics/
[5]: /es/getting_started/tagging/
[6]: /es/api/latest/metrics/#edit-metric-metadata
[7]: /es/metrics/units/
[8]: /es/metrics/types/
[9]: /es/integrations/
[10]: /es/integrations/agent_metrics/
[11]: /es/account_management/billing/usage_metrics/
[13]: /es/internal_developer_portal/catalog/endpoints/
[14]: /es/security/cloud_security_management/
[15]: /es/database_monitoring/
[16]: /es/data_streams/
[17]: /es/opentelemetry/setup/collector_exporter/
[18]: /es/opentelemetry/collector_exporter/
[19]: /es/network_monitoring/cloud_network_monitoring/
[20]: /es/observability_pipelines/
[21]: /es/opentelemetry/setup/otlp_ingest_in_the_agent/
[22]: /es/integrations/process/
[23]: /es/monitors/types/real_user_monitoring/
[24]: /es/serverless/
[25]: /es/internal_developer_portal/catalog/
[26]: /es/synthetics/
[27]: /es/universal_service_monitoring/
[28]: /es/logs/
[29]: /es/internal_developer_portal/scorecards/
[30]: /es/metrics/custom_metrics/historical_metrics/#bulk-configuration-for-multiple-metrics
[31]: /es/metrics/distributions/#bulk-configuration-for-multiple-metrics
[32]: /es/metrics/custom_metrics/dogstatsd_metrics_submission/
[33]: /es/metrics/custom_metrics/agent_metrics_submission/
[36]: https://app.datadoghq.com/integrations/github/configuration
[37]: https://app.datadoghq.com/integrations/gitlab-source-code
[38]: https://app.datadoghq.com/integrations/azure-devops-source-code?subPath=configuration
[39]: https://app.datadoghq.com/source-code/repositories
[41]: /es/metrics/guide/metric_name_pricing_experience/
[42]: /es/account_management/billing/custom_metrics/
[43]: /es/monitors/types/change-alert/
[44]: /es/metrics/guide/custom_metrics_governance/
[45]: /es/metrics/guide/tag-indexing-rules/
[46]: https://app.datadoghq.com/metric/settings
[47]: /es/metrics/guide/agent-filtering-for-custom-metrics/
[48]: /es/metrics/guide/agent-side-tag-aggregation/