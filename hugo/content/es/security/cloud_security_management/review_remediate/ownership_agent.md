---
aliases:
- /es/security/cloud_security_management/guide/frontier_group/ownership_agent
further_reading:
- link: /security/cloud_security_management/review_remediate/ownership_preferences
  tag: Documentación
  text: Configurar preferencias de propiedad
- link: /security/cloud_security_management/guide/frontier_group
  tag: Documentación
  text: Cloud Security Frontier Group
- link: /security/cloud_security_management/misconfigurations
  tag: Documentación
  text: Configuraciones erróneas de Cloud Security
title: Ownership Agent
---
## Descripción general {#overview}

El Ownership Agent analiza los recursos en la nube que tienen hallazgos de seguridad e infiere quién es responsable de cada uno. Para cada recurso, produce un propietario sugerido (un equipo, servicio o individuo) junto con una puntuación de confianza, una breve explicación y una lista de las señales de evidencia que utilizó.

Las sugerencias de propiedad aparecen en el panel lateral de Cloud Security cuando usted ve una configuración incorrecta o un hallazgo. Usted puede editar cada sugerencia con el equipo/servicio/individuo correcto, lo cual mejora adicionalmente los resultados de inferencia futuros.

## Fuentes de datos {#data-sources}

El Ownership Agent lee múltiples fuentes de datos y las combina en un conjunto de evidencias ordenadas por prioridad. Evalúa las fuentes de datos en orden de prioridad: las señales más fuertes y explícitas anulan a las más débiles o inferidas.

| Prioridad | Señal                         | Descripción                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| -------- | ------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1        | **Etiquetas de propietario**                 | Etiquetas de recursos en la nube con claves como `owner`, `dd-team` o `team`. Una etiqueta de propiedad explícita es la señal más fuerte.                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| 2        | **Preferencias de propiedad**      | Asignaciones de etiquetas, exclusiones e instrucciones personalizadas que usted define en la [página de configuración del Ownership Agent](https://app.datadoghq.com/security/configuration/csm/ownership-agent). Estos actúan como anulaciones a nivel de organización. Datadog evalúa las preferencias de propiedad junto con las etiquetas directas. Obtenga más información en [Configurar preferencias de propiedad](/security/cloud_security_management/review_remediate/ownership_preferences/). |
| 3        | **Software Catalog**           | Datos de propiedad del equipo del Datadog Software Catalog, comparados con las etiquetas de servicio, aplicación o componente del recurso.                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| 4        | **Registros de auditoría en la nube**           | La identidad del usuario o principal que creó el recurso, extraída de los registros de auditoría del proveedor de la nube (por ejemplo, AWS CloudTrail). Las cuentas de automatización y las entidades principales de CI se filtran.                                                                                                                                                                                                                                                                                                                                                                                   |
| 5        | **Catálogo de contenedores y servidores** | Metadatos del registro para imágenes de contenedor y metadatos de servidor para máquinas virtuales de servidor, incluidas etiquetas de imagen y anotaciones de servidor.                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| 6        | **Patrones de nomenclatura**            | Heurísticas que infieren la propiedad a partir de nombres de recursos, identificadores de servicio o valores de etiqueta que coinciden con convenciones de nomenclatura de equipo conocidas.                                                                                                                                                                                                                                                                                                                                                                                                                                                  |

## Tipos de recursos admitidos {#supported-resource-types}

El Ownership Agent procesa los siguientes tipos de recursos:

- **AWS**: `aws_cloudformation_stack`, `aws_cloudfront_distribution`, `aws_cognito_user_pool`, `aws_dynamodb`, `aws_ec2_instance`, `aws_ec2_settings`, `aws_ecr_repository`, `aws_ecs_cluster`, `aws_ecs_service`, `aws_elbv2_load_balancer`, `aws_iam_account`, `aws_iam_policy`, `aws_iam_role`, `aws_iam_role_inline_policy`, `aws_iam_user`, `aws_lambda_function`, `aws_rds_cluster`, `aws_rds_instance`, `aws_s3_bucket`, `aws_secretsmanager_secret`, `aws_security_group`, `aws_subnet`, `aws_vpc`
- **Azure**: `azure_virtual_machine_instance`
- **GCP**: `gcp_compute_instance`
- **AWS, Azure, GCP**: `host`, `host_image`
- **Registros de contenedores** (Docker, ECR y otros): `image`

## Revisar y corregir la propiedad {#review-and-correct-ownership}

### Ver una sugerencia {#view-a-suggestion}

Cuando abre un hallazgo en el [Misconfigurations Explorer](https://app.datadoghq.com/security/compliance) o en Vulnerabilities Explorer, el panel lateral muestra el propietario sugerido en **Ownership**. Cada sugerencia incluye:

- El identificador y el tipo de propietario sugerido (equipo, usuario o servicio)
- Una puntuación de confianza (alta, media o baja)
- Una explicación de una a dos oraciones sobre por qué el agente eligió a ese propietario
- Las señales de evidencia que contribuyeron al resultado

### Editar sugerencia {#edit-suggestion}

Al hacer clic en el icono de lápiz "edit owner" junto a un propietario sugerido, puede actualizar el hallazgo con el propietario correcto.

### Comentarios {#feedback}

Puede proporcionar comentarios más detallados si pasa el cursor sobre la puntuación de confianza y hace clic en "thumbs down"; por ejemplo, puede indicar si la explicación es incorrecta o está incompleta.

| Acción          | Lo que hace                                                                           |
| --------------- | -------------------------------------------------------------------------------------- |
| **Thumbs up**   | Marca la sugerencia como precisa. La señal positiva se registra para ajustes futuros.   |
| **Thumbs down** | Marca la sugerencia como inexacta. La señal negativa se registra para ajustes futuros. |
| **Add details** | La corrección se registra para ajustes futuros.                                          |

### Impacto en la evaluación {#impact-on-evaluation}

Las correcciones y los comentarios son vitales para ajustar el agente. También afectan cómo se comporta el Ownership Agent para ese recurso en el futuro.

## Asignación automática de equipo {#automatic-team-assignment}

De forma predeterminada, las inferencias de propiedad de alta confianza se aplican a la etiqueta `team` en los hallazgos de Cloud Security. Los propietarios inferidos quedan disponibles en otras funciones de Datadog, incluidos el [servidor de Datadog MCP](/mcp_server/) y el enrutamiento automático de notificaciones.

Para ajustar el umbral de confianza o desactivar la asignación automática de equipos, utilice la [página de configuración de propiedad](https://app.datadoghq.com/security/configuration/csm/ownership-agent).

## Consultar la propiedad en el explorador {#query-ownership-in-the-explorer}

Puede filtrar los hallazgos por propietario inferido en el [Misconfigurations Explorer](https://app.datadoghq.com/security/compliance) o en Vulnerabilities Explorer mediante las siguientes facetas:

| Faceta                     | Descripción                                     | Ejemplo                                               |
| ------------------------- | ----------------------------------------------- | ----------------------------------------------------- |
| `Ownership > Owner`       | El identificador del propietario sugerido o persistido         | `@_dd.ownership.inference.owner_handle:team-platform` |
| `Ownership > Owner type`  | El tipo de propietario: `team`, `service` o `user` | `@_dd.ownership.inference.owner_type:team`            |
| `Ownership > Confidence`  | La puntuación de confianza numérica (0 a 1):<br>&bull; alta: &ge;0.85<br>&bull; media: &ge;0.60 y &lt;0.85<br>&bull; baja: &lt;0.60 | `@_dd.ownership.inference.confidence:>=0.85`          |
| `Ownership > Explanation` | La explicación de la inferencia               | `@_dd.ownership.inference.explanation:*tag*`          |

**Ejemplos de consultas**

Para encontrar todos los hallazgos que pertenecen a un equipo específico:

```
@_dd.ownership.inference.owner_handle:team-platform
```

Para encontrar sugerencias de alta confianza:

```
@_dd.ownership.inference.confidence:>=0.85
```

Para encontrar hallazgos atribuidos a usuarios específicos:

```
@_dd.ownership.inference.owner_type:user
```

Las facetas de propiedad se pueden combinar con cualquier otro filtro del explorador, como el tipo de recurso, la cuenta en la nube o la gravedad de la regla.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}