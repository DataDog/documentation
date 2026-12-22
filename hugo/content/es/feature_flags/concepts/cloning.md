---
description: Cree un marcador a partir de las variantes, reglas de segmentación y
  configuraciones de un flag existente.
further_reading:
- link: /feature_flags/concepts/targeting_rules/
  tag: Documentación
  text: Reglas y filtros de segmentación
- link: /feature_flags/concepts/permissions/
  tag: Documentación
  text: Permisos y Access Control
- link: /feature_flags/concepts/flag_history/
  tag: Documentación
  text: Historial de Feature Flag
title: Clonación de Feature Flags
---
Clone un marcador para reutilizar su configuración para otra funcionalidad. Por ejemplo, utilice un flag existente como plantilla para variantes y reglas de segmentación en sus entornos.

## Permisos {#permissions}

Para clonar un flag en Datadog, necesita los siguientes [permisos a nivel de organización][1]:

- **Lectura de configuración de Feature Flag**
- **Escritura de configuración de Feature Flag**
- **Lectura de configuración de entorno de Feature Flag**

También debe tener acceso para ver el flag fuente.

El clon copia los [controles de acceso granulares][4] del flag fuente, incluido el acceso otorgado a usuarios, cuentas de servicio, roles y equipos. Datadog agrega a la persona que crea el clon como **Editor** en el clon. Si el flag fuente no tiene restricciones de acceso granulares, el clon tampoco las tiene.

## Clonar un flag {#clone-a-flag}

1. Abra la [lista de Feature Flags][2].
2. Abra el menú de acciones del flag y seleccione **Clone**.

   {{< img src="feature_flags/concepts/clone-flag-from-overview.png" alt="Descripción general de Feature Flags con el menú de acciones de un flag abierto y la opción Clone resaltada." style="width:100%;" >}}

   Alternativamente, abra la página de detalles del flag, haga clic en los puntos suspensivos (**...**) junto a **Implementation** y seleccione **Clone**.

   {{< img src="feature_flags/concepts/clone-flag-from-details.png" alt="Página de detalles del marcador con el menú de acciones abierto junto a Implementation y la opción Clone resaltada." style="width:100%;" >}}

3. Ingrese un nombre para el clon. Datadog genera una clave de flag a partir del nombre. Para personalizar la clave, haga clic en el icono de lápiz junto a ella y confirme su cambio. La clave no debe pertenecer a un flag activo y no se puede cambiar después de la creación. Para reutilizar la clave de un flag archivado, confirme cuando se le solicite.
4. Revise las variantes, las reglas de segmentación y la variante predeterminada para cada entorno. Solo el nombre y la clave son editables en este cuadro de diálogo.
5. Haga clic en **Clone flag**.

Datadog abre la página de detalles del flag clonado. El clon comienza deshabilitado en todos los entornos. Revise su configuración antes de habilitarla. Su [historial de versiones][3] identifica el flag fuente por su clave.

## Configuración copiada {#copied-configuration}

El clon copia la siguiente configuración del flag fuente:

| Configuración | Ajustes copiados |
|---------------|-----------------|
| Variantes | Tipo de variante, nombres, claves, valores y esquema JSON, si está definido. |
| Ajustes del flag | Descripción, etiquetas, canal de distribución del SDK, tiempo de vida temporal o permanente y configuración de aprobación. |
| Ajustes del entorno | Reglas de segmentación en orden de evaluación, variantes predeterminadas y anulaciones de variantes para cada entorno. |
| Implementaciones | Configuraciones de implementación progresiva y canary, incluidos los pasos de implementación y las métricas de protección. |
| Notifications | Canales de notificación. |
| Permisos | Controles de acceso granulares para usuarios, cuentas de servicio, roles y equipos. La persona que crea el clon también recibe acceso de **Editor**. |

Las anulaciones de variantes copiadas tienen prioridad sobre las reglas de segmentación y las variantes predeterminadas, tal como ocurre en el flag fuente.

## Implementaciones, programaciones y experimentos {#rollouts-schedules-and-experiments}

- **Las implementaciones progresivas y las versiones canary** se copian sin su progreso ni sus horas de inicio programadas. Inícielas desde la página de detalles del flag clonado.
- **Las reglas de segmentación programadas** pierden sus horas de inicio programadas y surten efecto cuando usted habilita el clon en su entorno.
- **Los experimentos A/B y sus reglas de exclusión** no se copian.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/feature_flags/concepts/permissions/#organization-level-permissions
[2]: https://app.datadoghq.com/feature-flags
[3]: /es/feature_flags/concepts/flag_history/
[4]: /es/feature_flags/concepts/permissions/#granular-access-on-individual-flags