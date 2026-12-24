---
aliases:
- /es/cloudprem/configure/lambda/
description: Aprenda a configurar la delegación de búsquedas a Lambda para BYOC para
  Logs en AWS
further_reading:
- link: /byoc-logs/configure/
  tag: Documentación
  text: Configure BYOC para Logs
- link: /byoc-logs/operate/sizing/
  tag: Documentación
  text: Dimensione su clúster
title: Descarga de búsqueda de Lambda
---
<div class="alert alert-warning">La delegación de búsquedas a Lambda es una función experimental.</div>

<div class="alert alert-info">La delegación de búsquedas a Lambda solo está disponible en AWS.</div>

## Descripción general {#overview}

BYOC (Bring Your Own Cloud) para Logs puede delegar las operaciones de búsqueda de los nodos hoja a AWS Lambda para el escalado horizontal. Cuando la cola de búsqueda local se satura, las divisiones de desbordamiento se envían automáticamente a las funciones de Lambda para su procesamiento.
Esto permite que BYOC maneje picos de tráfico sin aprovisionar nodos de búsqueda adicionales.

## Validación de inicio {#startup-validation}

Cuando se define una configuración de Lambda, BYOC realiza una invocación de prueba al inicio para verificar que:
- La función Lambda existe
- La versión de la función coincide con el binario de BYOC en ejecución
- El invocador tiene permiso para llamar a la función

## Requisito previo: permisos de IAM {#prerequisite-iam-permissions}

La delegación de búsquedas a Lambda requiere permisos específicos para dos roles de IAM separados:
- **El rol del nodo BYOC**: el rol asignado a los nodos de Kubernetes (o identidad de pod) que ejecutan BYOC. El rol se define en la sección `serviceAccount` de su `values.yaml`. Este rol necesita permisos para invocar e implementar la función Lambda.
- **El rol de ejecución de Lambda**: el rol asumido por la propia función Lambda en tiempo de ejecución. Este rol necesita acceso de lectura a sus datos de índice en S3. Su ARN debe establecerse en la clave `config.searcher.lambda.auto_deploy.execution_role_arn`. Para obtener más detalles, consulte la sección [Configuración](#configuration).

### Permisos del nodo BYOC {#byoc-logs-node-permissions}

El rol de IAM que ejecuta BYOC necesita los siguientes permisos para invocar e implementar la función Lambda:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "lambda:CreateFunction",
        "lambda:GetFunction",
        "lambda:UpdateFunctionCode",
        "lambda:PublishVersion",
        "lambda:ListVersionsByFunction",
        "lambda:DeleteFunction",
        "lambda:InvokeFunction",
        "lambda:TagResource"
      ],
      "Resource": "arn:aws:lambda:<REGION>:<ACCOUNT_ID>:function:cloudprem-*"
    },
    {
      "Effect": "Allow",
      "Action": "iam:PassRole",
      "Resource": "<LAMBDA_EXECUTION_ROLE_ARN>",
      "Condition": {
        "StringEquals": {
          "iam:PassedToService": "lambda.amazonaws.com"
        }
      }
    }
  ]
}
```

Reemplace `<REGION>`, `<ACCOUNT_ID>` y `<LAMBDA_EXECUTION_ROLE_ARN>` con valores que coincidan con su entorno.

### Rol de ejecución de Lambda {#lambda-execution-role}

La función Lambda requiere su propio rol de ejecución con acceso de lectura a su bucket de S3:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::<YOUR_INDEX_BUCKET>/*"
    }
  ]
}
```

El rol de ejecución también debe tener una política de confianza que permita a Lambda asumirlo:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Principal": {
        "Service": "lambda.amazonaws.com"
      },
      "Action": "sts:AssumeRole"
    }
  ]
}
```

Opcionalmente, para capturar registros de Lambda en CloudWatch, agregue los siguientes permisos al rol de ejecución:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "logs:CreateLogGroup",
        "logs:CreateLogStream",
        "logs:PutLogEvents"
      ],
      "Resource": "arn:aws:logs:<REGION>:<ACCOUNT_ID>:*"
    }
  ]
}
```

## Configuración {#configuration}

<div class="alert alert-warning">La configuración de Lambda <strong>debe ser válida</strong> para que el buscador BYOC se inicie.</div>

Después de configurar los [permisos de IAM](#prerequisite-iam-permissions), agregue una sección `lambda` bajo `config.searcher` en su archivo de valores del chart de Helm para habilitar la delegación de búsquedas a Lambda:

{{< code-block lang="yaml" filename="datadog-values.yaml">}}
config:
  searcher:
    lambda:
      function_name: cloudprem-search
      offload_threshold: 100
      auto_deploy:
        execution_role_arn: arn:aws:iam::123456789012:role/cloudprem-lambda-role
        invocation_timeout_secs: 15
{{< /code-block >}}

Reemplace `arn:aws:iam::123456789012:role/cloudprem-lambda-role` con el rol de ejecución de Lambda que ha creado.

Luego puede actualizar la versión del chart de Helm:

```shell
helm upgrade <RELEASE_NAME> datadog/cloudprem \
  -n <NAMESPACE_NAME> \
  -f datadog-values.yaml
```

### Opciones de configuración de Lambda {#lambda-configuration-options}

| Parámetro | Descripción | Predeterminado |
| --- | --- | --- |
| `max_splits_per_invocation` | Número máximo de divisiones para enviar en una sola invocación de Lambda. Debe ser al menos 1. | `10` |
| `offload_threshold` | Número de búsquedas locales pendientes antes de delegarlas a Lambda. Establezca en `0` para delegar todas las búsquedas a Lambda. | `100` |
| `auto_deploy` | Configuración de implementación automática. Consulte a continuación. | (ninguno) |

### Opciones de configuración de implementación automática {#auto-deploy-configuration-options}

| Parámetro | Descripción | Predeterminado |
| --- | --- | --- |
| `execution_role_arn` | **Obligatorio.** ARN del rol de IAM para el rol de ejecución de la función Lambda. | |
| `memory_size` | Memoria asignada a la función Lambda. Más memoria proporciona más CPU. | `5 GiB` |
| `invocation_timeout_secs` | Tiempo de espera para las invocaciones de Lambda en segundos. | `15` |

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}