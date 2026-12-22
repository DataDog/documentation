---
description: Recomendaciones para ejecutar BYOC for Logs de manera confiable en producción.
further_reading:
- link: /byoc-logs/operate/sizing/
  tag: Documentación
  text: Dimensionamiento del clúster
- link: /byoc-logs/operate/monitoring/
  tag: Documentación
  text: Monitoree BYOC for Logs
- link: /byoc-logs/operate/troubleshooting/
  tag: Documentación
  text: Solución de problemas
title: Prácticas recomendadas para BYOC for Logs en producción
---
## Descripción general {#overview}

Esta página describe las prácticas operativas recomendadas para ejecutar BYOC (Bring Your Own Cloud) for Logs en producción para ayudar a reducir los problemas de implementación comunes.

## Habilite el monitoreo desde el inicio {#enable-monitoring-from-the-start}

Configure el monitoreo de BYOC antes de enviar tráfico de producción. Sin monitoreo, diagnosticar problemas de ingesta o búsqueda es difícil.

1. Implemente el Datadog Agent (o DogStatsD independiente) en el mismo clúster que BYOC.
2. Verifique que las métricas de BYOC aparezcan en el [panel listo para usar][1].
3. Confirme que las métricas clave se estén reportando: `indexed_events.count`, `search_requests.count`, `disk.available_space.gauge`.

Consulte [Monitoree BYOC for Logs][2] para obtener instrucciones de configuración detalladas.

## Utilice el parámetro de Helm podSize {#use-the-podsize-helm-parameter}

Utilice siempre los parámetros `indexer.podSize` y `searcher.podSize` en el chart de Helm en lugar de establecer manualmente los límites de recursos de CPU y memoria.

El parámetro `podSize` configura automáticamente los ajustes específicos de los componentes (tamaños de caché, límites de cola, ajustes de búsqueda concurrente) que están optimizados para cada nivel. Establecer manualmente los recursos sin estos valores optimizados puede provocar una degradación del rendimiento.

```yaml
indexer:
  podSize: xlarge   # 4 vCPUs, 16 GB RAM + tuned settings
searcher:
  podSize: 2xlarge  # 8 vCPUs, 32 GB RAM + tuned settings
```

Consulte [Niveles de tamaño del chart de Helm][3] para obtener la lista completa de tamaños disponibles y sus configuraciones.

## Configure el almacenamiento persistente para los indexadores {#configure-persistent-storage-for-indexers}

Los indexadores utilizan un registro de escritura anticipada (WAL) para almacenar datos temporalmente en búfer antes de cargar las divisiones en el almacenamiento de objetos. Configure volúmenes persistentes para evitar la pérdida de datos si un pod de indexador se reinicia.

**Configuración recomendada**:
- **Tamaño**: al menos 250 GB por pod de indexador
- **Clase de almacenamiento**: almacenamiento en bloque conectado a la red (por ejemplo, `gp3` en AWS, Persistent Disk en GCP, Managed Disks en Azure)

**Nota**: no se recomiendan los SSD locales porque el WAL no se replica. Los discos efímeros pueden provocar la pérdida de datos si el disco falla. Utilice almacenamiento conectado a la red para obtener redundancia integrada y habilite siempre volúmenes persistentes para implementaciones de producción.

Valores de Helm de ejemplo:
Valores de Helm de ejemplo:

```yaml
indexer:
  persistentVolume:
    enabled: true
    storage: 250Gi
    storageClass: gp3
```

## Habilite las copias de seguridad automáticas en su base de datos de metastore {#enable-automated-backups-on-your-metastore-database}

BYOC almacena metadatos en una base de datos PostgreSQL (Amazon RDS, Cloud SQL o Azure Database for PostgreSQL, según su proveedor de nube). Habilite las copias de seguridad automáticas en esta base de datos para la recuperación ante desastres.

Por ejemplo, en AWS, establezca un `--backup-retention-period` distinto de cero cuando cree la instancia de RDS. Consulte [Crear una base de datos RDS][5] para ver un comando de ejemplo.

## Monitoree la capacidad de disco de los indexadores {#monitor-disk-capacity-on-indexers}

El uso del disco del indexador aumenta a medida que el WAL acumula datos y durante las operaciones de combinación. Si se agota el espacio en disco, los indexadores dejan de ingerir registros.

- Configure una alerta en `disk.available_space.gauge` que le notifique cuando el espacio disponible caiga por debajo del 20% de la capacidad total.
- Monitoree `pending_merge_ops.gauge`. Una acumulación creciente de combinaciones pendientes puede indicar que los indexadores se están quedando atrás.

## Escale los buscadores según sus patrones de consulta {#scale-searchers-based-on-your-query-patterns}

El dimensionamiento del buscador depende más de los patrones de consulta que del volumen de ingesta:

- **Búsquedas de términos** (por ejemplo, `status:error AND service:web`): Menores requisitos de recursos
- **Consultas de agregación** (series temporales, listas principales, percentiles): mayores requisitos de CPU y memoria, especialmente para rangos de tiempo de varios días

Si observa tiempos de espera en las búsquedas o cargas lentas en el panel, ajuste la capacidad:
1. Aumente el número de pods de buscadores.
2. Utilice un `searcher.podSize` más grande para obtener más memoria por pod (especialmente para cargas de trabajo con muchas agregaciones).

## Utilice la transferencia de búsquedas a Lambda en AWS {#use-lambda-search-offloading-on-aws}

En AWS, BYOC puede delegar las operaciones de búsqueda en los nodos hoja a AWS Lambda. En lugar de aprovisionar pods de buscadores para la carga máxima de consultas, Lambda gestiona automáticamente el exceso de carga.

Esto es útil cuando:
- Su carga de consultas tiene picos significativos (por ejemplo, durante incidentes o en horario laboral)
- Desea evitar el sobreaprovisionamiento de buscadores para consultas de agregación ocasionales que consumen muchos recursos
- Desea realizar búsquedas en rangos de tiempo extensos sin agregar capacidad permanente de los buscadores

Con la transferencia de búsquedas a Lambda habilitada, puede ejecutar menos pods de buscadores dimensionados para su carga base de consultas y dejar que Lambda absorba los picos. Consulte [Lambda Search Offloading][4] para obtener instrucciones de configuración.

## Mantenga actualizada la versión de su chart de Helm {#keep-your-helm-chart-version-up-to-date}

Las mejoras y correcciones de errores de BYOC se entregan mediante actualizaciones del chart de Helm.

Actualice el repositorio de Datadog y el chart a su versión más reciente con su archivo de valores actual:

```shell
helm repo update datadog
helm upgrade <RELEASE_NAME> datadog/cloudprem \
  --namespace datadog-byoc-logs \
  --values values.yaml
```

Para consultar las versiones disponibles del chart antes de actualizar:

```shell
helm search repo datadog/cloudprem --versions
```

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/dashboard/lists?q=byoc&p=1
[2]: /es/byoc-logs/operate/monitoring/
[3]: /es/byoc-logs/operate/sizing/#helm-chart-sizing-tiers
[4]: /es/byoc-logs/configure/lambda/
[5]: /es/byoc-logs/install/aws_eks/#create-an-rds-database