---
description: Analice las tablas de PostgreSQL en busca de datos confidenciales con
  Data Security, utilizando el Datadog Agent que ejecuta para Database Monitoring.
disable_toc: false
further_reading:
- link: /database_monitoring/setup_postgres/
  tag: Documentación
  text: Configure Database Monitoring para PostgreSQL
- link: /agent/fleet_automation/
  tag: Documentación
  text: Fleet Automation
- link: /security/data_security/findings/
  tag: Documentación
  text: Investigue los hallazgos de Data Security
title: Configure Data Security para PostgreSQL
---
{{< callout url="https://www.datadoghq.com/product-preview/dspm/" btn_hidden="false" header="¡Únase a la vista previa!">}}
Data Security está en versión preliminar. Para solicitar acceso, complete el formulario.
{{< /callout >}}

## Descripción general {#overview}

Data Security analiza las tablas de PostgreSQL utilizando el Datadog Agent empleado para Database Monitoring. Datadog envía la lista de tablas a analizar al Agent a través de [Remote Configuration][1].

El Agent analiza continuamente algunas tablas a la vez, leyendo una muestra de filas de cada tabla en su entorno. Solo envía metadatos de coincidencias a Datadog. Los datos analizados no salen de su entorno.

## Requisitos previos {#prerequisites}

- [Database Monitoring][2] está configurado en el servidor de PostgreSQL.
- El Agent que monitorea el servidor ejecuta Datadog Agent 7.86.0 o posterior.
- [Schema collection][8] está habilitada en la configuración de Database Monitoring del servidor. La recopilación de esquemas está habilitada de forma predeterminada con el Agent 7.80.0 y versiones posteriores. No establezca `collect_schemas.enabled` en `false`.
- Su rol de Datadog tiene el permiso Integrations Manage para activar el análisis.
- [Remote Configuration][1] está habilitada para su organización y conectada en el Agent.
- Opcional: para actualizar o configurar el Agent desde el panel lateral con Fleet Automation, su rol también necesita los [permisos de Fleet Automation][7]. Puede habilitar el análisis sin Fleet Automation.

## Configure el Agent {#configure-the-agent}

Vaya a la [página de configuración de Data Security][3], haga clic en la pestaña {{< ui >}}Postgres{{< /ui >}} y, a continuación, haga clic en el servidor para abrir su panel lateral. El panel lateral verifica cada requisito y muestra un estado para cada uno de los siguientes pasos.

### Actualice el Agent {#upgrade-the-agent}

Si el Agent ejecuta una versión anterior a la 7.86.0, actualícelo:

- Si [Remote Agent Management][4] está habilitado en el Agent, actualícelo desde el panel lateral con Fleet Automation. Para conocer las versiones del Agent compatibles, consulte los [requisitos previos para la actualización remota][9].
- De lo contrario, siga las [instrucciones de actualización del Agent][5].

### Actualice la configuración del Agent {#update-the-agent-configuration}

Si [Remote Agent Management][4] está habilitado en el Agent, envíe la siguiente configuración desde el panel lateral. De lo contrario, agréguelos al archivo `datadog.yaml` del Agent:

```yaml
data_security:
  enabled: true
shared_library_check:
  enabled: true
remote_configuration:
  enabled: true
```

Opcional: para que los escaneos utilicen TLS cuando la instancia de integración `postgres` no lo requiera, establezca también `enforce_ssl` en `true`:

```yaml
data_security:
  enabled: true
  enforce_ssl: true
```

Con `enforce_ssl: true`, el Agent cambia el modo `ssl` de la instancia de integración a `require` para los escaneos cuando el modo no está configurado, `disable`, `allow` o `prefer`. El Agent mantiene los modos más estrictos `require`, `verify-ca` y `verify-full`. El Agent no escanea un servidor al que se conecta a través de un socket UNIX.

Después de editar `datadog.yaml`, [reinicie el Agent][6] para aplicar la configuración.

## Otorgue acceso de lectura a las tablas {#grant-read-access-to-the-tables}

Data Security se conecta con el usuario de base de datos `datadog` que utiliza Database Monitoring. Otorgue al usuario `datadog` acceso `SELECT` a las tablas que desea escanear. Por ejemplo, para otorgar acceso a todas las tablas de un esquema:

```sql
GRANT USAGE ON SCHEMA <SCHEMA_NAME> TO datadog;
GRANT SELECT ON ALL TABLES IN SCHEMA <SCHEMA_NAME> TO datadog;
ALTER DEFAULT PRIVILEGES IN SCHEMA <SCHEMA_NAME> GRANT SELECT ON TABLES TO datadog;
```

`ALTER DEFAULT PRIVILEGES` se aplica solo a las tablas que el usuario que ejecuta el comando crea posteriormente. Si otro rol crea tablas en el esquema, ejecute el comando para ese rol, reemplazando `<TABLE_OWNER>` con el rol que posee las tablas:

```sql
ALTER DEFAULT PRIVILEGES FOR ROLE <TABLE_OWNER> IN SCHEMA <SCHEMA_NAME> GRANT SELECT ON TABLES TO datadog;
```

Para ejecutar este comando, debe ser miembro del rol `<TABLE_OWNER>` o un superusuario.

### Otorgue acceso de lectura a todos los esquemas {#grant-read-access-to-all-schemas}

Para otorgar acceso de lectura a cada esquema a la vez, utilice uno de los siguientes métodos.

En PostgreSQL 14 y versiones posteriores, otorgue el rol predefinido `pg_read_all_data` al usuario `datadog`. El usuario puede entonces leer cada tabla en cada esquema y base de datos de la instancia, incluyendo las tablas creadas posteriormente:

```sql
GRANT pg_read_all_data TO datadog;
```

En cualquier versión, ejecute el siguiente bloque en cada base de datos para escanear. Ejecuta los comandos anteriores para cada esquema, excepto los esquemas del sistema:

```sql
DO $$
DECLARE
  schema_name text;
BEGIN
  FOR schema_name IN
    SELECT nspname FROM pg_namespace
    WHERE nspname NOT LIKE 'pg\_%' AND nspname <> 'information_schema'
  LOOP
    EXECUTE format('GRANT USAGE ON SCHEMA %I TO datadog', schema_name);
    EXECUTE format('GRANT SELECT ON ALL TABLES IN SCHEMA %I TO datadog', schema_name);
    EXECUTE format('ALTER DEFAULT PRIVILEGES IN SCHEMA %I GRANT SELECT ON TABLES TO datadog', schema_name);
  END LOOP;
END $$;
```

El bloque se aplica a los esquemas que existen cuando lo ejecuta. Para un esquema creado posteriormente, ejecute los comandos para ese esquema. Ejecute el bloque como superusuario o como propietario de los esquemas y sus tablas. Para las tablas que otro rol cree posteriormente, ejecute también el comando `FOR ROLE` para ese rol.

Si el usuario `datadog` no puede leer las tablas en una base de datos, esa base de datos aparece bajo problemas de configuración en el panel lateral.

## Habilitar el escaneo {#enable-scanning}

1. Vaya a la [página de configuración de Data Security][3] y haga clic en la pestaña {{< ui >}}Postgres{{< /ui >}}.
1. En la fila del servidor que se va a escanear, active el interruptor {{< ui >}}Scanning{{< /ui >}} y confirme.

El escaneo se aplica a cada servidor por separado.

## Verifique la configuración {#verify-the-setup}

El panel lateral enumera los Agents que monitorean el servidor, junto con sus {{< ui >}}Agent name{{< /ui >}}, {{< ui >}}Version{{< /ui >}}, el estado de {{< ui >}}Remote Agent Management{{< /ui >}} y {{< ui >}}Remote config status{{< /ui >}}.

Después del primer escaneo, verifique {{< ui >}}Setup issues{{< /ui >}} en el panel lateral. Los permisos de lectura faltantes se agrupan por base de datos, por ejemplo `The database user lacks the privileges to read tables in 1 database. Grant it read access to scan this database.` Para listar las bases de datos afectadas, haga clic en {{< ui >}}See databases{{< /ui >}}. Para solucionar el problema, [otorgue acceso de lectura](#grant-read-access-to-all-schemas) al usuario `datadog` en cada una de esas bases de datos.

## Deshabilitar el escaneo {#disable-scanning}

1. Vaya a la [página de configuración de Data Security][3] y haga clic en la pestaña {{< ui >}}Postgres{{< /ui >}}.
1. En la fila del servidor, desactive el interruptor {{< ui >}}Scanning{{< /ui >}} y confirme.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/remote_configuration/
[2]: /es/database_monitoring/setup_postgres/
[3]: https://app.datadoghq.com/sensitive-data-scanner/configuration/data-security/postgres
[4]: /es/agent/guide/setup_remote_config/#enable-remote-agent-management
[5]: /es/agent/fleet_automation/upgrade_agents/
[6]: /es/agent/configuration/agent-commands/#restart-the-agent
[7]: /es/agent/fleet_automation/#control-access-to-fleet-automation
[8]: /es/database_monitoring/schema_explorer/?tab=postgres#tuning-schema-collection
[9]: /es/agent/fleet_automation/upgrade_agents/#prerequisites