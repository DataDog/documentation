---
description: Administre claves de API, claves de aplicación y tokens de corta duración
  para el acceso programático a Datadog a escala.
further_reading:
- link: /account_management/api-app-keys/
  tag: Documentación
  text: Claves de API y de aplicación
- link: /account_management/api-app-keys/#scopes
  tag: Documentación
  text: Contextos de claves de aplicación
- link: /account_management/org_settings/service_accounts/
  tag: Documentación
  text: Cuentas de servicio
- link: /account_management/audit_trail/
  tag: Documentación
  text: Audit Trail
- link: /account_management/personal-access-tokens/
  tag: Documentación
  text: Tokens de acceso personal (PAT)
- link: /account_management/service-access-tokens/
  tag: Documentación
  text: Tokens de acceso de servicio (SAT)
- link: /account_management/workload_identity_federation/
  tag: Documentación
  text: Federación de identidad de carga de trabajo
title: Gestión de credenciales
---
## Descripción general {#overview}

Puede interactuar con Datadog de forma programática a través de canalizaciones de CI/CD, Terraform, integraciones personalizadas y scripts de automatización. Administrar las claves y los tokens que permiten este acceso es una parte fundamental de su postura de seguridad. Una clave filtrada o con permisos excesivos puede exponer datos en toda su organización.

Esta sección cubre los cinco tipos de credenciales programáticas en Datadog, las mejores prácticas para administrarlas a escala y las estrategias para la gestión del ciclo de vida.

## Tipos de credenciales programáticas {#types-of-programmatic-credentials}

| Credencial | Propósito | Contexto | Tiempo de vida |
| :---- | :---- | :---- | :---- |
| **Clave de API** | Envío de datos a Datadog (métricas, registros, trazas, eventos). Utilizada por Agents, integraciones y canalizaciones de envío de datos. | A nivel de toda la organización. Cualquier dato enviado con una clave de API se asocia con la organización. | De larga duración. Sin expiración integrada. |
| **Token de acceso personal (PAT)** | Token de corta duración para el acceso a la API de usuarios individuales. Vinculado a la identidad y los permisos del usuario. | Limitado a los permisos del usuario que lo creó. | De corta duración. Expiración configurable. |
| **Token de acceso de servicio (SAT)** | Token para el acceso a la API entre servicios que puede ser de corta duración. Vinculado a la identidad y los permisos de una cuenta de servicio. | Limitado a los permisos de la cuenta de servicio. | Puede ser de corta duración. Expiración configurable. |
| **Clave de aplicación** | Acceso a la API de Datadog para leer datos, administrar recursos y realizar acciones administrativas. | Limitado a los permisos del usuario o la cuenta de servicio que lo creó. Se puede restringir aún más con [contextos][1]. | De larga duración. Sin expiración integrada. |
| **Token de cliente de RUM** | Se utiliza para hacer coincidir los datos del navegador del usuario final con una aplicación de RUM específica. | Limitado a una aplicación de RUM específica. | De larga duración. Sin expiración integrada. |

### Cuándo usar cuál {#when-to-use-which}

- **Las claves de API** son solo para la ingesta de datos. Cada Agent y cada canalización de envío de datos necesita una clave. No otorgan acceso para leer datos ni administrar recursos.
- **Los PAT y los SAT** son el método de autenticación preferido. Use los PAT para flujos de trabajo interactivos de desarrolladores y los SAT para canalizaciones automatizadas. Su corta duración reduce el riesgo si se filtran.
- **Las claves de aplicación** son secretos heredados que se usan para el acceso a la API, como leer paneles, administrar monitores o configurar integraciones. Heredan los permisos del usuario o de la cuenta de servicio que las creó, y pueden restringirse aún más para limitar lo que pueden hacer.
- **Los tokens de cliente de RUM** son específicos para la implementación del lado del cliente de los datos de RUM.

## Mejores prácticas para administrar credenciales a escala {#best-practices-for-managing-credentials-at-scale}

{{% collapse-content title="Asigne una clave por equipo, servicio o entorno" %}}
Evite compartir una única clave de API o clave de aplicación entre varios equipos o servicios. Cuando se comparte una clave, se pierde la capacidad de auditar quién la usa, y revocarla afecta a todos.

- Cree una clave de API dedicada para cada equipo o servicio principal que envíe datos.
- Cree cuentas de servicio dedicadas con SAT para cada canalización de automatización (por ejemplo, Terraform, CI/CD, scripts personalizados).
- Asigne nombres descriptivos a las claves para indicar su propietario y propósito (por ejemplo, `payments-team-terraform` o `ci-pipeline-staging`).
{{% /collapse-content %}}

{{% collapse-content title="Limite los secretos al mínimo requerido" %}}
Las claves pueden [delimitarse por contexto][1] para restringir los puntos de conexión de la API a los que pueden acceder. Una clave que solo necesita administrar monitores no debería tener permisos para administrar usuarios o leer registros.

- Al crear una clave, establezca explícitamente sus contextos para limitar su acceso.
- Los secretos no pueden exceder los permisos del usuario o de la cuenta de servicio que los creó, pero pueden (y deben) restringirse aún más.
{{% /collapse-content %}}

{{% collapse-content title="Utilice tokens de corta duración" %}}
Siempre que sea posible, utilice PAT o SAT en lugar de claves de aplicación de larga duración. Los tokens de corta duración caducan automáticamente, lo que limita la exposición si se filtran y genera registros de auditoría más claros, vinculados a usuarios o cuentas de servicio específicos.

Para canalizaciones automatizadas, los SAT con una cuenta de servicio son el patrón recomendado. La cuenta de servicio define el límite de permisos y el SAT proporciona acceso limitado en el tiempo dentro de ese límite. Los SAT se pueden configurar para que sean de larga duración cuando sea necesario, pero se recomiendan encarecidamente los plazos de expiración cortos.
{{% /collapse-content %}}

{{% collapse-content title="Utilice cuentas de servicio" %}}
[Las cuentas de servicio][2] son cuentas no humanas diseñadas para la automatización. Tienen sus propios roles y permisos, independientes de cualquier usuario individual. Utilice cuentas de servicio cuando:

- Una canalización de automatización (Terraform, CI/CD) necesite acceso a la API que no deba estar vinculado a la cuenta de un usuario humano
- Necesite una identidad estable para un servicio que perdure más allá de la permanencia de un empleado
- Desee limitar los permisos específicamente para una canalización sin afectar el acceso de un usuario humano
{{% /collapse-content %}}

{{% collapse-content title="Utilice un proxy autenticado para tokens de RUM" %}}
El uso de un [proxy autenticado][3] para tokens de cliente de RUM los oculta de los usuarios finales, mientras sigue enrutando los datos a la aplicación de RUM correcta.
{{% /collapse-content %}}

## Estrategias para la gestión del ciclo de vida de las claves {#strategies-for-key-lifecycle-management}

### Audite las claves no utilizadas {#audit-unused-keys}

Con el tiempo, las claves se acumulan. Con el tiempo, cambian los integrantes de los equipos, se retiran las canalizaciones y se olvidan las claves creadas para tareas puntuales. Audite sus claves regularmente para identificar:

- **Claves sin uso reciente.** Si una clave no se ha utilizado en 90 días, investigue si todavía es necesaria.
- **Claves con propietarios desconocidos.** Si nadie puede identificar el propósito de una clave, es candidata para su revocación.

La [Governance Console][4], el [Safety Center][5] y el [Audit Trail][6] pueden ayudar a identificar los patrones de uso de las claves.

### Establezca una cadencia de rotación {#establish-a-rotation-cadence}

Incluso las claves de larga duración deben rotarse periódicamente. Una cadencia práctica:

- **Claves de API:** Rótelas trimestralmente o de inmediato si sospecha que se han vulnerado.
- **Claves de aplicación:** Rótelas trimestralmente para las canalizaciones de producción. Rótelas de inmediato si sospecha que se han vulnerado o si el usuario que las creó deja la organización.
- **PAT y SAT:** No se requiere rotación. Los PAT caducan automáticamente. Si configura los SAT para que tengan una larga duración, se recomienda una rotación trimestral.

### Administre las claves como código {#manage-keys-as-code}

Las organizaciones que administran la configuración de Datadog a través de [Terraform][7] u otras herramientas de infraestructura como código también pueden administrar las claves de API y las claves de aplicación como código. Esto proporciona:

- Registros con control de versiones de qué claves existen y quién las creó
- Creación automatizada de claves como parte del aprovisionamiento de infraestructura
- Auditoría y gestión del ciclo de vida más sencillas a través de sus procesos de revisión de IaC existentes

Al administrar claves a través de Terraform, almacene los valores reales de las claves en un administrador de secretos (como HashiCorp Vault, AWS Secrets Manager o Azure Key Vault) en lugar de hacerlo en su estado de Terraform o en el código fuente.

Datadog también admite la autenticación sin claves a través de [Workload Identity Federation][8].

## Recomendaciones {#recommendations}

- **Cree una clave por equipo o servicio.** Las claves compartidas representan un riesgo para la auditoría y la revocación.
- **Limite las claves de aplicación** a los permisos mínimos requeridos.
- **Utilice PAT y SAT** en lugar de claves de aplicación de larga duración para el acceso a la API.
- **Utilice cuentas de servicio** para canalizaciones de automatización. No vincule el acceso a las canalizaciones con cuentas humanas individuales.
- **Audite las claves trimestralmente.** Elimine las claves que no se utilicen, reemplace las claves de antiguos empleados y rote las claves de producción de forma periódica.
- **Almacene los valores de las claves en un administrador de secretos**, no en el código fuente, en archivos de entorno ni en el estado de Terraform.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/account_management/api-app-keys/#scopes
[2]: /es/account_management/org_settings/service_accounts/
[3]: /es/data_security/real_user_monitoring/#authenticated-proxy
[4]: /es/account_management/governance_console/
[5]: /es/account_management/safety_center/
[6]: /es/account_management/audit_trail/
[7]: https://registry.terraform.io/providers/DataDog/datadog/latest/docs
[8]: /es/account_management/workload_identity_federation/