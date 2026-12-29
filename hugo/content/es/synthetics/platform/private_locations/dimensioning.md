---
aliases:
- /es/synthetics/private_locations/dimensioning
description: Requisitos de dimensionamiento para sus ubicaciones privadas en contenedores.
further_reading:
- link: /synthetics/private_locations/monitoring
  tag: Documentación
  text: Haga un seguimiento de sus Private Locations
title: Dimensionamiento de ubicaciones privadas
---
<div class="alert alert-info">Las recomendaciones de dimensionamiento son para la ubicación privada en contenedores.</div>

## Descripción general {#overview}

Las ubicaciones privadas pueden ejecutar [API][1], [API de varios pasos][2] y [pruebas de navegador][3]. Las pruebas de navegador consumen más recursos que las pruebas de API y de API de varios pasos. Una ubicación privada también puede ejecutar varios tipos de pruebas.

Al definir un tipo de prueba, el número máximo de ejecuciones de prueba y los requisitos totales de hardware, puede calcular las dimensiones de sus ubicaciones privadas y distribuir los recursos entre varios trabajadores para mejorar la eficiencia de sus ejecuciones de prueba.

Para mejorar el dimensionamiento, divida sus asignaciones de prueba según los tipos de prueba. Por ejemplo, puede hacer que algunas ubicaciones privadas ejecuten solo pruebas de API y de API de varios pasos, mientras que otras ubicaciones privadas ejecutan solo pruebas de navegador.

### Requisitos previos {#prerequisites}

Para comenzar con el dimensionamiento de sus ubicaciones privadas, necesita lo siguiente:

1. Un conocimiento básico de la orquestación de contenedores y la opción particular que está utilizando para ejecutar su ubicación privada.
2. El archivo de configuración de la ubicación privada, montado con el orquestador que elija y accesible para los contenedores subyacentes de su ubicación privada.
3. Si está utilizando [pruebas de navegador con bloqueo de IP][4], puede ser necesario tener acceso a `sudo`.

### Defina su número máximo de ejecuciones de prueba {#define-your-maximum-number-of-test-runs}

Los requisitos de recursos dependen del número máximo de ejecuciones de prueba que su ubicación privada pueda ejecutar en paralelo y de las aplicaciones que desea probar. Tenga en cuenta los picos que pueden ocurrir con las pruebas bajo demanda (por ejemplo, al ejecutar pruebas como parte de sus [canalizaciones de CI/CD][5]), así como el tamaño y la cantidad de activos que deben cargarse.

Defina el parámetro `concurrency` de su ubicación privada con el número máximo de ejecuciones de prueba. De forma predeterminada, el número máximo de pruebas ejecutadas en paralelo es 10.

Para obtener más información, consulte [Configuración avanzada][4].

### Defina sus requisitos totales de hardware {#define-your-total-hardware-requirements}

Una vez que sepa qué tipo de prueba desea ejecutar y la cantidad máxima de ejecuciones de prueba que desea realizar en paralelo, defina los requisitos totales de hardware para su ubicación privada.  

El requisito base para la CPU es de 150mCores (es decir, 0.15 de un núcleo de CPU) y, para la memoria, es de 150 MiB.

Los requisitos adicionales varían según el tipo de prueba para la ubicación privada.

| Tipo de prueba                                     | Recomendación de CPU/memoria/disco    |
| --------------------------------------------- | --------------------------------- |
| [Pruebas de API][1] y [Pruebas de API de varios pasos][2] | 100mCores/200MiB/100MiB por ejecución de prueba   |
| [Pruebas de navegador][3]                           | 800mCores/1GiB/500MiB por ejecución de prueba |

Por ejemplo, Datadog recomienda ~ 8 núcleos de CPU `(150mCores + (800mCores*10 test runs))`, ~ 10GiB de memoria `(150MiB + (1GiB*10 test runs))` y ~ 5GiB de disco `(500MiB*10 test runs)` para una ubicación privada que ejecute solo pruebas de navegador con una cantidad máxima de ejecuciones de prueba simultáneas de `10`.

**Nota:** Si desea ejecutar pruebas de API o de API de varios pasos y pruebas de navegador en una ubicación privada, Datadog recomienda calcular los requisitos totales de hardware a partir de los requisitos de las pruebas de navegador.

### Asigne recursos a su ubicación privada {#assign-resources-to-your-private-location}

Una vez que haya determinado los [requisitos totales para su ubicación privada](#define-your-total-hardware-requirements), decida cómo desea que se distribuyan estos recursos: asignando todos los recursos a un solo trabajador o distribuyendo todos los recursos entre varios trabajadores.
Para asignar todos los recursos a un solo trabajador, ejecute un contenedor para una ubicación privada con un archivo de configuración.
1. Establezca el [`concurrency` parámetro][4] en `maximum number of test runs that can be executed in parallel on your private location`.
2. Asigne sus [requisitos totales de recursos de la ubicación privada](#define-your-total-hardware-requirements) a su contenedor único.
  
Para distribuir los recursos entre varios trabajadores, ejecute varios contenedores para una ubicación privada con un archivo de configuración.
 
 1. Establezca el [`concurrency` parámetro][4] en `maximum number of test runs that can be executed on your private location / number of workers associated with your private location`.
 2. Asigne `total private location resource requirements / number of workers` recursos a cada contenedor de ubicación privada.


Por ejemplo, Datadog recomienda ~ 8 núcleos de CPU, ~ 10GiB de memoria y ~ 5GiB de disco para una ubicación privada que ejecute solo pruebas de navegador con una cantidad máxima de ejecuciones de prueba simultáneas de `10`. Para distribuir estos recursos entre dos trabajadores, establezca el [`concurrency` parámetro][4] en 5 y asigne ~ 4 núcleos de CPU, ~ 5GiB de memoria y ~ 2.5GiB de disco a cada trabajador.

#### Mecanismo de cola {#queueing-mechanism}

Cuando hay varios trabajadores asociados a una ubicación privada, cada trabajador solicita un par de ejecuciones de prueba, que dependen del parámetro [`concurrency`][4] y del número de ejecuciones de prueba adicionales que se pueden asignar.   

Por ejemplo, diez pruebas están programadas para ejecutarse simultáneamente en una ubicación privada que tiene dos trabajadores en funcionamiento. Si el Trabajador 1 está ejecutando dos pruebas, el Trabajador 1 puede solicitar tres pruebas adicionales para ejecutar. Si el Trabajador 2 no está ejecutando ninguna prueba, el Trabajador 2 puede solicitar las cinco pruebas siguientes. 

Las dos pruebas restantes pueden ser solicitadas por el trabajador que haya terminado de ejecutar su prueba primero (cualquier trabajador que tenga espacios disponibles).

#### Modo de contenedor múltiple de Helm {#helm-multi-container-mode}

Al implementar con el [chart de Helm][6] en modo de múltiples contenedores sin root (`multiContainer.enabled=true`), el chart ignora el valor `resources` de nivel superior. Configure las solicitudes y los límites para cada contenedor en su lugar:

| Valor de Helm | Predeterminado | Notas |
| --- | --- | --- |
| `multiContainer.worker.resources` | `500m` CPU, `1Gi` de memoria | Los navegadores se ejecutan en `browser-pool`, por lo que el trabajador necesita menos recursos que en el modo de un solo contenedor. |
| `multiContainer.browserPool.resources` | `2` CPU, `6Gi` de memoria | Dimensione este contenedor según la cantidad de pruebas de navegador simultáneas. |
| `multiContainer.browserPool.shmSizeLimit` | `2Gi` | Tamaño del volumen `/dev/shm` en memoria. El límite de tiempo de ejecución `64Mi` predeterminado provoca fallos en los renderizadores en páginas más pesadas. |
| `multiContainer.denoExecutor.resources` | `200m` CPU, `1Gi` de memoria | Cada paso de prueba de JavaScript utiliza entre 30 y 50 MiB de memoria. |
| `multiContainer.tracerouteServer.resources` | `100m` CPU, `128Mi` de memoria | Se utiliza para las funciones de ruta de red (traceroute). |

Mantenga `multiContainer.browserPool.maxConcurrent` (valor predeterminado: `20`) al doble de `concurrency` del trabajador (valor predeterminado: `10`) y ajuste `multiContainer.browserPool.resources` en consecuencia.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/synthetics/api_tests/
[2]: /es/synthetics/multistep?tab=requestoptions
[3]: /es/synthetics/browser_tests/?tab=requestoptions
[4]: /es/synthetics/private_locations/configuration#advanced-configuration
[5]: /es/synthetics/cicd_integrations
[6]: /es/synthetics/platform/private_locations/?tab=helmchart