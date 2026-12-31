---
aliases:
- /es/real_user_monitoring/managed_archive/
description: Almacene todas las sesiones RUM ingeridas y recupere sesiones específicas
  para una investigación completa cuando sea necesario.
further_reading:
- link: /real_user_monitoring/investigate_problems/explore_retained_data/
  tag: Documentación
  text: Explore los datos retenidos
- link: /real_user_monitoring/retain_and_recover_valuable_sessions/
  tag: Documentación
  text: Retenga y recupere sesiones valiosas
- link: /real_user_monitoring/retain_and_recover_valuable_sessions/configure_retention_filters/
  tag: Documentación
  text: Configure filtros de retención
- link: https://www.datadoghq.com/blog/rum-managed-archive/
  tag: Blog
  text: Almacene y recupere sesiones de usuario con RUM Managed Archive
site_support_id: rum_managed_archive
title: Recupere sesiones de Managed Archive
---
## Descripción general {#overview}

[RUM without Limits][1] de Datadog proporciona una visión general precisa y a largo plazo de la salud y el rendimiento de la aplicación, incluso si los filtros de retención solo conservan una fracción de los datos de las sesiones. Pero cualquier sesión puede ser útil para resolver un ticket de soporte inesperado, realizar una auditoría de cumplimiento o llevar a cabo una investigación retroactiva.

RUM Managed Archive actúa como una **red de seguridad**, permitiendo a los equipos:

- **Almacene todo**: Almacene todas las sesiones automáticamente durante 1, 3 o 6 meses
- **Recupere bajo demanda**: Restaure sesiones específicas para una investigación completa
- **Investigue a fondo**: Explore las sesiones recuperadas como lo haría con las sesiones retenidas habitualmente

Los casos de uso comunes incluyen:

- Recuperar una sesión no capturada por los filtros de retención para resolver un ticket de soporte al cliente
- Auditar sesiones de un período específico para cumplir con requisitos normativos o internos
- Investigar sesiones de forma retroactiva después de un incidente o regresión de producción
- Extender la retención de sesiones para una investigación más prolongada sin la presión de que se pierdan los datos

## Cómo funciona {#how-it-works}

Después de habilitar Managed Archive, todas las sesiones ingeridas (excluyendo las sesiones de Synthetic Monitoring) se almacenan automáticamente durante el período de almacenamiento configurado. Estas sesiones son accesibles en una {{< ui >}}Managed Archive{{< /ui >}} interfaz de usuario dedicada, separada del [RUM Explorer][2].

<div class="alert alert-info">Las Session Replays de estas sesiones siguen sus propios <a href="/data_security/data_retention_periods/">períodos de retención de datos</a> (30 días por defecto y hasta 15 meses con <a href="/session_replay/#extend-data-retention">retención extendida</a>).</div>

{{< img src="real_user_monitoring/managed_archive/managed_archive_ui.png" alt="La interfaz de usuario de Managed Archive que muestra una tabla de sesiones almacenadas con atributos de indexación ligera" style="width:100%;" >}}

Todas las sesiones almacenadas, incluidas las sesiones retenidas por filtros de retención o ya recuperadas, se muestran en la interfaz de usuario {{< ui >}}Managed Archive{{< /ui >}}. Hay un conjunto de etiquetas y atributos de sesión disponibles para ayudarle a navegar e identificar las sesiones que desea recuperar:

| Atributo | Descripción |
|---|---|
| `@account.id` | ID de cuenta |
| `@application.id` | ID de aplicación RUM |
| `@session.id` | ID de sesión único |
| `@timestamp` | Marca de tiempo de la sesión |
| `@usr.anonymous_id` | ID de usuario anónimo |
| `@usr.id` | ID de usuario |
| `country` | País de la sesión |
| `service` | Nombre del servicio |
| `version` | Versión de la aplicación |

Después de recuperar una sesión, la fila correspondiente en la interfaz de usuario {{< ui >}}Managed Archive{{< /ui >}} se marca visualmente y la sesión pasa a estar disponible en RUM Explorer.

## Permisos {#permissions}

El acceso a Managed Archive and Recovery se controla mediante el control de acceso basado en roles (RBAC):

| Permiso | Capacidad | Rol predeterminado |
|---|---|---|
| RUM Managed Archive Read | Permite ver la configuración de Managed Archive y las sesiones almacenadas, pero no editar la configuración ni recuperar sesiones | Standard |
| RUM Managed Archive Config Write | Activar o desactivar el almacenamiento de sesiones para una aplicación | Admin |
| RUM Recovery Index | Recuperar sesiones | Admin |

## Configuración {#setup}

<div class="alert alert-info">Para usar esta función, su organización debe usar <a href="/real_user_monitoring/retain_and_recover_valuable_sessions/">RUM without Limits</a>.</div>

Para habilitar el almacenamiento de sesiones para una aplicación:

1. En Datadog, navegue a {{< ui >}}Digital Experience{{< /ui >}} > {{< ui >}}Real User Monitoring{{< /ui >}} > {{< ui >}}Manage Applications{{< /ui >}}.
2. Seleccione su aplicación.
3. Vaya a {{< ui >}}Routing{{< /ui >}} > {{< ui >}}Managed Archive{{< /ui >}}.
4. Active {{< ui >}}Enable Managed Archive{{< /ui >}} y seleccione el período de almacenamiento.

{{< img src="real_user_monitoring/managed_archive/managed_archive_setup.png" alt="El panel de configuración de Managed Archive que muestra el interruptor Store sessions" style="width:70%;" >}}

La configuración se realiza a nivel de aplicación, lo que significa que puede aplicar diferentes estrategias de almacenamiento por aplicación.

## Recuperar sesiones {#recover-sessions}

En la interfaz de usuario de {{< ui >}}Managed Archive{{< /ui >}}, haga clic en {{< ui >}}Recover{{< /ui >}} en la fila de la sesión que desea recuperar.

Las sesiones recuperadas están disponibles durante 30 días con todos sus eventos y atributos. Las sesiones recuperadas tienen las mismas capacidades de investigación que las sesiones retenidas por un filtro de retención.

Después de recuperar una sesión, búsquela en RUM Explorer mediante una consulta por:

- `@session.retention_reason:recovery`
- `@session.matching_retention_filter.name:recovery`
- `@session.matching_retention_filter.id:recovery`

Las sesiones recuperadas que fueron retenidas inicialmente por un filtro de retención tienen `@session.was_retained:true`.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/real_user_monitoring/retain_and_recover_valuable_sessions/
[2]: /es/real_user_monitoring/investigate_problems/explore_retained_data/