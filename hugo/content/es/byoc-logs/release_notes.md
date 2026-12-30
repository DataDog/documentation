---
description: Cambios por versión para el binario de BYOC for Logs, incluido en el
  chart de Helm datadog/cloudprem.
disable_toc: false
further_reading:
- link: /byoc-logs/operate/updates/
  tag: Documentación
  text: Planificar actualizaciones de BYOC for Logs
- link: /byoc-logs/install/
  tag: Documentación
  text: Instalar BYOC for Logs
- link: /byoc-logs/operate/troubleshooting/
  tag: Documentación
  text: Solucionar problemas de BYOC for Logs
title: Notas de la versión de BYOC for Logs
---
## Descripción general {#overview}

Esta página registra los lanzamientos del **binario de Bring Your Own Cloud (BYOC) for Logs**, distribuido como una imagen de Docker e incluido en el `datadog/cloudprem` Helm chart. Las nuevas funciones y correcciones se envían en el binario; el chart las empaqueta para su implementación.

### Verifique su versión de binario instalada {#check-your-installed-binary-version}

Observe el campo `image` en un pod de BYOC:

```shell
kubectl get pods -n <BYOC_LOGS_NAMESPACE> \
  -o jsonpath='{range .items[*]}{.spec.containers[*].image}{"\n"}{end}' \
  | sort -u
```

La etiqueta de la imagen (por ejemplo, `:v0.1.26`) es la versión del binario. Para ver qué versión de binario incluye un chart de Helm, ejecute:

```shell
helm show chart datadog/cloudprem --version <CHART_VERSION> | grep appVersion
```

### Actualizar {#upgrade}

Las actualizaciones del binario se distribuyen a través del chart de Helm. Consulte [Instalar BYOC for Logs][1] para obtener el comando de actualización del chart para su plataforma.

## Lanzamientos {#releases}

### v0.1.38 — 2026-12-15 {#v0138-2026-12-15}

*Incluido en el chart: `0.7.1`.*

#### Cambios {#changed}

<div class="alert alert-warning">
<strong>Cambio incompatible (Azure)</strong>: Elimina la compatibilidad con la opción en línea <code>AZURE_FEDERATED_TOKEN</code> (utilice <code>AZURE_FEDERATED_TOKEN_FILE</code> en su lugar), y requiere configurar <code>AZURE_CREDENTIAL_KIND=azurecli</code> para la autenticación de Azure CLI. Actualice su configuración antes de actualizar si utiliza cualquiera de los dos métodos.
</div>

- Corrige la expiración del token de AKS Workload Identity después de 24 horas y añade comprobaciones de integridad de carga para Azure Blob Storage.
- Introduce una nueva capa de caching de searcher que reduce los tiempos de respuesta de búsqueda y las solicitudes de lectura a object storage. La configuración del tamaño de caché existente sigue siendo compatible.
- Mejora la gestión de memoria y la estabilidad de los searchers bajo carga concurrente mediante query admission control.
- Protege a los searchers y a object storage de las consultas costosas al limitar las lecturas sin cache a 2000 solicitudes por split de forma predeterminada. Configure este límite con `QW_SPLIT_SEARCH_MAX_NUM_STORAGE_REQUESTS`.
- Mejora la estabilidad de la ingesta y el balanceo de carga del compactor durante picos de tráfico y reinicios.
- Corrige casos extremos en el parseo de registros, la reasignación de atributos y los filtros de enrutamiento.

#### Cambios en el chart de Helm {#helm-chart-changes}

- Agrega la configuración opcional `indexer.indexingMode: dedicated` (el valor predeterminado es `standard`) para que las flotas de indexers con autoescalado reaccionen más rápido a los cambios de carga y reduzcan los costos de object storage y compaction.
- Ajusta las políticas de escalado HPA predeterminadas del indexer y del compactor (cuando `autoscaling.enabled` está configurado) para que el scale-up y el scale-down respondan con mayor rapidez.
- Agrega `indexer.serviceTrafficDistribution` opcional (deshabilitado de forma predeterminada) para reducir el tráfico entre zonas de disponibilidad de los trabajadores de Observability Pipelines. Use `PreferSameZone` en Kubernetes 1.34+ (o 1.33 con el feature gate `PreferSameTrafficDistribution` habilitado), o `PreferClose` en Kubernetes 1.31 y 1.32.

### v0.1.37 — 2026-11-24 {#v0137-2026-11-24}

*Incluido en el chart: `0.7.0`.*

#### Cambios {#changed-1}

- Reduce los reinicios por falta de memoria durante búsquedas costosas al aplicar límites de memoria al searcher.
- Permite buscar ID y URL largos en los datos recién indexados. Los tokens se truncan a 1024 bytes; use consultas de prefijo para valores más largos.
- **Cambio en el comportamiento de las consultas**: Los valores de atributo de 255 bytes o más se excluyen de las consultas de existencia `@attr:*`, agregaciones de términos, ordenamientos y rangos.
- Mantiene los índices de tramos fuera de las búsquedas de registros a menos que se seleccionen explícitamente.
- Evita rechazos de documentos causados por campos de objeto vacíos o nulos.
- Protege la memoria de ingesta al limitar los cuerpos de las solicitudes a 10 MiB antes de la descompresión y a 256 MiB después de la descompresión de forma predeterminada. Las solicitudes de gran tamaño devuelven HTTP `413`.
- Aplica la retención correctamente después de que un índice se elimina y se vuelve a crear.
- Agrega métricas para diagnosticar la presión de memoria de búsqueda. Elimina `tokio_worker_busy_ratio`.

#### Cambios en el chart de Helm {#helm-chart-changes-1}

<div class="alert alert-warning">
<strong>Cambio incompatible</strong>: Elimina los <code>6xlarge</code> y <code>8xlarge</code> tamaños del indexer. Seleccione un tamaño de indexer compatible antes de actualizar.
</div>

- Ajusta los [presupuestos de memoria WAL del indexer][2] predeterminados para reducir el riesgo de reinicios por falta de memoria.
- Agrega límites de CPU para mantener los pods del indexer estándar dentro de sus recursos asignados. Las anulaciones explícitas de `indexer.resources` no han cambiado.
- Actualiza el clustering de registros predeterminado para distinguir los servicios, incluso cuando `source` está ausente.

### v0.1.36 — 2026-11-03 {#v0136-2026-11-03}

*Incluido en el chart: `0.6.0`.*

#### Cambios en {#changed-2}

- Protege a los searchers del uso excesivo de memoria durante las búsquedas con comodines y hace que los filtros en campos de valores múltiples sean más eficientes.
- Reduce la retención de memoria de indexación y la sobrecarga de procesamiento de registros.
- Mejora la confiabilidad de la ingesta al evitar la pérdida de registros reconocidos recientemente después de un reinicio inesperado del indexer.

#### Cambios en el chart de Helm {#helm-chart-changes-2}

<div class="alert alert-warning">
<strong>Cambio incompatible</strong>: Establece como valor predeterminado <code>indexer.podManagementPolicy</code> a <code>Parallel</code>, por lo que los indexers se inician simultáneamente durante la expansión en lugar de uno a la vez. Kubernetes no permite cambiar este campo en un StatefulSet existente. Antes de actualizar, configure <code>indexer.podManagementPolicy: OrderedReady</code> para mantener la política actual, o migre el StatefulSet del indexer siguiendo <a href="https://github.com/DataDog/helm-charts/tree/main/charts/cloudprem#upgrading-indexers-to-parallel">Actualización de indexers a <code>Parallel</code></a>.
</div>

- Habilita la compresión de mensajes gossip de forma predeterminada con `config.gossip_protocol_version: 1`. Si algún nodo ejecuta una versión binaria anterior a la v0.1.33, mantenga `config.gossip_protocol_version: 0` hasta que todos los nodos ejecuten la v0.1.33 o posterior. Luego, configúrelo en `1`.

### v0.1.35 — 2026-10-20 {#v0135-2026-10-20}

*Incluido en el chart: `0.5.6`.*

#### Cambios {#changed-3}

- Actualiza las autoridades de certificación raíz de confianza y elimina `emSign ECC Root CA - G3` de las raíces de confianza.

#### Cambios en el chart de Helm {#helm-chart-changes-3}

- Exporta `QW_CLUSTER_ID` a todos los pods BYOC, usando `config.cluster_id` cuando esté configurado.
- Reporta el nombre del nodo de Kubernetes como el atributo de recurso de OpenTelemetry `kube_node` en lugar de `host.name`. Los nombres de nodo EC2 predeterminados son únicos solo dentro de una VPC, por lo que reportarlos como `host.name` podría asociar la telemetría BYOC con un servidor no relacionado.

### v0.1.34 — 2026-09-23 {#v0134-2026-09-23}

*Incluido en el chart: `0.5.5`.*

#### Cambios {#changed-4}

- Acelera el desmantelamiento del indexer durante las actualizaciones continuas y las reducciones de escala.
- Prioriza las consultas de los monitores sobre otras búsquedas y almacena en caché los filtros de consulta para que los monitores se ejecuten más rápido en ventanas de tiempo cambiantes.
- Acelera las consultas de existencia de `field:*` hasta 10 veces y mejora el rendimiento para las agregaciones de términos e histogramas.
- Agrega soporte para consultas de agrupación por histograma numérico.
- Mejora la confiabilidad de Google Cloud Storage con tiempos de espera de solicitud, reintentos y almacenamiento en caché de credenciales.
- Elimina las interfaces de usuario web integradas.

#### Cambios en el chart de Helm {#helm-chart-changes-4}

- Habilita la programación basada en zonas de disponibilidad de forma predeterminada y completa la zona de disponibilidad a partir de las etiquetas de pod en todas las versiones de Kubernetes.
- Establece `QW_ENABLE_IN_MEMORY_INDEXING=true` en los indexers de forma predeterminada y establece `QW_INDEXING_MAX_WRITE_THROUGHPUT` según `indexer.podSize` a menos que `indexer.resources` esté configurado. Los valores en `indexer.extraEnv` o `environment` tienen prioridad.
- Corrige la configuración de load estimation en el chart `0.5.5`: establece `QW_DISABLE_LOAD_ESTIMATION=true` en los searchers de forma predeterminada y lo elimina de los valores predeterminados de los indexers. Esto deshabilita la estimación de carga de búsqueda para mejorar la latencia de búsqueda bajo carga; establecer la variable en los indexers no tenía efecto. Los valores explícitos en `searcher.extraEnv` o `environment` tienen prioridad.
- Utiliza el punto de conexión de readiness para las startup probes, elimina las readiness probes predeterminadas y establece los tiempos de espera de las liveness probes en 5 segundos.
- Aumenta el período de gracia de terminación del compactor a 300 segundos.

### v0.1.33 — 2026-08-18 {#v0133-2026-08-18}

*Incluido en el chart: `0.5.2`.*
*Validado con Observability Pipelines Worker: `2.20.x`.*

#### Cambiado {#changed-5}

- Agrega la agrupación de documentos para agrupar registros similares y reducir la huella de almacenamiento entre un 10% y un 20%. Para deshabilitar la agrupación de documentos, configure `QW_DISABLE_DOCS_CLUSTERING=true`.
- Agrega soporte para consultas de agrupación por atributos planos.
- Agrega métricas operativas para el uso de recursos del sistema, desmantelamiento, fallas de PUT de S3, uso de WAL, capacidad de metastore y resultados de búsqueda dividida.

#### Cambios en el chart de Helm {#helm-chart-changes-5}

- **Cambio importante**: Elimina el `medium` tamaño de pod. `indexer.podSize` y `searcher.podSize` aceptan `large`, `xlarge`, `2xlarge`, `4xlarge`, `6xlarge` y `8xlarge`.
- Ajusta las solicitudes y límites de CPU y memoria del tamaño del pod para tener en cuenta las reservas de nodos y los complementos. Esto reajusta las cachés, las colas de ingesta y las búsquedas divididas simultáneas en consecuencia.
- Habilita el clúster de documentos de forma predeterminada con `config.docs_clustering`.
- Establece los tiempos de espera de desmantelamiento del indexador y del compactador independiente al 90% de `terminationGracePeriodSeconds` de cada carga de trabajo.
- Agrega un `PodDisruptionBudget` de metastore predeterminado y una configuración de `ndots: 1` DNS global.
- Reduce el objetivo de CPU de HPA del indexador al 70% y elimina la ventana de estabilización de escalado para que los indexadores se escalen horizontalmente bajo carga.

### v0.1.32 — 2026-07-21 {#v0132-2026-07-21}

*Incluido en el chart: `0.4.6`.*
*Validado con Observability Pipelines Worker: `2.20.0` (`datadog/observability-pipelines-worker` Helm chart `2.20.0`).*

#### Modificado {#changed-6}

- Agrega soporte opcional de réplica de lectura de metastore de PostgreSQL para rutas de lectura de búsqueda y análisis.
- Agrega un servicio de compactador independiente opcional para ejecutar el trabajo de combinación fuera de los nodos del indexador.
- Reduce la inestabilidad de las búsquedas DNS de S3 mediante el almacenamiento en caché de la resolución DNS para los clientes de S3.
- Mejora la estabilidad del plano de control después de reinicios de actores y respuestas de sobrecarga del metastore.

#### Cambios en el chart de Helm {#helm-chart-changes-6}

- Agrega valores `metastore_ro` para implementar un grupo de réplicas de metastore de solo lectura para escalar las lecturas del metastore independientemente del escritor.
- Agrega `enableStandaloneCompactors` para ejecutar la compactación en trabajadores dedicados en lugar de nodos indexadores.
- Deshabilita la ingesta v1 de forma predeterminada con `QW_DISABLE_INGEST_V1=true`; reemplacela con `environment`.
- Enruta las trazas del servicio BYOC a la ingesta de telemetría de Datadog cuando `datadog.byocTelemetry.enabled` está habilitado.
- Utiliza el puerto `health` dedicado para pruebas de actividad y de inicio.

### v0.1.31 — 2026-07-08 {#v0131-2026-07-08}

*Incluido en el chart: `0.4.5`.*

#### Modificado {#changed-7}

- Corrige las consultas de prefijo de frase de un solo token en campos sin procesar para que las búsquedas `match_phrase_prefix` devuelvan todos los términos de prefijo coincidentes en lugar de estar limitadas por `max_expansions`.
- Hasta 3 veces más rápido en la intersección para consultas de términos selectivos con rango de tiempo.

#### Cambios en el chart de Helm {#helm-chart-changes-7}

- Agrega los valores `indexer.volumeAttributesClass` y `searcher.volumeAttributesClass` para aprovisionar recursos `VolumeAttributesClass` de Kubernetes para volúmenes persistentes de indexador y buscador. Utilice estos valores para ajustar los atributos del volumen, como IOPS y rendimiento. Esta función está deshabilitada de forma predeterminada, requiere Kubernetes 1.31 o posterior y requiere `driverName` cuando está habilitada.
- Corrige la dirección de anuncio de Kubernetes configurando `KUBERNETES_POD_IP` a partir de la IP del pod en lugar del nombre del pod.
- Deshabilita `serviceAccount.automountServiceAccountToken` de forma predeterminada para reducir la exposición de tokens en pods que no necesitan acceso a la API de Kubernetes.
- Habilita `securityContext.readOnlyRootFilesystem` de forma predeterminada en todas las cargas de trabajo para un fortalecimiento de defensa en profundidad.

### v0.1.30 — 2026-06-30 {#v0130-2026-06-30}

*Incluido en el chart: `0.4.3`.*

#### Modificado {#changed-8}

- Reduce el tiempo de CPU de búsqueda para consultas de histograma de fecha anidadas hasta en un 20%, con las mayores ganancias en ventanas de siete días.
- Añade un escucha de verificación de estado dedicado en el puerto `7284` para las verificaciones de actividad y preparación de los componentes de CloudPrem.

#### Cambios en el chart de Helm {#helm-chart-changes-8}

- Añade valores globales `volumes` y `volumeMounts` que se aplican a todos los componentes de CloudPrem y se fusionan con los `extraVolumes` y `extraVolumeMounts` existentes por componente.
- Añade soporte global para `topologySpreadConstraints`, fusionado con restricciones por componente, para distribuir los pods de carga de trabajo de CloudPrem a través de dominios de topología.
- Actualiza los servicios de CloudPrem y las verificaciones de estado de ingreso interno de AWS ALB para usar el punto de conexión de estado dedicado.

### v0.1.29 — 2026-06-05 {#v0129-2026-06-05}

*Incluido en el chart: `0.4.2`.*

#### Modificado {#changed-9}

- Ejecución más rápida para consultas comunes de análisis de registros, incluyendo consultas de rango 2 veces más rápidas, agregaciones de cardinalidad 1.6 veces más rápidas y hasta 6 veces más rápidas las intersecciones con consultas de rango.
- Trata los filtros `field:*` como consultas de existencia y corrige la ordenación por agregaciones de percentiles.
- Uso de memoria reducido para las cargas a Google Cloud Storage para mejorar la estabilidad de la indexación.

#### Cambios en el chart de Helm {#helm-chart-changes-9}

- Habilita la telemetría del servicio BYOC de forma predeterminada con `datadog.byocTelemetry.enabled`; esto exporta únicamente los registros y las métricas del servicio BYOC, no los registros, las métricas ni las trazas ingeridas por el cliente.
- Desaconseja e ignora `cloudprem.index.retention`, y ya no establece `CP_RETENTION_PERIOD`.

### v0.1.26 — 2026-05-05 {#v0126-2026-05-05}

*Incluido en el chart: `0.4.0`.*

#### Modificado {#changed-10}

- Agregaciones de términos hasta 4 veces más rápidas con orden por subagregación y agregaciones de cardinalidad hasta 1.5 veces más rápidas.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/byoc-logs/install/
[2]: https://github.com/DataDog/helm-charts/blob/main/charts/cloudprem/CHANGELOG.md#070