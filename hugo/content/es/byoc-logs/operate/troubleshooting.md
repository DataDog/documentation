---
aliases:
- /es/cloudprem/troubleshooting/
- /es/cloudprem/operate/troubleshooting/
further_reading:
- link: /byoc-logs/architecture/
  tag: Documentación
  text: Arquitectura de BYOC para registros
- link: /observability_pipelines/scaling_and_performance/
  tag: Documentación
  text: Escalabilidad y rendimiento de Observability Pipelines
title: Solución de problemas
---
## Descripción general {#overview}

Esta página proporciona orientación para la resolución de problemas comunes que puede encontrar al implementar u operar Datadog BYOC (Bring Your Own Cloud) para registros. Incluye mensajes de error típicos, pasos de diagnóstico y consejos para resolver problemas relacionados con permisos de acceso, configuración de almacenamiento y estado de los componentes. Use esta guía para diagnosticar problemas o para recopilar contexto antes de comunicarse con el [soporte de Datadog][1].


## Estado de los componentes {#component-health}

### Pods que no inician {#pods-not-starting}

**Verifique los eventos del pod:**

```bash
kubectl describe pod -n datadog-byoc-logs <pod-name>
```

**Problemas comunes:**
- Recursos insuficientes: Verifique la capacidad del nodo con `kubectl describe nodes`
- Errores de extracción de imagen: Verifique la conectividad de red y la disponibilidad de la imagen
- Secreto no encontrado: Verifique que los secretos existan con `kubectl get secrets -n datadog-byoc-logs`

## Permisos de acceso {#access-permissions}

Los errores más comunes provienen de los permisos de acceso al almacenamiento de objetos o al metastore. Para solucionar problemas, use `kubectl` y verifique los registros de los componentes de BYOC: pods de indexador, pods de metastore y pods de buscador.

## Errores del metastore {#metastore-errors}

### El metastore no puede conectarse a PostgreSQL {#metastore-cannot-connect-to-postgresql}

**Error**: `failed to connect to metastore: connection error: pool timed out`

**Solución**: Verifique que PostgreSQL sea accesible desde el clúster:

```shell
kubectl run psql-client \
  --rm -it \
  --image=bitnami/postgresql:latest \
  --command -- psql "host=<HOST> port=<PORT> dbname=<DATABASE> user=<USERNAME> password=<PASSWORD>"
```

Causas comunes:
- PostgreSQL no es accesible desde la red del clúster
- Las reglas del firewall están bloqueando la conexión
- Servidor, puerto o credenciales incorrectos en el secreto `byoc-logs-metastore-uri`

**Error**: `failed to connect to metastore: invalid port number`

**Solución**: Confirme que la contraseña en el URI del metastore esté codificada en URL. Los caracteres especiales deben estar escapados:

```
# Correct format
postgresql://user:abc%2Fdef%2Bghi%3D@host:5432/byoc-logs

# Incorrect format (fails)
postgresql://user:abc/def+ghi=@host:5432/byoc-logs
```

### Índice no encontrado o múltiples clústeres en la consola {#index-not-found-or-multiple-clusters-in-the-console}

**Síntoma:** Los registros del indexador muestran repetidamente:

```
ERROR quickwit: command failed error=metastore error `index `datadog` not found`
```

El clúster eventualmente falla y la consola BYOC muestra múltiples clústeres donde usted espera uno.

**Causa:** El URI del metastore no está configurado correctamente, por lo que el metastore recurre a un almacenamiento local basado en archivos. Cada vez que el pod del metastore se reinicia, el archivo se borra y se crea un metastore nuevo; todos los metadatos del índice se pierden. Un error anterior en los registros a menudo señala la configuración incorrecta:

```
ERROR quickwit: command failed error=failed to resolve metastore uri postgresql://user:***redacted***@<host>/<database>
```

**Solución:** Verifique que el URI del metastore esté configurado correctamente. Realice un reenvío de puertos al pod del metastore e inspeccione la configuración en ejecución:

```bash
kubectl port-forward -n datadog-byoc-logs <pod-name> 7280:7280
curl -s http://localhost:7280/api/v1/config
```

Confirme que `metastore_uri` apunte a su instancia de PostgreSQL. Si la contraseña contiene caracteres especiales, verifique que esté codificada en URL (consulte [El metastore no puede conectarse a PostgreSQL](#metastore-cannot-connect-to-postgresql)).

## Errores de almacenamiento {#storage-errors}

Si configuró credenciales o una región de AWS/GKE/Azure incorrectas, verá este mensaje de error con kind `Unauthorized` o `Internal` en los registros de sus indexadores:

```
Command failed: Another error occurred. `Metastore error`. Cause: `StorageError(kind=Unauthorized, source=failed to fetch object: s3://my-bucket/datadog-index/some-id.split)`
```

Acción: Compruebe si su pod tiene acceso al bucket.

## Problemas de ingesta {#ingestion-issues}

### Errores de ingesta en indexadores BYOC {#ingest-errors-on-byoc-logs-indexers}

**Síntoma:** Los registros del indexador muestran errores de ingesta, o la métrica `ingest_requests.count` muestra fallas en el panel OOTB.

**Causas comunes:**
- **Indexadores de tamaño insuficiente:** Verifique la utilización de la CPU y la métrica `pending_merge_ops.gauge`. Si las operaciones de combinación se están acumulando, los indexadores necesitan más CPU o pods adicionales.
- **Disco lleno:** Verifique `disk.available_space.gauge`. Si el registro de escritura anticipada (WAL) se llena, los indexadores dejan de aceptar nuevos datos. Aumente el tamaño del volumen persistente o agregue más pods de indexador.

Si utiliza Observability Pipelines frente a BYOC, consulte la página [Escalabilidad y rendimiento][2] de Observability Pipelines.

### Errores 429 (Too Many Requests) ocasionales {#occasional-429-too-many-requests-errors}

Una tasa baja de errores 429 no es un problema en sí misma. Datadog Agent u Observability Pipelines almacenan en búfer las cargas útiles y reintentan la solicitud automáticamente.

Los errores 429 generalmente significan que al clúster le faltan shards temporalmente. Desencadenantes comunes:

- Durante la implementación inicial o después de un reinicio, mientras el clúster se estabiliza
- El rendimiento de la ingesta aumentó rápidamente
- Un pod de indexador dejó de funcionar
- La ingesta se pausó por un tiempo y se redujo la cantidad de shards

La verdadera preocupación son los errores 429 sostenidos que desbordan el búfer del cliente. Si los errores 429 persisten, es probable que el clúster sea de tamaño insuficiente; agregue pods de indexador o aumente `indexer.podSize`.

**Monitoree la pérdida de registros del lado del cliente:** Observe las siguientes métricas del Datadog Agent para detectar registros descartados:

| Métrica | Qué mide |
|--------|------------------|
| `datadog.logs.bytes_missed` | Bytes de registros que no pudieron seguirse después de una rotación de archivos (el Agent no había terminado de leer el archivo anterior). |
| `datadog.logs_client_http_destination.payloads_dropped` | Cargas útiles de registros descartadas debido a errores HTTP. El Agent reintenta ante casi todos los errores, por lo que un valor distinto de cero indica un problema real. |

Si alguna de las métricas aumenta, comuníquese con el soporte de Datadog.

## Rendimiento de búsqueda {#search-performance}

### Consultas que exceden el tiempo de espera {#queries-timing-out}

**Síntoma:** Las consultas de búsqueda en Log Explorer devuelven errores o tardan más de lo esperado. Los widgets del Dashboard muestran "No Data" o íconos de carga.

**Causas comunes:**
- **Insuficientes pods de buscador:** Verifique la utilización de CPU del buscador. Si los pods tienen una CPU alta, agregue más réplicas o aumente `searcher.podSize`.
- **Consultas Wildcard con búsqueda en todo el evento:** Las consultas como `*:*abcd*`) son significativamente más costosas que las consultas de prefijo o de término dirigidas a un solo campo. Considere usar campos y términos de consulta más específicos.
- **Rangos de tiempo amplios con agregaciones:** Las consultas de agregación (series temporales, top lists, percentiles) en rangos de varios días escanean grandes cantidades de datos. Reduzca el rango de tiempo o agregue más recursos de búsqueda.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/help/
[2]: /es/observability_pipelines/scaling_and_performance/