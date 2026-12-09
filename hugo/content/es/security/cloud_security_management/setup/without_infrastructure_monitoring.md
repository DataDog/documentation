---
title: Configuración de Cloud Security sin Infrastructure Monitoring
---
## Configure Cloud Security con su proveedor de nube {#set-up-cloud-security-with-your-cloud-provider}

Además de configurar Cloud Security con o sin un Agent, también puede configurarlo sin Infrastructure Monitoring. Al hacerlo, se deshabilita el envío de datos de métricas (incluidas las Custom Metrics) para que los hosts dejen de aparecer en Datadog.

### AWS {#aws}

1. Vaya a la [página de configuración de integración de AWS][2] en Datadog.
1. En la pestaña {{< ui >}}Configuration{{< /ui >}}, seleccione la cuenta en la que desea habilitar Cloud Security.<br />Si no ve la cuenta requerida, agréguela haciendo clic en {{< ui >}}Add AWS Account(s){{< /ui >}} y siguiendo las instrucciones en pantalla.
1. Para desactivar el monitoreo de infraestructura en la cuenta seleccionada, debajo del número de cuenta, vaya a la pestaña {{< ui >}}Metric Collection{{< /ui >}}, luego haga clic en el enlace {{< ui >}}disable metric collection{{< /ui >}}. Luego, haga clic en {{< ui >}}Disable Metric Collection{{< /ui >}} para confirmar.
1. En la pestaña {{< ui >}}Resource Collection{{< /ui >}}, cambie el interruptor {{< ui >}}Enable Resource Collection{{< /ui >}} a la posición de encendido.
1. Haga clic en {{< ui >}}Save{{< /ui >}} para completar la configuración.

**Nota**: En su configuración de Cloud Security, establezca [filtros de evaluación de recursos][1] para limitar la cantidad de hosts en los que necesita seguridad.

### Azure {#azure}

1. Vaya a la [página de configuración de integración de Azure][3] en Datadog.
1. Seleccione el ID de cliente o la suscripción en la que desea habilitar Cloud Security.<br />Si no ve el ID de cliente requerido, agréguelo haciendo clic en {{< ui >}}Add New App Registration{{< /ui >}} y siguiendo las instrucciones en pantalla.
1. Para desactivar el monitoreo de infraestructura en la cuenta seleccionada, debajo del ID de cliente, vaya a la pestaña {{< ui >}}Metric Collection{{< /ui >}}, luego desactive el interruptor {{< ui >}}Enable Metric Collection{{< /ui >}}. 
1. En la pestaña {{< ui >}}Resource Collection{{< /ui >}}, cambie el interruptor {{< ui >}}Enable Resource Collection{{< /ui >}} a la posición de encendido.
1. Haga clic en {{< ui >}}Save{{< /ui >}} para completar la configuración.

**Nota**: En su configuración de Cloud Security, establezca [filtros de evaluación de recursos][1] para limitar la cantidad de hosts en los que necesita seguridad.

### Google Cloud Platform {#google-cloud-platform}

1. Vaya a la [página de configuración de Google Cloud Platform][4] en Datadog.
1. Seleccione la cuenta de servicio en la que desea habilitar Cloud Security.<br />Si no ve la cuenta requerida, agréguela haciendo clic en {{< ui >}}Add GCP Account{{< /ui >}} y siguiendo las instrucciones en pantalla.
1. Para desactivar el monitoreo de infraestructura en la cuenta seleccionada, debajo del nombre de la cuenta, vaya a la pestaña {{< ui >}}Metric Collection{{< /ui >}}. Luego, encima de la tabla Metric Collection, haga clic en {{< ui >}}Disable All{{< /ui >}}.
1. En la pestaña {{< ui >}}Resource Collection{{< /ui >}}, cambie el interruptor {{< ui >}}Enable Resource Collection{{< /ui >}} a la posición de encendido.
1. Haga clic en {{< ui >}}Save{{< /ui >}} para completar la configuración.

**Nota**: En su configuración de Cloud Security, establezca [filtros de evaluación de recursos][1] para limitar la cantidad de hosts en los que necesita seguridad.

### Oracle Cloud Infrastructure {#oracle-cloud-infrastructure}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">Oracle Cloud Infrastructure (OCI) no es compatible con el sitio seleccionado ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

1. Vaya a la [página de configuración de Oracle Cloud Infrastructure][5] en Datadog.
1. Seleccione la tenancy en la que desea habilitar Cloud Security.<br />Si no ve la tenancy requerida, agréguela haciendo clic en {{< ui >}}Add New Tenancy{{< /ui >}} y siguiendo las instrucciones en pantalla.
1. Para desactivar el monitoreo de infraestructura en la tenancy seleccionada, debajo del nombre de la tenancy, vaya a la pestaña {{< ui >}}Metric Collection{{< /ui >}}. Luego, encima de la tabla Metric Collection, haga clic en {{< ui >}}Disable All{{< /ui >}}.
1. En la pestaña {{< ui >}}Resource Collection{{< /ui >}}, cambie el interruptor {{< ui >}}Enable Resource Collection{{< /ui >}} a la posición de encendido.
1. Haga clic en {{< ui >}}Save{{< /ui >}} para completar la configuración.

**Nota**: En su configuración de Cloud Security, establezca [filtros de evaluación de recursos][1] para limitar la cantidad de hosts en los que necesita seguridad.

## Configure el Datadog Agent {#set-up-the-datadog-agent}

Si está utilizando el Datadog Agent, debe ejecutar la versión 7.46 o posterior del Agent.

{{< tabs >}}
{{% tab "Servidor " %}}

1. Abra el [archivo de configuración datadog.yaml][1].
2. Agregue `enable_payloads` como un atributo de nivel superior en cualquier parte del archivo de configuración con los siguientes ajustes:

    ```yaml
    enable_payloads:
        series: false
        events: false
        service_checks: false
        sketches: false
    ```

3. [Configure el Agent con Cloud Security][2].
4. [Reinicie el Agent][3].

[1]: /es/agent/configuration/agent-configuration-files/
[2]: /es/security/cloud_security_management/setup/agent
[3]: /es/agent/configuration/agent-commands/#restart-the-agent
{{% /tab %}}
{{% tab "Docker" %}}

Si está utilizando el Agent en un contenedor Docker, agregue las siguientes variables de entorno a la [configuración de Cloud Security para el Agent][4] y establézcalas en `false`:

```shell
-e DD_ENABLE_PAYLOADS_EVENTS=false \
-e DD_ENABLE_PAYLOADS_SERIES=false \
-e DD_ENABLE_PAYLOADS_SERVICE_CHECKS=false \
-e DD_ENABLE_PAYLOADS_SKETCHES=false \
```

[4]: /es/security/cloud_security_management/setup/agent/docker/

{{% /tab %}}
{{% tab "Kubernetes" %}}

Si está implementando el Agent en Kubernetes, realice los siguientes cambios en su chart de Helm además de la [configuración de Cloud Security para el Agent][5]:

```yaml
datadog:
[...]
  processAgent:
    processCollection: false
    containerCollection: false
[...]
  env:
    - name: DD_ENABLE_PAYLOADS_EVENTS
      value: "false"
    - name: DD_ENABLE_PAYLOADS_SERIES
      value: "false"
    - name: DD_ENABLE_PAYLOADS_SERVICE_CHECKS
      value: "false"
    - name: DD_ENABLE_PAYLOADS_SKETCHES
      value: "false"
```
[5]: /es/security/cloud_security_management/setup/agent/kubernetes?tab=helm
{{% /tab %}}
{{< /tabs >}}

[1]: /es/security/cloud_security_management/guide/resource_evaluation_filters/
[2]: https://app.datadoghq.com/integrations/amazon-web-services
[3]: https://app.datadoghq.com/integrations/azure
[4]: https://app.datadoghq.com/integrations/google-cloud-platform
[5]: https://app.datadoghq.com/integrations/oracle-cloud-infrastructure