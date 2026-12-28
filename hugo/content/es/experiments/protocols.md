---
description: Utilice protocolos para definir valores predeterminados reutilizables
  para los experimentos, de modo que cada equipo ejecute experimentos con las mismas
  métricas, configuraciones de aleatorización y el mismo plan de análisis estadístico.
further_reading:
- link: /experiments/plan_and_launch_experiments
  tag: Documentación
  text: Planifique y lance experimentos
- link: /experiments/defining_metrics
  tag: Documentación
  text: Crear métricas de experimento
- link: /experiments/statistics/analysis_methods
  tag: Documentación
  text: Métodos de análisis
- link: https://www.datadoghq.com/blog/best-practices-for-scaling-ab-testing-with-experiment-protocols/
  tag: Blog
  text: Prácticas recomendadas para escalar pruebas A/B con protocolos de experimento
title: Estandarizar experimentos con protocolos
---
## Descripción general {#overview}

Un protocolo es una plantilla reutilizable para la configuración de experimentos. Almacena las métricas, las configuraciones de aleatorización, la duración y el plan de análisis estadístico que su equipo aplica a un tipo de experimento.

La mayoría de los equipos ejecutan los mismos tipos de experimentos repetidamente. Un equipo de producto mide el mismo conjunto de métricas para cada lanzamiento de función. Un equipo de búsqueda prueba los cambios de clasificación con el mismo método estadístico cada vez. Los protocolos capturan estas opciones una vez. Luego, los experimentadores seleccionan un protocolo en lugar de configurar cada ajuste nuevamente.

Utilice protocolos para:

- Reducir la cantidad de decisiones que toma un experimentador al crear un experimento.
- Aplicar las mismas métricas y el mismo método estadístico en un grupo de experimentos.
- Ofrecer a los equipos un conjunto de diseños de experimentos aprobados para elegir.

## Requisitos previos {#prerequisites}

Antes de comenzar, asegúrese de tener:

- Acceso a los [permisos][11] correctos. El permiso `product_analytics_experiments_read` otorga acceso de lectura. El permiso `product_analytics_experiments_write` otorga acceso para crear, editar, publicar, archivar y eliminar protocolos.
- Un [tipo de sujeto][3] para establecer el nivel en el que Datadog aleatoriza los experimentos.
- (Opcional) Una o más [métricas de experimento][2] para establecer las métricas de decisión para cada experimento.

## Crear un protocolo {#create-a-protocol}

Para crear un protocolo:

1. Navegue a [{{< ui >}}Experiments{{< /ui >}} > {{< ui >}}Protocols{{< /ui >}}][1] en Datadog Product Analytics.
1. Haga clic en {{< ui >}}Create Protocol{{< /ui >}} para abrir el cuadro de diálogo.
1. Ingrese un {{< ui >}}Protocol name{{< /ui >}}. El nombre debe ser único en su organización.
1. (Opcional) Ingrese una {{< ui >}}Description{{< /ui >}} que explique cuándo usar el protocolo.
1. Haga clic en {{< ui >}}Create Protocol{{< /ui >}}.

Datadog crea el protocolo como un borrador y abre su página de configuración. Continúe con [Configure el protocolo][10].

{{< img src="/product_analytics/experiment/protocols/exp_protocols_list.png" alt="La página Protocols que muestra un botón Create Protocol, un campo de filtro, un filtro Status configurado en Draft y Published, y una tabla que enumera los protocolos publicados y en borrador con columnas para el nombre del protocolo, estado, tipo de sujeto, métrica principal, recuento de experimentos y hora de la última actualización. Las filas incluyen protocolos publicados como Pricing and promotions test y Backend migration guardrail, y un protocolo en borrador llamado Search Engine Optimization." style="width:90%;" >}}

## Configure el protocolo {#configure-the-protocol}

La página de configuración presenta seis pasos numerados. Datadog guarda sus cambios en un protocolo en borrador a medida que trabaja, por lo que no hay una acción de guardado por separado.

El pie de página realiza un seguimiento de su progreso. Muestra {{< ui >}}Required steps complete{{< /ui >}} cuando el protocolo está listo para publicarse. Hasta entonces, indica los pasos que aún necesitan información, como {{< ui >}}Complete steps 1 and 2{{< /ui >}}.

{{< img src="/product_analytics/experiment/protocols/exp_protocols_setup.png" alt="La página de configuración de un protocolo en borrador llamado Cart Optimization, que muestra el paso 1, Protocol details, con un nombre, una descripción y un propietario, y el paso 2, Decision metric defaults, con una métrica principal y dos métricas secundarias. El pie de página muestra \"Required steps complete\" junto a un botón \"Publish\"." style="width:90%;" >}}

### Paso 1: Detalles del protocolo {#step-1-protocol-details}

Establezca la identidad del protocolo.

1. Revise o edite el {{< ui >}}Protocol name{{< /ui >}}. Este campo es obligatorio.
1. (Opcional) Edite el {{< ui >}}Description{{< /ui >}}.

El campo {{< ui >}}Owner{{< /ui >}} muestra al usuario que creó el protocolo. Este campo es de solo lectura.

### Paso 2: Valores predeterminados de la métrica de decisión {#step-2-decision-metric-defaults}

Establezca las métricas que miden el resultado de los experimentos creados a partir de este protocolo.

1. Utilice el menú desplegable {{< ui >}}Calculate metrics by{{< /ui >}} para revisar o cambiar el tipo de sujeto. Datadog establece este campo en el tipo de sujeto predeterminado de su organización cuando crea el protocolo. El campo no puede estar vacío.
1. (Opcional) En {{< ui >}}Primary metric{{< /ui >}}, haga clic en {{< ui >}}Select a primary metric{{< /ui >}} y elija la métrica que mide el resultado principal. Datadog utiliza esta métrica para determinar si un experimento tiene éxito.
1. (Opcional) En {{< ui >}}Secondary metrics{{< /ui >}}, haga clic en {{< ui >}}Add secondary metrics{{< /ui >}} para agregar métricas de protección. Las métricas de protección verifican si hay daños no deseados en otras áreas, como el rendimiento, la participación o los ingresos.

El tipo de sujeto es el único campo obligatorio en este paso. Puede publicar un protocolo que no tenga una métrica principal, y los experimentadores eligen entonces las métricas de decisión en cada experimento. Establezca una métrica principal cuando desee que cada experimento creado a partir del protocolo mida el mismo resultado.

Una métrica puede ser la métrica principal o una métrica secundaria, pero no ambas.

Si cambia el tipo de sujeto después de seleccionar las métricas, Datadog abre el cuadro de diálogo {{< ui >}}Change subject type?{{< /ui >}}. El cuadro de diálogo enumera las métricas que no son compatibles con el nuevo tipo de sujeto. Datadog elimina esas métricas del protocolo cuando usted confirma.

{{< img src="/product_analytics/experiment/protocols/exp_protocols_decision_metrics.png" alt="El paso Decision metric defaults de un protocolo muestra el menú desplegable Calculate metrics by configurado en User, la métrica principal Add to Cart Conversion y dos métricas secundarias: Checkout Conversion y Revenue." style="width:80%;" >}}

### Paso 3: Métricas adicionales para agregar a cada experimento {#step-3-additional-metrics-to-add-to-every-experiment}

Agregue métricas que Datadog adjunta a cada experimento además de las métricas de decisión.

1. (Opcional) Active {{< ui >}}Set maximum number of metrics on the experiment to:{{< /ui >}} e ingrese un número entero positivo. Datadog impide que los experimentadores superen este límite en los experimentos creados a partir del protocolo.
1. (Opcional) Agregue un grupo de métricas:
   1. Haga clic en {{< ui >}}Add metric group{{< /ui >}} para abrir el selector de métricas, luego seleccione las métricas que desea incluir. Datadog crea el grupo después de que usted selecciona las métricas.
   1. Ingrese un nombre para el grupo en el campo que aparece.
   1. Para agregar más métricas a un grupo existente, haga clic en {{< ui >}}Add Metrics{{< /ui >}} en ese grupo.
1. (Opcional) Repita para crear más grupos.

Los grupos de métricas organizan las métricas relacionadas en la página de resultados del experimento.

### Paso 4: Valores predeterminados de aleatorización {#step-4-randomization-defaults}

Establezca cómo Datadog divide el tráfico para los experimentos creados a partir de este protocolo. La configuración de {{< ui >}}Environment{{< /ui >}} y {{< ui >}}Targeting rules{{< /ui >}} se aplica solo a los Feature Flags de Datadog.

1. (Opcional) Seleccione un {{< ui >}}Environment{{< /ui >}} del menú desplegable. Debe seleccionar un entorno antes de poder configurar las reglas de segmentación o la exposición al tráfico.
1. (Opcional) En {{< ui >}}Targeting rules{{< /ui >}}, agregue filtros para limitar la audiencia del experimento mediante atributos personalizados, como el rol de usuario o el nivel de suscripción.
1. En {{< ui >}}Traffic exposure{{< /ui >}}, establezca el porcentaje de usuarios coincidentes que se incluirán en el experimento. También puede definir pasos de despliegue para aumentar el tráfico con el tiempo.
1. (Opcional) Active {{< ui >}}Require splitting traffic equally between variants{{< /ui >}}. Esto registra que los experimentos creados a partir del protocolo deben usar una división de variantes equitativa.

{{< img src="/product_analytics/experiment/protocols/exp_protocols_randomization.png" alt="El paso Randomization defaults de un protocolo muestra el menú desplegable Environment configurado en Production, una sección Targeting rules con las opciones Add Filter y Add Saved Filter, Traffic exposure configurada en 100% del tráfico segmentado con la opción Add Rollout Steps y un interruptor para exigir que el tráfico se divida equitativamente entre las variantes." style="width:80%;" >}}

### Paso 5: Duración predeterminada {#step-5-duration-default}

Establezca cuánto tiempo se ejecutan los experimentos creados a partir de este protocolo.

1. (Opcional) Haga clic en {{< ui >}}Add a duration{{< /ui >}}, luego ingrese un número y seleccione una unidad. Este valor se convierte en la duración objetivo del experimento. Para establecer una duración mínima del experimento, primero debe establecer esta duración predeterminada.
1. En {{< ui >}}Enforcements{{< /ui >}}, establezca las expectativas para la duración del experimento:
   - Active {{< ui >}}Enforce a minimum experiment duration of{{< /ui >}}, luego ingrese un número y seleccione {{< ui >}}days{{< /ui >}} o {{< ui >}}weeks{{< /ui >}}. Establezca primero una duración predeterminada, ya que la duración mínima no puede excederla.
   - Active {{< ui >}}Require a duration to start the experiment{{< /ui >}} para registrar que los experimentos creados a partir del protocolo necesitan una duración.

Datadog bloquea {{< ui >}}Require a duration to start the experiment{{< /ui >}} en la posición de encendido cuando establece una duración mínima o cuando el método de intervalo de confianza requiere una duración.

### Paso 6: Valores predeterminados de las configuraciones adicionales {#step-6-additional-setting-defaults}

Configure las notificaciones, el plan de análisis estadístico y las propiedades disponibles para el análisis dimensional.

Datadog completa previamente el plan de análisis estadístico a partir de la configuración de análisis de experimentos predeterminada de su organización.

#### Notifications {#notifications}

En {{< ui >}}Notifications{{< /ui >}}, use el menú desplegable {{< ui >}}Recipients{{< /ui >}} para seleccionar quién recibe las notificaciones. Después de agregar un destinatario, aparece la lista {{< ui >}}Notify when{{< /ui >}} con todos los activadores seleccionados. Desmarque los activadores que no desee o haga clic en {{< ui >}}Select all{{< /ui >}} para restablecerlos.

Los activadores disponibles son:

| Activador | Descripción |
| --- | --- |
| {{< ui >}}Experiment started{{< /ui >}} | Un experimento comienza. |
| {{< ui >}}Experiment issue detected{{< /ui >}} | Datadog detecta un problema con un experimento. |
| {{< ui >}}Warehouse data pipeline issue detected{{< /ui >}} | Datadog detecta un problema en la canalización de datos del almacén. |
| {{< ui >}}Experiment results are statistically significant{{< /ui >}} | Una métrica alcanza significancia estadística. |
| {{< ui >}}Experiment reached target duration{{< /ui >}} | Un experimento se ejecuta durante su duración objetivo. |
| {{< ui >}}Experiment winner rolled out{{< /ui >}} | Un equipo implementa la variante ganadora. |
| {{< ui >}}Sample size calculator run completed{{< /ui >}} | Un cálculo de tamaño de muestra finaliza. |

Datadog copia esta configuración de notificaciones a cada experimento creado a partir del protocolo, y los experimentadores pueden ajustar los destinatarios posteriormente.

Para eliminar las notificaciones del protocolo, borre todos los destinatarios o borre todos los activadores.

#### Plan de análisis estadístico {#statistical-analysis-plan}

Para obtener orientación sobre cómo elegir un método, consulte [Métodos de análisis][4].

1. Seleccione un método en el menú desplegable {{< ui >}}Confidence interval method{{< /ui >}}: {{< ui >}}Sequential{{< /ui >}}, {{< ui >}}Fixed Sample{{< /ui >}}, {{< ui >}}Sequential Hybrid{{< /ui >}} o {{< ui >}}Bayesian{{< /ui >}}.
1. Seleccione un porcentaje en el menú desplegable {{< ui >}}Confidence level{{< /ui >}}.
1. Active o desactive {{< ui >}}Enable CUPED calculation{{< /ui >}}. [CUPED][5] utiliza datos previos al experimento de cada sujeto para reducir la varianza de la métrica.
1. Para controlar la tasa de error familiar, active {{< ui >}}Enable multiple testing correction{{< /ui >}}. Para obtener más detalles, consulte [Corrección de pruebas múltiples][6].
   - Esta configuración no está disponible cuando selecciona el método {{< ui >}}Bayesian{{< /ui >}}.

#### Propiedades de análisis dimensional {#dimensional-analysis-properties}

En {{< ui >}}Properties to compute for dimensional analysis{{< /ui >}}, seleccione las propiedades que los experimentadores utilizan para filtrar y comparar resultados. Para agregar una propiedad que no esté en la lista, escriba su nombre y haga clic en la opción para agregarla como una propiedad personalizada. Para obtener más información, consulte [Desglosar métricas por propiedad][7].

{{< img src="/product_analytics/experiment/protocols/exp_protocols_additional_settings.png" alt="Los valores predeterminados de duración y de las configuraciones adicionales de un protocolo, que muestran una duración mínima del experimento de 12 días y un plan de análisis estadístico con un método de intervalo de confianza secuencial, un nivel de confianza del 95%, el cálculo de CUPED habilitado y la corrección de pruebas múltiples deshabilitada." style="width:80%;" >}}

## Publicar un protocolo {#publish-a-protocol}

Los experimentadores solo pueden seleccionar protocolos publicados. Para publicar un protocolo:

1. Complete los pasos requeridos. El pie de página muestra {{< ui >}}Required steps complete{{< /ui >}}.
1. Haga clic en {{< ui >}}Publish{{< /ui >}}.

Datadog verifica que las métricas, el tipo de sujeto, el entorno y otras referencias en el protocolo aún existan. Si falta una referencia, la publicación falla y Datadog informa el problema.

Después de publicar, el protocolo se abre en una vista de solo lectura con una pestaña {{< ui >}}Overview{{< /ui >}} y una pestaña {{< ui >}}Experiments{{< /ui >}}. La pestaña {{< ui >}}Experiments{{< /ui >}} enumera los experimentos que utilizan el protocolo.

## Crear un experimento a partir de un protocolo {#create-an-experiment-from-a-protocol}

Para aplicar un protocolo a un nuevo experimento:

1. Vaya a [{{< ui >}}Experiments{{< /ui >}} > {{< ui >}}Experiment List{{< /ui >}}][8] y haga clic en {{< ui >}}Create Experiment{{< /ui >}}.
1. Ingrese un {{< ui >}}Experiment name{{< /ui >}}.
1. En {{< ui >}}Protocol{{< /ui >}}, seleccione un protocolo. La lista contiene solo protocolos publicados. Utilice el campo de filtro para buscar por nombre, descripción, tipo de sujeto o métrica principal.
   - Para crear un experimento sin un protocolo, seleccione {{< ui >}}Start from scratch{{< /ui >}}.
1. Revise el panel de resumen, que muestra los valores predeterminados que aplica el protocolo.
1. Haga clic en {{< ui >}}Create Draft Experiment{{< /ui >}}.

También puede comenzar desde el protocolo mismo. En un protocolo publicado, abra la pestaña {{< ui >}}Experiments{{< /ui >}} y haga clic en {{< ui >}}Create Experiment from Protocol{{< /ui >}}.

{{< img src="/product_analytics/experiment/protocols/exp_protocols_create_experiment.png" alt="El cuadro de diálogo Crear nuevo borrador de experimento abierto desde un protocolo, que muestra un campo de nombre de experimento y una selección de protocolo bloqueada para Pricing and promotions test, junto con un panel de resumen que enumera la métrica de decisión y los valores predeterminados de métrica adicionales que aplica el protocolo." style="width:90%;" >}}

### Lo que aplica el protocolo {#what-the-protocol-applies}

Cuando crea un experimento a partir de un protocolo, Datadog aplica esta configuración:

| Configuración | Efecto en el experimento |
| --- | --- |
| Tipo de sujeto | Establece la unidad de aleatorización para el experimento. |
| Métricas primarias y secundarias | Adjunta las métricas de decisión al experimento. |
| Grupos de métricas | Adjunta los grupos de métricas adicionales al experimento. |
| Plan de análisis estadístico | Establece el método de intervalo de confianza, el nivel de confianza, CUPED y la corrección de pruebas múltiples. |
| Duración | Establece la duración objetivo del experimento a partir del valor predeterminado del protocolo y aplica la duración mínima. Datadog convierte una duración mínima establecida en semanas a días. |
| Valores predeterminados de aleatorización | Rellena previamente el entorno, las reglas de segmentación y la exposición al tráfico en la página de configuración del experimento. |
| Notifications | Copia los destinatarios de notificaciones y los activadores del protocolo al experimento. |
| Propiedades de análisis dimensional | Hace que las propiedades seleccionadas estén disponibles para desglosar los resultados. |

Datadog registra qué protocolo utiliza un experimento. Para encontrar estos experimentos, utilice el filtro {{< ui >}}Protocol{{< /ui >}} en la lista de experimentos.

Continúe a [Planificar y lanzar experimentos][9] para agregar un marcador e iniciar el experimento.

## Editar un protocolo publicado {#edit-a-published-protocol}

Para cambiar un protocolo publicado:

1. Abra el protocolo desde la página [{{< ui >}}Protocols{{< /ui >}}][1].
1. Haga clic en {{< ui >}}Edit{{< /ui >}}.
1. Actualice la configuración.
1. Haga clic en {{< ui >}}Save Changes{{< /ui >}}, o haga clic en {{< ui >}}Cancel{{< /ui >}} para descartar sus ediciones.

Sus cambios se aplican a los experimentos creados después de que guarde. Los experimentos existentes mantienen la configuración del protocolo con la que fueron creados.

## Administrar protocolos {#manage-protocols}

Abra un protocolo y use el menú de acciones. Las acciones disponibles son {{< ui >}}Duplicate protocol{{< /ui >}}, {{< ui >}}Archive protocol{{< /ui >}} y {{< ui >}}Delete protocol{{< /ui >}}. Las mismas acciones aparecen como {{< ui >}}Duplicate{{< /ui >}}, {{< ui >}}Archive{{< /ui >}} y {{< ui >}}Delete{{< /ui >}} en el menú de acciones en cada fila de la lista [{{< ui >}}Protocols{{< /ui >}}][1], donde {{< ui >}}Archive{{< /ui >}} aparece solo para protocolos publicados.

### Duplicar un protocolo {#duplicate-a-protocol}

Al duplicar un protocolo, se copia la configuración en un nuevo borrador y se abre. Datadog asigna un nombre predeterminado a la copia; cámbielo en [Paso 1: Detalles del protocolo][12] si desea un nombre diferente. Duplicar es útil cuando necesita una variación de un diseño aprobado.

### Archivar un protocolo {#archive-a-protocol}

Archive un protocolo para ocultarlo del selector de protocolos de modo que los experimentadores no puedan seleccionarlo para nuevos experimentos. Los experimentos que ya usan el protocolo mantienen su configuración y continúan ejecutándose.

**Nota**: El archivado no se puede deshacer.

### Eliminar un protocolo {#delete-a-protocol}

Elimine un protocolo para quitarlo permanentemente. Datadog le pide que confirme antes de eliminarlo. Al eliminarlo, su nombre queda disponible para volver a usarlo.

No puede eliminar un protocolo al que hacen referencia los experimentos. Archívelo en su lugar.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/product-analytics/experiments/protocols
[2]: /es/experiments/defining_metrics
[3]: /es/experiments/concepts/subject_types
[4]: /es/experiments/statistics/analysis_methods
[5]: /es/experiments/statistics/cuped
[6]: /es/experiments/statistics/multiple_testing_correction
[7]: /es/experiments/metric_property_breakouts
[8]: https://app.datadoghq.com/product-analytics/experiments
[9]: /es/experiments/plan_and_launch_experiments
[10]: #configure-the-protocol
[11]: /es/account_management/rbac/permissions/#product-analytics
[12]: #step-1-protocol-details