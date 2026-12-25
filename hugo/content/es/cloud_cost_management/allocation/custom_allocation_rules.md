---
aliases:
- /es/cloud_cost_management/custom_allocation_rules
description: Asigne los costos de la nube según reglas de asignación personalizadas.
further_reading:
- link: https://docs.datadoghq.com/cloud_cost_management/?tab=aws#overview
  tag: Documentación
  text: Cloud Cost Management
- link: https://www.datadoghq.com/blog/cloud-cost-management-ai-costs/
  tag: Blog
  text: Atribuya los costos de IA entre proveedores con Datadog Cloud Cost Management
- link: https://www.datadoghq.com/blog/finops-at-datadog/
  tag: Blog
  text: Cómo hemos creado una práctica de FinOps exitosa en Datadog
title: Reglas de asignación personalizadas
---
## Descripción general {#overview}

Las reglas de asignación personalizadas le permiten dividir y asignar costos compartidos a cualquier etiqueta disponible, como equipos, proyectos o entornos, lo que permite un showback y chargeback precisos.

Están disponibles los siguientes métodos de asignación:

 | Método de asignación | Descripción | Caso de uso | Ejemplo |
 | ----------------  | ----------- | -------- | --------|
 | Uniforme  | Divida los costos de manera uniforme entre todos los destinos. | Escenarios donde a cada equipo, proyecto o entorno se le debe cobrar el mismo monto por un costo compartido. | Los costos de soporte sin etiqueta se asignan de manera uniforme a los equipos `teamA`, `teamB` y `teamC`. |
 | Personalizado  | Divida los costos para cada destino según los porcentajes que usted defina. | Escenarios donde las reglas o acuerdos empresariales dictan cuánto debe pagar cada equipo. | Los costos de soporte sin etiqueta se asignan un 60 % a `teamA`, un 30 % a `teamB` y un 10 % a `teamC`. |
 | Proporcional al gasto | Divida los costos según la parte del gasto total de cada destino. | Escenarios donde los equipos deben pagar en proporción a su gasto real. | Los costos de soporte sin etiqueta se asignan a los equipos `teamA`, `teamB` y `teamC` según su proporción del gasto total en Amazon EC2.|
 | Dinámico por métrica  | Divida los costos según la parte del uso total de cada destino. | Escenarios donde los equipos deben pagar en proporción a su uso real. | Los costos compartidos de PostgreSQL se asignan según el tiempo total de ejecución de consultas por equipo. |

Las reglas de asignación personalizadas se ejecutan después de [Tag Pipelines][1], lo que permite realizar asignaciones de costos en las etiquetas definidas por el usuario más recientes. Los costos se asignan diariamente. Las asignaciones de costos se pueden aplicar a los costos de AWS, Google Cloud, Azure y Oracle Cloud, así como a cualquier proveedor SaaS que haya configurado.

Puede administrar las reglas de asignación personalizadas mediante la [API][4], [Terraform][5] o directamente en Datadog siguiendo las instrucciones a continuación.

## Crear una regla de asignación personalizada {#create-a-custom-allocation-rule}

### Paso 1: Definir la fuente {#step-1-define-the-source}

1. Vaya a [{{< ui >}}Cloud Cost{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Custom Allocation Rules{{< /ui >}}][2] y haga clic en {{< ui >}}Add New Rule{{< /ui >}} para comenzar.
2. En el menú desplegable, seleccione los costos compartidos que desea asignar.

   _Ejemplo: Costos de soporte sin etiquetas, costos de base de datos compartidos._

**Nota:** Cuando define varios filtros de fuente, se combinan con lógica **AND**: una línea de costo debe coincidir con **todas** las condiciones de filtro para ser seleccionada para la asignación. Dentro de un mismo filtro, las condiciones `in` y `not in` utilizan lógica **OR**, coincidiendo con **cualquiera** de los valores enumerados. Por ejemplo, filtrar por `aws_product is ec2` y `aws_usage_type in [BoxUsage:m7g.16xlarge, BoxUsage:c6g.8xlarge]` selecciona los costos donde el producto es EC2 **AND** el tipo de uso es cualquiera de esos tipos de instancia. Para aplicar lógica OR entre diferentes etiquetas, cree reglas de asignación independientes.


### Paso 2: Elija un método de asignación {#step-2-choose-an-allocation-method}

A continuación, se describe cómo funciona cada método de asignación con ejemplos.

{{< tabs >}}

{{% tab "Uniforme" %}}

{{< img src="cloud_cost/custom_allocation_rules/even_diagram.png" alt="Diagrama que ilustra la estrategia de división uniforme" style="width:70%;" >}}

Con la estrategia uniforme, los costos se asignan de manera uniforme a sus etiquetas de destino. [Aplique un filtro](#step-4---optional-apply-filters) para refinar qué parte de la factura determina las proporciones.

{{< img src="cloud_cost/custom_allocation_rules/ui-even.png" alt="La estrategia de división uniforme tal como se ve en Datadog" style="width:90%;" >}}

{{% /tab %}}

{{% tab "Porcentaje personalizado" %}}

{{< img src="cloud_cost/custom_allocation_rules/custom_percentage_diagram.png" alt="Diagrama que ilustra la estrategia de división uniforme" style="width:70%;" >}}

Con la estrategia de porcentaje personalizado, puede definir porcentajes personalizados estáticos para las etiquetas de destino que seleccione. Por ejemplo, si tiene 3 destinos (`teamA`, `teamB`, `teamC`), puede asignar el 60 % a `teamA`, el 30 % a `teamB` y el 10 % a `teamC`.

{{< img src="cloud_cost/custom_allocation_rules/ui-custom.png" alt="La estrategia de división uniforme tal como se ve en Datadog" style="width:90%;" >}}

{{% /tab %}}

{{% tab "Proporcional" %}}

{{< img src="cloud_cost/custom_allocation_rules/proportional_diagram-2.png" alt="Diagrama que ilustra la estrategia de división proporcional" style="width:70%;" >}}

Los costos se asignan según el gasto proporcional de los valores de destino. Al igual que con la asignación uniforme, puede personalizar aún más su asignación configurando filtros y particiones.

En el diagrama anterior, la barra rosa representa un filtro en la asignación de costos. Con este filtro aplicado, las tarifas de soporte de EC2 se dividen entre los equipos _según la participación de cada equipo en el gasto general de EC2_.

Para crear una regla para esta asignación, puede:

- Definir los costos a asignar (fuente): tarifas de soporte de EC2 (`aws_product:support`).
- Elegir el método de asignación: {{< ui >}}Proportional by spend{{< /ui >}}.
- Elegir la [etiqueta de destino](#step-3---define-the-destination) por la cual dividir sus costos: Usuario (`User A`, `User B`, `User C`).
- Refinar la asignación aplicando [filtros](#step-4---optional-apply-filters): EC2 (`aws_product:ec2`).
- Crear subasignaciones mediante la [partición](#step-5---optional-apply-a-partition) de la regla de asignación: entorno (`env`).

También puede especificar cómo deben particionarse las proporciones de costos para garantizar asignaciones específicas por segmento. Por ejemplo, si particiona sus costos por entorno usando etiquetas como `staging` y `production`, las proporciones se calculan por separado para cada entorno. Esto garantiza que las asignaciones se basen en las proporciones específicas dentro de cada partición.

{{< img src="cloud_cost/custom_allocation_rules/ui-proportional-by-spend.png" alt="La estrategia de división proporcional tal como se ve en Datadog" style="width:90%;" >}}

{{% /tab %}}

{{% tab "Dinámico por métrica" %}}

<div class="alert alert-info">El método de asignación Dinámico por métrica requiere un <a href="https://www.datadoghq.com/pricing/?product=cloud-cost-management#products">plan CCM Enterprise</a>.</div>

{{< img src="cloud_cost/custom_allocation_rules/dynamic_diagram.png" alt="Diagrama que ilustra la estrategia dinámica por métrica" style="width:70%;" >}}

La asignación basada en métricas brinda la capacidad de dividir los costos según las [consultas de métricas][1] de Datadog. Al usar métricas de rendimiento para asignar gastos, puede asignar costos con mayor precisión según los patrones de uso de la aplicación.

Por ejemplo, esta consulta de métricas de PostgreSQL `sum:postgresql.queries.time{*} by {user}.as_count()` rastrea el tiempo total de ejecución de consultas por usuario. Los valores relativos se utilizan luego para determinar qué proporción de los costos totales de PostgreSQL debe asignarse a cada usuario.

Para crear una regla para esta asignación, podría:

- Definir los costos a asignar (fuente): costos de PostgreSQL (`azure_product_family:dbforpostgresql`).
- Elegir el método de asignación: {{< ui >}}Dynamic by metric{{< /ui >}}
- Elegir la [etiqueta de destino](#step-3---define-the-destination) por la cual dividir sus costos: Usuario (`User A`, `User B`, `User C`).
- Definir la consulta de métrica utilizada para dividir los costos de la fuente: tiempo de ejecución de consultas por usuario (`sum:postgresql.queries.time{*}` por `{user}.as_count`).
- Crear subasignaciones mediante la [partición](#step-5---optional-apply-a-partition) de la regla de asignación: entorno (`env`).

{{< img src="cloud_cost/custom_allocation_rules/ui-dynamic-by-metric.png" alt="La estrategia de división dinámica por métrica tal como se ve en Datadog" style="width:90%;" >}}

[1]: /es/metrics/#querying-metrics

{{% /tab %}}

{{< /tabs >}}

### Paso 3: Definir el destino {#step-3-define-the-destination}

Decida qué dimensiones, como `team`, `department` o `service`, reciben los costos asignados. Por ejemplo:

Puede seleccionar varios valores para su etiqueta de destino. Por ejemplo, si selecciona la etiqueta `team`, puede elegir equipos específicos como `teamA`, `teamB` y `teamC` para recibir los costos asignados.

### Paso 4: (opcional) Aplicar filtros {#step-4-optional-apply-filters}

Aplique un filtro en toda la regla de asignación. Los filtros le ayudan a dirigir la regla de asignación al subconjunto relevante de su gasto en la nube.

_Ejemplo: Aplique la asignación de costos solo cuando el entorno sea de producción._

- {{< ui >}}Proportional by spend{{< /ui >}}: Digamos que usted asigna costos compartidos a la etiqueta de equipo, proporcionalmente a cuánto gasta cada equipo. Puede agregar un filtro para crear una asignación de costos proporcional a lo que gasta el equipo cuando `aws_product` es `ec2`.
- {{< ui >}}Dynamic by metric{{< /ui >}}: Digamos que usted asigna costos compartidos de PostgreSQL a la etiqueta de servicio, proporcionalmente al tiempo de ejecución de consultas de cada servicio. Puede agregar un filtro para crear una asignación de costos que solo se aplique cuando `environment` sea `production`.

### Paso 5 - (opcional) Aplique una partición {#step-5-optional-apply-a-partition}

El particionamiento le permite dividir una única regla de asignación en múltiples subasignaciones. Por ejemplo, en lugar de crear reglas separadas para cada entorno (como producción y preproducción), puede crear una regla que esté particionada por `environment`. Cada subasignación particionada utiliza la misma estructura de asignación, pero se aplica solo a los costos que coinciden con ese valor de etiqueta.

**Nota**: Para Dynamic by Metric, la etiqueta que seleccione para particionar debe existir tanto en sus datos de costo en la nube como en los de métricas.

{{< tabs >}}

{{% tab "Asignación equitativa" %}}

Con esta partición, se aplica la misma regla de asignación equitativa a cada entorno.

{{< img src="cloud_cost/custom_allocation_rules/even_partition_diagram.png" alt="Diagrama que ilustra la estrategia de división equitativa con particionamiento" style="width:100%;" >}}

{{% /tab %}}

{{% tab "Asignación proporcional" %}}

Con esta partición, se aplica la misma regla de asignación proporcional a cada entorno.

{{< img src="cloud_cost/custom_allocation_rules/proportional_partition_diagram-2.png" alt="Diagrama que ilustra la estrategia de división proporcional con particionamiento" style="width:100%;" >}}

{{% /tab %}}

{{% tab "Asignación dinámica por métrica" %}}

Con esta partición, se aplica la misma regla de asignación dinámica por métrica a cada entorno.

{{< img src="cloud_cost/custom_allocation_rules/dynamic_partition_diagram.png" alt="Diagrama que ilustra la estrategia de división dinámica con particionamiento" style="width:100%;" >}}

{{% /tab %}}

{{< /tabs >}}

## Administración de reglas {#managing-rules}
Las reglas se pueden modificar y eliminar en la [sección Custom Allocation Rules][2] de la página de configuración de Cloud Cost. Todos los campos, excepto el nombre de la regla, se pueden volver a configurar.

Cuando elimina una regla de asignación personalizada, la asignación asociada se elimina automáticamente de los datos del mes actual y del mes anterior en un plazo de 24 horas. Para eliminar asignaciones de datos más antiguos, comuníquese con el [soporte de Datadog][3] para solicitar un backfill.

También puede deshabilitar una regla de asignación personalizada sin eliminarla.

Las reglas se aplican en el mismo orden en que se muestran en la lista.

## Visualice sus asignaciones {#visualize-your-allocations}
Los cambios en las reglas de asignación personalizadas pueden tardar hasta 24 horas en aplicarse. Una vez aplicadas, las nuevas asignaciones pueden verse en todo Cloud Cost Management. Los costos asignados personalizados también incluyen una etiqueta `allocated_by_rule` que indica el nombre de la regla que aplicó la asignación.

{{< img src="cloud_cost/custom_allocation_rules/visualize_your_allocations-1.png" alt="Vea sus asignaciones en todo Datadog" style="width:90%;" >}}

## Lecturas adicionales {#further-reading}
{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/cloud_cost_management/allocation/tag_pipelines/
[2]: https://app.datadoghq.com/cost/settings/custom-allocation-rules
[3]: https://www.datadoghq.com/support/
[4]: https://registry.terraform.io/providers/DataDog/datadog/latest/docs/resources/custom_allocation_rule
[5]: /es/api/latest/cloud-cost-management/#create-custom-allocation-rule