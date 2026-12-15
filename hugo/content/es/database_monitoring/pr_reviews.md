---
description: Detecte cambios riesgosos en consultas y esquemas de bases de datos en
  las solicitudes de extracción de GitHub, utilizando métricas de consulta de Database
  Monitoring.
further_reading:
- link: /database_monitoring/
  tag: Documentación
  text: Database Monitoring
- link: /database_monitoring/database_monitoring_workbench/
  tag: Documentación
  text: Database Monitoring Workbench
- link: /database_monitoring/query_metrics/
  tag: Documentación
  text: Exploración de métricas de consultas
- link: /source_code/pr-comments/
  tag: Documentación
  text: Comentarios de PR de Source Code Integration
title: Revisiones de PR de Database Monitoring
---
{{< callout url="#" btn_hidden="true" header="¡Únase a la vista previa!" >}}
Database Monitoring PR Reviews está en vista previa. Para solicitar acceso, comuníquese con su equipo de cuenta de Datadog.
{{< /callout >}}

## Descripción general {#overview}

Database Monitoring PR Reviews lleva el contexto de producción a la revisión de código, para que pueda detectar problemas inesperados antes de fusionar en lugar de después de implementar.

Cuando una solicitud de extracción de GitHub cambia una consulta o un esquema de base de datos, Datadog compara el cambio con lo que [Database Monitoring][1] observa en producción. Los autores y revisores ven el impacto donde ya trabajan, sin cambiar de herramienta ni depender de suposiciones.

Con PR Reviews:

- Vea cuánto tráfico de producción recibe una consulta modificada antes de fusionarla
- Detecte migraciones que eliminen o cambien el nombre de una tabla o columna a la que las consultas activas aún hacen referencia
- Obtenga optimizaciones de índices y consultas para consultas de Postgres nuevas y modificadas
- Pruebe migraciones y consultas nuevas en una instancia de [Workbench][2] para detectar fallas, consultas rotas y cambios en los planes antes de fusionar

## Requisitos {#requirements}

- Una base de datos monitoreada por [Database Monitoring][1].
- La [integración de GitHub][3] instalada para los repositorios que desea revisar, con acceso a las solicitudes de extracción. Consulte [Gestión de código fuente][4].
- Database Monitoring PR Reviews habilitado para su organización. Para solicitar acceso, utilice la información de contacto en la parte superior de esta página.
- Para el [análisis de impacto](#impact-analysis): una base de datos Postgres con [recopilación de esquemas][5] habilitada y acceso a [Workbench][2].

## Cómo funciona {#how-it-works}

Cuando abre o actualiza una solicitud de extracción, Datadog lee la diferencia y busca cambios en la base de datos:

1. **Buscar consultas.** Datadog encuentra SQL en archivos `.sql`, en literales de cadena y heredocs, y en código de ORM y generador de consultas. Para el código ORM, utiliza IA para reconstruir el SQL que genera el código.
2. **Relacionar consultas con la producción.** Datadog normaliza cada consulta y la compara con las consultas que Database Monitoring observó en las últimas 24 horas. Las consultas coincidentes llevan evidencia de producción, como el recuento de ejecuciones y la proporción de la carga de la base de datos.
3. **Buscar cambios de esquema riesgosos.** En archivos SQL y cadenas SQL, Datadog busca sentencias que eliminen o cambien el nombre de una tabla o columna, y encuentra cualquier consulta de producción que aún haga referencia a ese objeto.
4. **Informar los hallazgos.** Datadog publica un comentario en línea para cada hallazgo que tenga evidencia de producción o una gravedad media o alta. Los hallazgos de baja gravedad sin evidencia de producción no se publican.

<div class="alert alert-info">Datadog solo analiza la parte de aplicación de una migración. El código de reversión, como un <code>down</code> método o una <code>-- migrate:down</code> sección y los archivos con nombres como <code>*.down.sql</code> se omiten.</div>

## Qué verifica {#what-it-checks}

### Cambios en consultas de producción {#production-query-changes}

Datadog marca las solicitudes de extracción que cambian o eliminan una consulta que se ejecuta en producción. El comentario en línea muestra la consulta antes y después del cambio, así como sus datos de actividad en producción:

| Campo | Descripción |
| ----- | ----------- |
| **Ejecuciones/día** | Promedio diario de ejecuciones de la consulta. |
| **Tiempo promedio de ejecución** | Tiempo promedio de ejecución de la consulta. |
| **Proporción del tráfico de consultas** | El porcentaje de todas las ejecuciones de consultas en la base de datos que corresponde a la consulta. |
| **Proporción de la carga de trabajo de la BD** | El porcentaje del tiempo total de la base de datos que corresponde a la consulta. |
| **Ver en Database Monitoring** | Un enlace a la consulta en Database Monitoring. |

La gravedad depende de qué proporción de la carga de trabajo de la base de datos corresponde a la consulta:

| Proporción de la carga de trabajo de la BD | Gravedad |
| -------------------- | -------- |
| 5% o más | Alta |
| 0.5% a 5% | Media |
| Menos del 0.5% o desconocido | Baja |

### Cambios de esquema que interrumpen las consultas activas {#schema-changes-that-break-live-queries}

Datadog marca las migraciones que eliminan o cambian el nombre de una tabla o columna a la que una consulta de producción hizo referencia en las últimas 24 horas. Por ejemplo, si una solicitud de extracción agrega esta migración:

{{< code-block lang="sql" >}}
ALTER TABLE orders DROP COLUMN legacy_status;
{{< /code-block >}}

Otro servicio todavía ejecuta esta consulta en producción:

{{< code-block lang="sql" >}}
SELECT id, total, legacy_status
FROM orders
WHERE customer_id = $1;
{{< /code-block >}}

La consulta falla después de que se ejecuta la migración, porque `orders.legacy_status` ya no existe. Datadog agrega un comentario en la línea `DROP COLUMN` y enumera las consultas que todavía leen `orders.legacy_status`, con conteos de ejecución, cuándo se vio cada consulta por última vez y enlaces a Database Monitoring. Si más de cuatro consultas se ven afectadas, el comentario enumera las tres con mayor impacto y resume el resto.

{{< img src="database_monitoring/pr_reviews/schema-change-comment.png" alt="Un comentario de Datadog en una migración que elimina la columna order_item.quantity, enumerando las consultas afectadas con conteos de ejecución, cuándo se vio cada una por última vez y resultados de Workbench" style="width:100%;" >}}

Datadog detecta las siguientes sentencias en archivos SQL y cadenas SQL en su código:

- `DROP TABLE`
- `ALTER TABLE ... DROP COLUMN`
- `ALTER TABLE ... RENAME TO`
- `ALTER TABLE ... RENAME COLUMN`


<div class="alert alert-info">Datadog no revisa los métodos de migración de ORM, tales como <code>remove_column</code> o <code>rename_table</code>.</div>

### Optimizaciones de consultas {#query-optimizations}

Datadog ejecuta consultas de Postgres nuevas y modificadas a través de los optimizadores de consultas de Database Monitoring y agrega comentarios con soluciones sugeridas para los problemas identificados:

| Sugerencia | Lo que Datadog marca |
| ---------- | ------------------ |
| **Índice faltante** | La consulta no tiene un índice que respalde su filtro u ordenamiento. El comentario incluye la sentencia `CREATE INDEX` para agregar y a cuántas otras consultas ayudaría el índice. |
| **`SELECT *`** | La consulta selecciona todas las columnas. Cuando es posible, el comentario incluye una reescritura que nombra las columnas. |

### Análisis de impacto {#impact-analysis}

Cuando habilita [Database Monitoring Workbench][2], Datadog puede ejecutar su cambio contra una instancia efímera de Postgres creada a partir del esquema y las estadísticas que recopila Database Monitoring para evaluar lo siguiente:

| Cambio | Lo que hace Datadog | Lo que muestra el comentario |
| ------ | --------------------- | ---------------------- |
| **Migración** que elimina o cambia el nombre de un objeto, en SQL sin procesar | Aplica las sentencias modificadas a una instancia de Workbench y vuelve a ejecutar las consultas de producción que utilizan las tablas afectadas. | Las consultas cuyo plan, uso de índices, tiempo de ejecución o lecturas lógicas cambiaron. |
| **Migración** que falla | Aplica las sentencias modificadas a una instancia de Workbench. | El error que devolvió Postgres. |
| **Migración** que provoca que una consulta de producción falle | Aplica las sentencias modificadas y vuelve a ejecutar las consultas de producción que utilizan las tablas afectadas. | La consulta que falló y el motivo. |
| **Nueva consulta**: una sentencia `SELECT`, `INSERT`, `UPDATE` o `DELETE` de Postgres | Ejecuta la consulta en una instancia de Workbench junto con la carga de trabajo de producción para las mismas tablas. | Tiempo de ejecución mediano y p95, lecturas lógicas medianas, índices utilizados y un esquema del plan de consulta. |

<div class="alert alert-info">
<p>Los fallos causados por objetos o datos que Workbench no reproduce, como una función faltante o una violación de restricción en filas sintéticas, no se reportan.</p>
<p>Workbench solo vuelve a ejecutar <code>CREATE</code>, <code>ALTER</code>, <code>DROP</code>, y <code>RENAME</code> sentencias, y <code>SET search_path</code>. Nunca vuelve a ejecutar sentencias de modificación de datos o procedimentales de una migración.</p>
</div>

## Limitaciones {#limitations}

| Limitación | Detalles |
| ---------- | ------- |
| **Solo se admite GitHub** | Las solicitudes de extracción en GitLab, Azure DevOps y Bitbucket no se revisan. |
| **Las consultas deben ejecutarse en una base de datos monitoreada para contar con evidencia** | La evidencia proviene de las últimas 24 horas de datos de Database Monitoring. Las consultas que se ejecutaron hace más de 24 horas o en bases de datos que Database Monitoring no monitorea no encuentran coincidencias. |
| **Las optimizaciones y el análisis de impacto solo son compatibles con Postgres** | Otros motores de base de datos no son compatibles con estas funciones. |
| **Los archivos de prueba y generados no se revisan** | Las consultas en archivos de prueba no reflejan lo que ejecuta su aplicación, y el código generado duplica su fuente, por lo que Datadog omite ambos. |
| **Solo se admiten algunos lenguajes** | Datadog revisa Python, Go, JavaScript y TypeScript, Ruby, Java y Kotlin, Rust, PHP, C#, Elixir y SQL. Se omiten los archivos en otros lenguajes. |
| **La revisión de migraciones requiere SQL** | Los cambios de esquema disruptivos se detectan en archivos SQL y cadenas SQL, no en métodos de migración de ORM. Workbench solo ejecuta migraciones desde archivos SQL en un directorio de migraciones. |
| **El SQL reconstruido es aproximado** | El SQL reconstruido a partir de código ORM puede no coincidir con la sentencia exacta que envía su aplicación, por lo que algunas consultas modificadas no se pueden vincular con las consultas de producción. |

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/database_monitoring/
[2]: /es/database_monitoring/database_monitoring_workbench/
[3]: /es/integrations/github/
[4]: /es/source_code/source-code-management/
[5]: /es/database_monitoring/schema_explorer/