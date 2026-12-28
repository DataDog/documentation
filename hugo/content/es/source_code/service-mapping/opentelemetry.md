---
code_lang: opentelemetry
code_lang_weight: 65
description: Configure la información de Git como atributos de recurso de OpenTelemetry
  para vincular los servicios instrumentados con los SDK de OpenTelemetry al código
  fuente.
further_reading:
- link: /opentelemetry/
  tag: Documentación
  text: Obtenga más información sobre OpenTelemetry en Datadog
- link: https://opentelemetry.io/docs/languages/sdk-configuration/declarative-configuration/
  tag: Sitio externo
  text: Configuración declarativa de OpenTelemetry
title: Incruste información de Git con los SDK de OpenTelemetry
type: multi-code-lang
---
## Descripción general {#overview}

Si instrumenta sus servicios con un SDK de OpenTelemetry o una distribución basada en uno, configure la información de Git como atributos de recurso de OpenTelemetry:

| Atributo de recurso         | Valor                                                               |
|----------------------------|---------------------------------------------------------------------|
| `vcs.repository.url.full`  | La URL de su repositorio, por ejemplo `git-provider.example/me/my-repo`. |
| `vcs.ref.head.revision`    | El SHA del commit utilizado para compilar su aplicación.                      |

Si utiliza un SDK de Datadog, incluso con la API de OpenTelemetry, siga las [instrucciones para su lenguaje][1] en su lugar.

## Requisitos previos {#prerequisites}

- Sus servicios están instrumentados con un SDK de OpenTelemetry. Consulte [Instrumente sus aplicaciones][5].
- Sus datos de OpenTelemetry llegan a Datadog. Consulte [Enviar datos de OpenTelemetry a Datadog][2].

## Configure los atributos de recurso {#set-the-resource-attributes}

Obtenga el SHA del commit ejecutando `git rev-parse HEAD` durante la compilación y luego insértelo en su imagen. Elija la opción que coincida con la forma en que configura su SDK:

| Su configuración | Opción |
|---|---|
| Usted configura su SDK con un archivo de configuración de OpenTelemetry | [Agregue la información de Git a su archivo de configuración](#add-the-git-information-to-your-configuration-file-recommended) (recomendado) |
| Usted configura su SDK con variables de entorno | [Utilice variables de entorno](#use-environment-variables) |

### Agregue la información de Git a su archivo de configuración (recomendado) {#add-the-git-information-to-your-configuration-file-recommended}

Utilice esta opción si configura su SDK con un archivo de [configuración declarativa][6] de OpenTelemetry.

1. Agregue las siguientes entradas a la sección `resource.attributes` de su archivo de configuración:

   ```yaml
   resource:
     attributes:
       - name: vcs.repository.url.full
         value: ${VCS_REPOSITORY_URL_FULL}
       - name: vcs.ref.head.revision
         value: ${VCS_REF_HEAD_REVISION}
   ```

1. Agregue las siguientes líneas al Dockerfile de su aplicación:

   ```dockerfile
   ARG VCS_REPOSITORY_URL_FULL
   ARG VCS_REF_HEAD_REVISION
   ENV VCS_REPOSITORY_URL_FULL=${VCS_REPOSITORY_URL_FULL} \
       VCS_REF_HEAD_REVISION=${VCS_REF_HEAD_REVISION}
   ```

1. Agregue los siguientes argumentos a su comando de compilación de Docker:

   ```shell
   docker build . \
     -t my-application \
     --build-arg VCS_REPOSITORY_URL_FULL=<git-provider.example/me/my-repo> \
     --build-arg VCS_REF_HEAD_REVISION=$(git rev-parse HEAD)
   ```

### Utilice variables de entorno {#use-environment-variables}

Utilice una de las siguientes opciones si configura su SDK con variables de entorno. Para usar un archivo de configuración en su lugar, consulte [Migrar a un archivo de configuración](#migrate-to-a-configuration-file).

Ambas opciones requieren que su SDK lea la variable de entorno `OTEL_RESOURCE_ATTRIBUTES`. La instrumentación automática y las configuraciones predeterminadas del SDK la leen. Si configura el recurso del SDK manualmente, incluya el detector de recursos de entorno.

{{% collapse-content title="Agregue atributos de recurso al inicio" level="h4" %}}
Utilice esta opción para incrustar la información de Git en su imagen en el momento de la compilación.

Si `OTEL_RESOURCE_ATTRIBUTES` se establece en tiempo de ejecución, por ejemplo en la especificación de su pod o mediante el [OpenTelemetry Operator][3], reemplaza cualquier valor de `OTEL_RESOURCE_ATTRIBUTES` establecido en su imagen. El siguiente script de inicio combina la información de Git definida en el momento de la compilación con el valor de `OTEL_RESOURCE_ATTRIBUTES` proporcionado en tiempo de ejecución.

Esta opción requiere un shell en su imagen. Las imágenes sin shell, como las imágenes distroless o `scratch`, no pueden ejecutar el script. Si utiliza el OpenTelemetry Operator con estas imágenes, utilice anotaciones en su lugar.

1. Guarde el siguiente script como `otel-env.sh` junto a su Dockerfile:

   ```sh
   #!/bin/sh
   # Add Git information to OTEL_RESOURCE_ATTRIBUTES, then start the application.
   # Attributes already set in OTEL_RESOURCE_ATTRIBUTES are kept.
   set -e
   add() {
     [ -n "$2" ] || return 0
     case ",${OTEL_RESOURCE_ATTRIBUTES}," in *",$1="*) return 0 ;; esac
     # Percent-encode "%", "," and "=" as the OpenTelemetry specification requires.
     v=$(printf '%s' "$2" | sed -e 's/%/%25/g' -e 's/,/%2C/g' -e 's/=/%3D/g')
     OTEL_RESOURCE_ATTRIBUTES="${OTEL_RESOURCE_ATTRIBUTES:+$OTEL_RESOURCE_ATTRIBUTES,}$1=$v"
   }
   add vcs.repository.url.full "$VCS_REPOSITORY_URL_FULL"
   add vcs.ref.head.revision "$VCS_REF_HEAD_REVISION"
   export OTEL_RESOURCE_ATTRIBUTES
   exec "$@"
   ```

1. Agregue las siguientes líneas al Dockerfile de su aplicación. Anteponga `/otel-env.sh` a su punto de entrada existente:

   ```dockerfile
   ARG VCS_REPOSITORY_URL_FULL
   ARG VCS_REF_HEAD_REVISION
   ENV VCS_REPOSITORY_URL_FULL=${VCS_REPOSITORY_URL_FULL} \
       VCS_REF_HEAD_REVISION=${VCS_REF_HEAD_REVISION}
   COPY --chmod=755 otel-env.sh /otel-env.sh
   ENTRYPOINT ["/otel-env.sh", "<your application entrypoint>"]
   ```

1. Agregue los siguientes argumentos a su comando de compilación de Docker:

   ```shell
   docker build . \
     -t my-application \
     --build-arg VCS_REPOSITORY_URL_FULL=<git-provider.example/me/my-repo> \
     --build-arg VCS_REF_HEAD_REVISION=$(git rev-parse HEAD)
   ```

**Nota**: Si la especificación de su pod de Kubernetes establece `command`, reemplaza el `ENTRYPOINT` de la imagen. En ese caso, agregue `/otel-env.sh` como el primer elemento de `command`.
{{% /collapse-content %}}

{{% collapse-content title="Establezca los atributos de recurso con anotaciones de pod de Kubernetes de OpenTelemetry" level="h4" %}}
Utilice esta opción si instrumenta cargas de trabajo de Kubernetes con el [OpenTelemetry Operator][3], o si utiliza el [K8s Attributes processor][9] del OpenTelemetry Collector con `otel_annotations: true`, y su herramienta de implementación puede proporcionar el SHA del commit en el momento de la implementación.

Agregue las siguientes [anotaciones][4] a su plantilla de pod:

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: my-application
spec:
  template:
    metadata:
      annotations:
        resource.opentelemetry.io/vcs.repository.url.full: "<git-provider.example/me/my-repo>"
        resource.opentelemetry.io/vcs.ref.head.revision: "<commitSha>"
```

Reemplace `<git-provider.example/me/my-repo>` con la URL de su repositorio y haga que su herramienta de implementación reemplace `<commitSha>` con el SHA del commit de la compilación implementada. El Operator copia los valores de las anotaciones en `OTEL_RESOURCE_ATTRIBUTES` sin codificarlos, por lo que debe aplicar codificación porcentual a cualquier `%`, `,` o `=` en la URL de su repositorio como `%25`, `%2C` o `%3D`.

**Nota**: El Operator ignora estas anotaciones para los atributos que ya están establecidos en la variable de entorno `OTEL_RESOURCE_ATTRIBUTES` del contenedor.
{{% /collapse-content %}}

### Migrar a un archivo de configuración {#migrate-to-a-configuration-file}

Si su SDK admite configuración declarativa, puede migrar de variables de entorno a un archivo de configuración:

1. Verifique que su SDK admita configuración declarativa en la [matriz de cumplimiento de OpenTelemetry][7]. El soporte es experimental en algunos SDK.
1. Siga las [instrucciones de migración][8] de OpenTelemetry. El archivo de configuración de migración asigna las variables de entorno que ya utiliza al formato del archivo de configuración.
1. Agregue la información de Git a su [archivo de configuración](#add-the-git-information-to-your-configuration-file-recommended).

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/source_code/service-mapping/#embed-git-information-in-your-build-artifacts
[2]: /es/opentelemetry/setup/
[3]: https://opentelemetry.io/docs/platforms/kubernetes/operator/automatic/
[4]: https://opentelemetry.io/docs/platforms/kubernetes/operator/automatic/#configure-resource-attributes-with-annotations
[5]: /es/opentelemetry/instrument/
[6]: https://opentelemetry.io/docs/languages/sdk-configuration/declarative-configuration/
[7]: https://github.com/open-telemetry/opentelemetry-specification/blob/main/spec-compliance-matrix.md#declarative-configuration
[8]: https://opentelemetry.io/docs/languages/sdk-configuration/declarative-configuration/#migration-configuration
[9]: https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/processor/k8sattributesprocessor