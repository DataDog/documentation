---
further_reading:
- link: /gpu_monitoring/setup
  tag: Documentación
  text: Configure el seguimiento de GPU
- link: https://www.datadoghq.com/blog/datadog-gpu-monitoring/
  tag: Blog
  text: Optimice y solucione problemas de infraestructura de IA con Datadog GPU Monitoring
- link: https://www.datadoghq.com/blog/monitor-tas-and-gang-scheduling-for-ai-training-in-kubernetes/
  tag: Blog
  text: Haga un seguimiento de TAS y de la programación de grupos para el entrenamiento
    de IA en Kubernetes.
- link: https://www.datadoghq.com/blog/how-kubernetes-dra-can-improve-gpu-utilization-and-cut-costs/
  tag: Blog
  text: Cómo Kubernetes DRA puede mejorar la utilización de GPU y reducir costos
- link: https://www.datadoghq.com/architecture/gpu-monitoring/
  tag: Centro de arquitectura
  text: Arquitectura de referencia de seguimiento de GPU
title: Seguimiento de GPU
---
## Descripción general {#overview}
El [GPU Monitoring][1] de Datadog le ayuda a comprender y optimizar el rendimiento, el estado y el costo de su flota de GPU y las cargas de trabajo de IA que se ejecutan en ella, todo en un solo lugar. Con GPU Monitoring, usted puede:

- Obtener una visibilidad unificada de las GPU en toda la flota, tanto en proveedores de nube como en instalaciones locales y proveedores de neocloud.
- Identificar los factores clave de las ineficiencias de GPU y el gasto innecesario por equipo, servicio, clúster y más.
- Mejorar la capacidad de procesamiento y el rendimiento de las cargas de trabajo de entrenamiento e inferencia de IA que se ejecutan en sus GPU.
- Detectar oportunidades de optimización, como dispositivos inactivos y procesos zombis, para reducir el gasto innecesario.

GPU Monitoring admite flotas implementadas en los principales proveedores de nube (AWS, GCP, Azure, Oracle Cloud), en instalaciones locales o a través de plataformas de GPU como servicio como CoreWeave y Lambda Labs. No necesita configurar manualmente herramientas de proveedores individuales como DCGM de NVIDIA.

Puede acceder a información sobre su flota de GPU implementando el Datadog Agent en sus servidores acelerados por GPU. Para obtener instrucciones de configuración, consulte [Set up GPU Monitoring][2].

## Capacidades clave {#key-capabilities}

### Planifique la capacidad con confianza {#capacity-plan-with-confidence}

{{< callout url="https://www.datadoghq.com/product-preview/gpu-monitoring-capacity-planning/" >}}
[Capacity Planning](/gpu_monitoring/capacity_planning) en GPU Monitoring está en Early Access Preview. Complete el formulario para solicitar acceso.
{{< /callout >}}

Visualice el tamaño y el gasto de toda su flota en hiperescaladores, instalaciones locales y proveedores de neocloud.

{{< img src="gpu_monitoring/funnel-3.png" alt="Visualización de embudo titulada 'Su flota de GPU de un vistazo'. Muestra los dispositivos totales, activos y efectivos. Resalta los núcleos de GPU subutilizados y los dispositivos inactivos." style="width:100%;" >}}

- Atribuya el uso y las cuotas de GPU por equipo, servicio o cualquier etiqueta para asignar la capacidad de manera más justa entre los equipos y distinguir la escasez de capacidad de las ineficiencias.
- Identifique la contención de recursos y pronostique la demanda para cada tipo de GPU a fin de acortar los ciclos de adquisición y hacer que el gasto sea más predecible.
- Diagnostique por qué las cargas de trabajo se retrasan o se expulsan.

{{< img src="gpu_monitoring/device_allocation.png" alt="Gráficos para ayudar a visualizar la asignación de GPU. Un gráfico de líneas titulado 'Asignación de dispositivos a lo largo del tiempo', que traza los recuentos de dispositivos totales/asignados/activos, incluido un pronóstico futuro de 4 semanas. Un gráfico de anillos titulado 'Desglose de instancias de proveedores de nube', que muestra la prevalencia de instancias de proveedores de nube en toda la flota. Un 'Desglose por tipo de dispositivo' que muestra los dispositivos asignados/totales para varios dispositivos GPU." style="width:100%;" >}}

### Maximice la capacidad de procesamiento de las cargas de trabajo de IA {#maximize-ai-workload-throughput}

{{< callout btn_hidden="true" >}}
[Training](/gpu_monitoring/training) e [Inference](/gpu_monitoring/inference) en GPU Monitoring están en Early Access Preview. Para solicitar acceso, complete el formulario en cada página.
{{< /callout >}}

Analice las tendencias en los recursos y las métricas de GPU (incluidos el uso, el consumo de energía y la memoria de la GPU) por servidor, nodo o pod a lo largo del tiempo para comprender cómo sus dispositivos afectan el rendimiento del modelo y de la aplicación.

- Solucione problemas de cargas de trabajo estancadas con un contexto compartido tanto para los equipos de plataforma como para los de ML, en lugar de cambiar entre herramientas aisladas.
- Identifique si las ralentizaciones de la carga de trabajo son causadas por hardware en mal estado, cuellos de botella en la comunicación, limitaciones de ancho de banda de memoria o problemas de planificación.
- Detecte cuellos de botella en sus cargas de trabajo de entrenamiento e inferencia con un seguimiento continuo y ligero.
- Descubra recomendaciones sobre las optimizaciones que producen las mayores mejoras en la capacidad de procesamiento.

{{< img src="gpu_monitoring/training-page.png" alt="Página Training de GPU Monitoring que muestra información sobre las ejecuciones, un gráfico de barras de las ejecuciones a lo largo del tiempo y una lista de ejecuciones de entrenamiento." style="width:100%;" >}}

{{< img src="gpu_monitoring/inference-page3.png" alt="Página Inference de GPU Monitoring que muestra métricas clave para un despliegue de modelo, como el tiempo hasta el primer token y los tokens de salida." style="width:100%;" >}}

### Compare sus puntos de conexión de inferencia {#benchmark-your-inference-endpoints}

Utilice [Benchmarks](/gpu_monitoring/benchmarks) para enviar una carga controlada a un punto de conexión de inferencia compatible con OpenAI, desde Datadog o desde dentro de su clúster de Kubernetes, y mida lo que experimentan sus usuarios: tiempo hasta el primer token, tiempo por token de salida y capacidad de procesamiento.

- Compare cada ejecución con las anteriores para ver si un cambio en su servidor de modelos, su configuración o sus GPU mejoró o empeoró las cosas.
- Lea cada ejecución junto a las métricas de GPU y del servidor de inferencia del despliegue que la procesó.
- Ejecute barridos de carga para encontrar la concurrencia más alta que se mantenga dentro de sus objetivos de latencia.

### Proteja la confiabilidad del dispositivo {#safeguard-device-reliability}
Las GPU son un recurso costoso y escaso con tasas de falla más altas que los servidores estándar. GPU Monitoring proporciona monitores listos para usar y recomendaciones proactivas para ayudarle a detectar y solucionar problemas de hardware antes de que afecten sus cargas de trabajo críticas.

- Detecte la limitación térmica a tiempo con alertas listas para usar antes de que las fallas se propaguen por el clúster.
- Detecte y solucione de forma proactiva los errores ECC y XID con pasos siguientes prescriptivos que ayudan a los equipos a responder rápidamente.
- Aísle las GPU en mal estado antes de que las fallas se propaguen.

### Reduzca el gasto innecesario {#reduce-wasted-spend}
Identifique el gasto total en infraestructura de GPU y atribuya esos costos a cargas de trabajo e instancias específicas. Correlacione directamente el uso de la GPU con los pods o procesos relacionados.

- Desglose el gasto total y el gasto en GPU inactivas por cualquier etiqueta y marco temporal para ver dónde se concentra el gasto.
- Identifique los factores clave del gasto innecesario en GPU y las ineficiencias, como los equipos con el mayor desperdicio de GPU, para respaldar los cargos internos y las decisiones de gestión de cuotas basadas en datos.
- Ofrezca a los equipos informes claros sobre el uso y el gasto de GPU para que la optimización de costos sea parte de sus operaciones diarias.

{{< img src="gpu_monitoring/cost-and-utilization2.jpg" alt="Página Cost & Utilization que muestra las horas de GPU y el costo estimado por clúster, así como los principales clústeres por horas de inactividad y costo de inactividad." style="width:100%;" >}}

## ¿Listo para comenzar? {#ready-to-start}

Consulte [Set up GPU Monitoring][2] para obtener instrucciones sobre cómo configurar el seguimiento de GPU de Datadog.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/gpu-monitoring
[2]: /es/gpu_monitoring/setup