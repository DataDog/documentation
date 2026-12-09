---
further_reading:
- link: /security/cloud_security_management/guide
  tag: Documentación
  text: Guías de Cloud Security
- link: /security/cloud_security_management/setup
  tag: Documentación
  text: Configuración de Cloud Security
title: Usar filtros para excluir recursos de la evaluación
---
Puede usar etiquetas de recursos para crear filtros que incluyan o excluyan recursos de la evaluación por parte de Cloud Security. Los filtros deben especificarse como una lista de pares `key:value` separados por comas.

**Notas**:

- Puede usar filtros de evaluación de recursos solo con recursos en la nube que escanean las integraciones en la nube.
- Las etiquetas deben aplicarse directamente al recurso. Los filtros no tienen en cuenta las etiquetas de usuario añadidas en Datadog.

| Formato                       | Valor        |
|------------------------------|--------------|
| Lista de permitidos                    | `key:value`  |
| Lista de bloqueados                    | `!key:value` |
| Comodín de un solo carácter    | `?`          |
| Comodín de varios caracteres | `*`          |

La lista de permitidos le permite especificar etiquetas que deben aplicarse a un recurso para que Cloud Security lo evalúe. Las etiquetas de la lista de permitidos se evalúan como declaraciones OR. En otras palabras, al menos una de las etiquetas de la lista de permitidos debe estar presente para que un recurso sea evaluado. Por el contrario, las etiquetas de la lista de bloqueados se evalúan como declaraciones AND y tienen prioridad sobre las etiquetas de la lista de permitidos.

**Ejemplos**:

- `!env:staging` excluye los recursos que tienen la etiqueta `env:staging`.
- `datadog:monitored, env:prod*` evalúa los recursos que tienen al menos una de estas etiquetas.
- `!env:staging, !testing` excluye los recursos que tienen tanto la etiqueta `env:staging` como la `testing`.
- `datadog:monitored, !region:us-east1` evalúa los recursos que tienen la etiqueta `datadog:monitored`, siempre y cuando el recurso no tenga aplicada la etiqueta `region:us-east1`.

## Excluir recursos en la nube de la evaluación {#exclude-cloud-resources-from-evaluation}

{{< tabs >}}
{{% tab "AWS" %}}

1. En la página [**Cloud Security Setup**][1], haga clic en **Cloud Integrations**.
1. Expanda la sección **AWS** y haga clic en la cuenta para la que desea crear filtros de evaluación de recursos. Se abre un panel lateral con opciones de configuración para esa cuenta.
1. En **Evaluation Filters**, haga clic en **Limit to Specific Resources**. Luego, haga clic en **Add Resource Tags**, añada las etiquetas `key:value` según sea necesario y haga clic en **Save**.

[1]: https://app.datadoghq.com/security/configuration/csm/setup

{{% /tab %}}
{{% tab "Azure" %}}

1. En la página [**Cloud Security Setup**][1], haga clic en **Cloud Integrations**.
1. Expanda la sección **Azure** y haga clic en la suscripción para la que desea crear filtros de evaluación de recursos. Se abre un panel lateral con opciones de configuración para esa suscripción.
1. En **Evaluation Filters**, haga clic en **Limit to Specific Resources**. Luego, haga clic en **Add Resource Tags**, añada las etiquetas `key:value` según sea necesario y haga clic en **Save**.

[1]: https://app.datadoghq.com/security/configuration/csm/setup

{{% /tab %}}
{{% tab "Google Cloud" %}}

1. En la página [**Cloud Security Setup**][1], haga clic en **Cloud Integrations**.
1. Expanda la sección **GCP** y haga clic en el proyecto para el que desea crear filtros de evaluación de recursos. Se abre un panel lateral con opciones de configuración para ese proyecto.
1. En **Evaluation Filters**, haga clic en **Limit to Specific Resources**. Luego, haga clic en **Add Resource Tags**, añada las etiquetas `key:value` según sea necesario y haga clic en **Save**.

[1]: https://app.datadoghq.com/security/configuration/csm/setup

{{% /tab %}}
{{% tab "OCI" %}}

1. En la página [**Cloud Security Setup**][1], haga clic en **Cloud Integrations**.
1. Expanda la sección **OCI**.
1. En **Resource Evaluation Filters**, haga clic en el icono **Plus** (+).
1. Ingrese una lista separada por comas de pares `key:value` para las etiquetas que desea incluir en la lista de permitidos o en la lista de bloqueados.
1. Haga clic en **Guardar**.

[1]: https://app.datadoghq.com/security/configuration/csm/setup

{{% /tab %}}
{{< /tabs >}}

## Excluir contenedores de la evaluación mediante el Datadog Agent {#exclude-containers-from-evaluation-using-the-datadog-agent}

Para obtener información sobre cómo configurar su Datadog Agent para excluir contenedores del monitoreo de seguridad, consulte [Administración de detección de contenedores][1].

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/containers/guide/container-discovery-management/#security-configuration