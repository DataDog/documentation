---
description: Instale y configure Database Monitoring para IBM Db2 autohospedado.
further_reading:
- link: /integrations/ibm-db2/
  tag: Documentación
  text: Integración de IBM Db2
- link: /database_monitoring/
  tag: Documentación
  text: Database Monitoring
- link: /database_monitoring/guide/database_identifier/
  tag: Documentación
  text: Especificación de un identificador de base de datos
title: Configuración de Database Monitoring para IBM Db2 autohospedado
---
<div class="alert alert-info">
Esta función está en versión preliminar y requiere Datadog Agent v7.86 o posterior. Los clientes que participen en la versión preliminar de Datadog Database Monitoring para IBM Db2 <strong>no tendrán que pagar</strong> por el uso durante ese período. Para solicitar acceso, comuníquese con su equipo de cuenta de Datadog.
</div>

Datadog Database Monitoring (DBM) para IBM Db2 recopila metadatos de instancias de bases de datos, métricas de rendimiento de consultas y SQL ofuscado para ayudarle a investigar el rendimiento de la base de datos.

Utilice esta guía para bases de datos Db2 autohospedadas, incluidas las bases de datos que se ejecutan en máquinas virtuales en la nube, como Amazon EC2.

## Antes de comenzar {#before-you-begin}

Versiones de IBM Db2 compatibles
: 11.1, 11.5 y 12.1.

Versiones de Agent compatibles
: 7.86 o posterior. El Agent no incluye el controlador `ibm_db` de Python. Instale el controlador como se describe en el [Paso 3](#step-3-install-the-agent-and-the-ibm_db-driver).

Plataformas compatibles
: IBM Db2 para Linux, UNIX y Windows (Db2 LUW).

Acceso a la red
: Permita que el Agent se conecte a la dirección directa de cada servidor Db2 a través del puerto de servicio de Db2 (`50000` de forma predeterminada). Permita conexiones HTTPS salientes a [Datadog][23]. En Amazon EC2, configure los grupos de seguridad y el enrutamiento de VPC para permitir conexiones desde el servidor del Agent a los servidores Db2.

## Datos recopilados {#data-collected}

Database Monitoring recopila los siguientes datos de IBM Db2:

**Instancia de base de datos**
: Información de la instancia, incluyendo la versión de la base de datos, el nombre de servidor y el puerto, recopilada cada 5 minutos. Las etiquetas personalizadas admiten el filtrado y la agrupación.

**Métricas de consultas**
: Métricas de rendimiento agregadas para consultas normalizadas, recopiladas de la caché de paquetes de Db2 cada 10 segundos de forma predeterminada. Las métricas incluyen conteos de ejecución, tiempo de ejecución, tiempo de CPU, filas leídas, filas devueltas, esperas de bloqueo y tiempo de espera de bloqueo.

**Texto completo de la consulta**
: Texto SQL ofuscado vinculado a las métricas de consulta por firma de consulta.

## Configuración {#setup}

### Paso 1: Habilite el monitoreo {#step-1-enable-monitoring}

Como administrador de la instancia de Db2, habilite los interruptores de monitoreo descritos en las [instrucciones para habilitar el monitoreo][1] de la integración de IBM Db2.

En cada base de datos monitoreada en cada servidor, incluyendo las instancias en espera de recuperación ante desastres de alta disponibilidad (HADR), verifique la configuración de las métricas de actividad y solicitud. Reemplace `<DB_NAME>` con el nombre de la base de datos que desea monitorear:

```shell
db2 get db cfg for <DB_NAME> | grep -i MON_
```

`MON_ACT_METRICS` y `MON_REQ_METRICS` deben ser `BASE` o `EXTENDED`. El valor predeterminado de Db2 es `BASE`. Si cualquiera de las configuraciones es `NONE`, conéctese a la base de datos como administrador y establézcala en `BASE`:

```shell
db2 connect to <DB_NAME>
db2 UPDATE DB CFG FOR <DB_NAME> USING <PARAMETER> BASE
```

La conexión permite que la actualización de la configuración surta efecto en línea. `MON_ACT_METRICS` debe estar habilitado porque las métricas de consulta dependen de los conteos de ejecución del coordinador registrados a través de las métricas de actividad.

Para obtener más detalles, consulte el [comando UPDATE DATABASE CONFIGURATION][2], el [parámetro de métricas de actividad][3] y el [parámetro de métricas de solicitud][4] de IBM.

### Paso 2: Cree el usuario de Datadog y otorgue acceso {#step-2-create-the-datadog-user-and-grant-access}

Cree un usuario `datadog` dedicado en el sistema operativo o proveedor de autenticación utilizado por Db2. Conéctese a cada base de datos que desee monitorear como un usuario con autoridad `ACCESSCTRL` o `SECADM`, y otorgue acceso a las funciones de monitoreo:

```sql
GRANT CONNECT ON DATABASE TO USER datadog;
GRANT EXECUTE ON FUNCTION SYSPROC.MON_GET_INSTANCE TO USER datadog;
GRANT EXECUTE ON FUNCTION SYSPROC.MON_GET_DATABASE TO USER datadog;
GRANT EXECUTE ON FUNCTION SYSPROC.MON_GET_BUFFERPOOL TO USER datadog;
GRANT EXECUTE ON FUNCTION SYSPROC.MON_GET_TABLESPACE TO USER datadog;
GRANT EXECUTE ON FUNCTION SYSPROC.MON_GET_TRANSACTION_LOG TO USER datadog;
GRANT EXECUTE ON FUNCTION SYSPROC.MON_GET_PKG_CACHE_STMT TO USER datadog;
```

Estos permisos no incluyen acceso de lectura a las tablas. Para obtener más detalles, consulte [Permisos de base de datos][5].

#### Almacene su contraseña de forma segura {#securely-store-your-password}

{{% dbm-secret %}}

### Paso 3: Instale el Agent y el controlador `ibm_db` {#step-3-install-the-agent-and-the-ibm-db-driver}

Instale el Agent en el servidor Db2 o en un servidor independiente con acceso de red a la dirección directa de cada servidor de base de datos. Un Agent instalado en un servidor también puede monitorear Db2 ejecutándose en Docker o Kubernetes.

Seleccione el método de implementación del Agent:

{{< tabs >}}
{{% tab "Servidor" %}}

1. [Instalar Datadog Agent][6] versión 7.86 o posterior.
2. En Linux, instale el controlador de IBM con el instalador de paquetes de Python integrado del Agent:

   ```shell
   sudo -Hu dd-agent /opt/datadog-agent/embedded/bin/pip install ibm_db==3.2.6
   ```

   Para conocer los requisitos de compilador y biblioteca, consulte [Dependencias][7]. Para redes restringidas, consulte [Instalación de la biblioteca cliente de `ibm_db` sin conexión][8].

   Para Windows, siga las [instrucciones de instalación del controlador de Windows][13] de la integración de IBM Db2.

[6]: /es/agent/
[7]: /es/integrations/ibm-db2/#dependencies
[8]: /es/integrations/ibm-db2/#installing-ibm_db-client-library-offline
[13]: /es/integrations/ibm-db2/#windows

{{% /tab %}}
{{% tab "Docker" %}}

Instale Docker siguiendo las instrucciones para el sistema operativo de su servidor. Para Amazon Linux, siga las [instrucciones de instalación de Docker en AWS][24], incluyendo la reconexión para aplicar los cambios de pertenencia al grupo de Docker.

La imagen del contenedor del Agent no incluye el controlador de `ibm_db`. Cree una imagen personalizada que incluya el controlador:

```dockerfile
FROM registry.datadoghq.com/agent:<AGENT_VERSION>
RUN /opt/datadog-agent/embedded/bin/pip install ibm_db==3.2.6
```

Reemplace `<AGENT_VERSION>` con `7.86.0` o una versión posterior. Guarde el Dockerfile y cree la imagen desde el mismo directorio:

```shell
docker build -t dd-agent-db2:<AGENT_VERSION> .
```

La instalación de `ibm_db` descarga el controlador CLI de IBM, por lo que la creación de la imagen requiere acceso de red a IBM. Para entornos con acceso restringido a la red, consulte [Instalación de la biblioteca cliente `ibm_db` sin conexión][8].

Continúe con la comprobación compartida y la configuración del controlador en el [Paso 4](#step-4-configure-the-agent) y luego [ejecute el contenedor del Agent](#run-the-agent-in-docker). Para otras opciones del Docker Agent, consulte la [documentación del Docker Agent][21]. Para configurar la comprobación con etiquetas de contenedor en lugar de un archivo de configuración montado, siga las [instrucciones de Docker Autodiscovery][9] y especifique `ibm_db2` como el nombre de la integración.

[8]: /es/integrations/ibm-db2/#installing-ibm_db-client-library-offline
[9]: /es/containers/docker/integrations/
[21]: /es/containers/docker/
[24]: https://docs.aws.amazon.com/AmazonECS/latest/developerguide/create-container-image.html#create-container-image-install-docker

{{% /tab %}}
{{% tab "Kubernetes" %}}

Cree una imagen de Agent personalizada utilizando el Dockerfile en la pestaña **Docker** y envíela a un registro accesible para su clúster. Configure el [Kubernetes Agent][22] para usar esta imagen.

Para la configuración de la integración, siga [Kubernetes Autodiscovery][12] o las [instrucciones de comprobación de clúster][11]. Especifique `ibm_db2` como el nombre de la integración y utilice los ajustes de conexión de base de datos que se muestran en el [Paso 4](#step-4-configure-the-agent).

Configure el [backend de secretos][10] en el Agent que ejecuta la comprobación. Con las comprobaciones de clúster, este es el Cluster Checks Runner, que también necesita la imagen personalizada y la [configuración de redireccionamiento automático de cliente (ACR)](#disable-automatic-client-reroute).

[10]: /es/agent/configuration/secrets-management/
[11]: /es/containers/cluster_agent/clusterchecks/
[12]: /es/containers/kubernetes/integrations/
[22]: /es/containers/kubernetes/

{{% /tab %}}
{{< /tabs >}}

### Paso 4: Configure el Agent {#step-4-configure-the-agent}

Para un servidor Linux o un [Docker Agent](#run-the-agent-in-docker), guarde esta configuración en el servidor del Agent en `/etc/datadog-agent/conf.d/ibm_db2.d/conf.yaml`. Cree el directorio si no existe. Para otras plataformas de servidor, consulte el [directorio de configuración del Agent][20]. Para Kubernetes, aplique la configuración de la instancia utilizando el método de configuración seleccionado en el Paso 3.

Configure una instancia de comprobación por cada base de datos en cada servidor. Database Monitoring requiere `host` y `port`. Este ejemplo monitorea una base de datos con el mismo nombre en dos servidores con direcciones fijas y distintas:

```yaml
init_config: {}
instances:
  - dbm: true
    host: db2-a.example.com
    port: 50000
    db: <DB_NAME>
    username: datadog
    password: "ENC[datadog_user_database_password]"
    service: <SERVICE>
    database_identifier:
      template: "$resolved_hostname:$port"
    tags:
      - env:<ENV>

  - dbm: true
    host: db2-b.example.com
    port: 50000
    db: <DB_NAME>
    username: datadog
    password: "ENC[datadog_user_database_password]"
    service: <SERVICE>
    database_identifier:
      template: "$resolved_hostname:$port"
    tags:
      - env:<ENV>
```

Si cada servidor ejecuta su propio Agent, incluya solo la entrada de ese servidor en su configuración. Agregue una entrada para cada base de datos adicional.

- Utilice la dirección directa de cada servidor. No utilice una IP virtual, un balanceador de carga ni un nombre DNS de conmutación por error. Consulte [Conectarse a un servidor fijo][14].
- Deshabilite ACR para el controlador IBM del Agent. Consulte [Deshabilitar el redireccionamiento automático de clientes](#disable-automatic-client-reroute).
- Mantenga estable el identificador de cada servidor durante los cambios de rol principal y de espera. No comparta un identificador de clúster entre servidores. Consulte [Configuración de HADR][16].
- No configure dos Agents ni instancias de verificación duplicadas para recopilar la misma base de datos en el mismo servidor.

#### Deshabilite el redireccionamiento automático de clientes {#disable-automatic-client-reroute}

Deshabilite el redireccionamiento automático de clientes para el controlador IBM del Agent, de modo que cada recopilador permanezca conectado al servidor configurado, incluso después de una toma de control de HADR. Una dirección directa por sí sola no impide que el controlador se redirija a otro servidor. El redireccionamiento mezcla las cargas de trabajo de dos servidores bajo un mismo identificador.

1. Cree un archivo `db2dsdriver.cfg` para el controlador del Agent, como `/etc/datadog-agent/db2dsdriver.cfg`. Para cada base de datos, servidor y puerto configurados, establezca tanto `enableAcr` como `enableAlternateServerListFirstConnect` en `false`. Para ver un ejemplo completo, consulte [Deshabilitar el redireccionamiento automático de clientes][15].
2. En el entorno del servicio del Agent, establezca la variable de entorno `DB2DSDRIVER_CFG_PATH` en la ruta absoluta del archivo. Establecer la variable en su shell no afecta al servicio del Agent.
   - **Linux (systemd)**: Ejecute `sudo systemctl edit datadog-agent` y añada:

     ```ini
     [Service]
     Environment="DB2DSDRIVER_CFG_PATH=/etc/datadog-agent/db2dsdriver.cfg"
     ```

   - **Windows**: Añada `DB2DSDRIVER_CFG_PATH=<PATH>` al valor de cadena múltiple `Environment` de la clave de registro `HKEY_LOCAL_MACHINE\SYSTEM\CurrentControlSet\Services\datadogagent`.
   - **Containers**: Copie `db2dsdriver.cfg` en la imagen o móntelo en el contenedor. Establezca `DB2DSDRIVER_CFG_PATH` en la ruta absoluta del archivo dentro del contenedor.

Aplique estos ajustes a la configuración del controlador del Agent, no a la configuración del controlador de su aplicación.

Para un Agent instalado en un servidor, [reinicie el Agent][17] después de configurar la comprobación, el controlador y el backend de secretos. Para Kubernetes, aplique la configuración actualizada al Agent que ejecuta la comprobación.

#### Ejecute el Agent en Docker {#run-the-agent-in-docker}

Después de preparar la configuración de la comprobación y `db2dsdriver.cfg`, ejecute el siguiente comando. Reemplace `<DATADOG_API_KEY>` con su clave de API de Datadog, `<DATADOG_SITE>` con su {{< region-param key=dd_site code="true" >}}, y `<AGENT_VERSION>` con la etiqueta que creó en el paso 3:

```shell
docker run -d --name dd-agent \
  --restart unless-stopped \
  --cgroupns host \
  --pid host \
  -e DD_API_KEY="<DATADOG_API_KEY>" \
  -e DD_SITE="<DATADOG_SITE>" \
  -e DB2DSDRIVER_CFG_PATH=/etc/datadog-agent/db2dsdriver.cfg \
  -v /var/run/docker.sock:/var/run/docker.sock:ro \
  -v /proc/:/host/proc/:ro \
  -v /sys/fs/cgroup/:/host/sys/fs/cgroup:ro \
  -v /etc/datadog-agent/conf.d/ibm_db2.d:/etc/datadog-agent/conf.d/ibm_db2.d:ro \
  -v /etc/datadog-agent/db2dsdriver.cfg:/etc/datadog-agent/db2dsdriver.cfg:ro \
  dd-agent-db2:<AGENT_VERSION>
```

El comando monta la configuración de la comprobación y la configuración del controlador en el contenedor, y establece `DB2DSDRIVER_CFG_PATH` en el proceso del Agent. Los ajustes en el shell del servidor o `datadog.yaml` no se propagan al contenedor automáticamente.

Para evitar exponer la contraseña del usuario `datadog` en texto plano, utilice el [paquete de gestión de secretos][10] del Agent y declare la contraseña utilizando la sintaxis `ENC[]`. Como alternativa, consulte la [documentación de variables de plantilla de Autodiscovery][25] para proporcionar la contraseña como variable de entorno.

### Paso 5: Valide {#step-5-validate}

Ejecute el comando de estado para el Agent que ejecuta la comprobación:

{{< tabs >}}
{{% tab "Servidor" %}}

```shell
datadog-agent status
```

{{% /tab %}}
{{% tab "Docker" %}}

```shell
docker exec dd-agent agent status
```

{{% /tab %}}
{{% tab "Kubernetes" %}}

Siga las [instrucciones para consultar el estado del Agent en Kubernetes][26]. Con las comprobaciones de clúster, verifique el estado del Cluster Checks Runner que ejecuta la comprobación de Db2.

[26]: /es/agent/configuration/agent-commands/#agent-information

{{% /tab %}}
{{< /tabs >}}

Busque `ibm_db2` bajo **Checks** y confirme que la comprobación no tenga errores. En Datadog, abra **Database Monitoring > Databases** para encontrar la instancia. Abra **Database Monitoring > Queries** y seleccione **IBM Db2** para ver las métricas de consulta.

## Personalice el identificador de base de datos {#customize-the-database-identifier}

La opción `database_identifier.template` controla cómo aparece la instancia en DBM. Establézcala explícitamente en `$resolved_hostname:$port` para distinguir entre los servidores y las distintas instancias de Db2 en un mismo servidor. Las variables de plantilla incluyen `$resolved_hostname`, `$host`, `$port` y claves de etiqueta configuradas como `$env`.

Para `host: db2-a.example.com`, `port: 50000` y la etiqueta `env:production`:

| Plantilla | Resultado |
| -------- | ------ |
| `$resolved_hostname:$port` | `db2-a.example.com:50000` |
| `$env-$resolved_hostname:$port` | `production-db2-a.example.com:50000` |

Utilice identificadores distintos para servidores distintos, incluyendo ambos miembros de un par HADR. Consulte [Cómo especificar un identificador de base de datos][18].

## Referencia de configuración {#configuration-reference}

Para todas las opciones de integración, consulte la [configuración de ejemplo][19].

### Configuración de Database Monitoring {#database-monitoring-settings}

| Campo | Tipo | Predeterminado | Descripción |
| ----- | ---- | ------- | ----------- |
| `dbm` | Booleano | `false` | Habilitar Database Monitoring. Se requiere para recopilar métricas de consulta y el texto completo de las consultas. |

### Identificador de base de datos {#database-identifier}

| Campo | Tipo | Predeterminado | Descripción |
| ----- | ---- | ------- | ----------- |
| `database_identifier.template` | cadena | `$resolved_hostname` | Plantilla para el identificador de base de datos. Admite `$resolved_hostname`, `$host`, `$port` y claves de etiqueta configuradas. Establezca explícitamente en `$resolved_hostname:$port` para conexiones directas. |

### Métricas de consulta {#query-metrics}

| Campo | Tipo | Predeterminado | Descripción |
| ----- | ---- | ------- | ----------- |
| `query_metrics.enabled` | Booleano | `true` | Habilitar la recopilación de métricas de consulta y del texto completo de las consultas. Requiere `dbm: true`. |
| `query_metrics.collection_interval` | número | `10` | Intervalo entre recopilaciones de métricas de consulta, en segundos. Debe ser mayor que cero. |
| `query_metrics.query_timeout` | entero | `10` | Tiempo de espera en segundos para cada escaneo de contador o búsqueda de texto de sentencia. No limita la duración total de la recopilación ni afecta a otros recopiladores. Debe ser mayor que cero. |

## Limitaciones {#limitations}

- Las métricas de consulta son diferencias entre los contadores acumulativos de caché de paquetes. Las nuevas entradas de caché establecen una línea base antes de que las ejecuciones posteriores aparezcan en las métricas. Es posible que no se registren las ejecuciones de sentencias expulsadas de la caché de paquetes entre recopilaciones.
- Para recopilar métricas de consulta de un servidor en espera de HADR, habilite las lecturas en ese servidor. Cada servidor informa su propia carga de trabajo de consultas. Consulte [Alta disponibilidad y recuperación ante desastres (HADR)][16].

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/integrations/ibm-db2/#enable-monitoring
[2]: https://www.ibm.com/docs/en/db2/12.1.x?topic=commands-update-database-configuration
[3]: https://www.ibm.com/docs/en/db2/12.1.x?topic=parameters-mon-act-metrics-monitoring-activity-metrics
[4]: https://www.ibm.com/docs/en/db2/12.1.x?topic=parameters-mon-req-metrics-monitoring-request-metrics
[5]: /es/integrations/ibm-db2/#database-permissions
[10]: /es/agent/configuration/secrets-management/
[14]: /es/integrations/ibm-db2/#connect-to-a-fixed-server
[15]: /es/integrations/ibm-db2/#disable-automatic-client-reroute
[16]: /es/integrations/ibm-db2/#high-availability-disaster-recovery-hadr
[17]: /es/agent/configuration/agent-commands/#restart-the-agent
[18]: /es/database_monitoring/guide/database_identifier/
[19]: https://github.com/DataDog/integrations-core/blob/master/ibm_db2/datadog_checks/ibm_db2/data/conf.yaml.example
[20]: /es/agent/configuration/agent-configuration-files/#agent-configuration-directory
[23]: /es/agent/configuration/network/#destinations
[25]: /es/containers/guide/template_variables/