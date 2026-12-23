---
further_reading:
- link: /getting_started/synthetics/
  tag: Documentación
  text: Introducción a Synthetic Monitoring
- link: /account_management/audit_trail/
  tag: documentación
  text: Descripción general de Audit Trail
title: Historial de versiones de Synthetic Monitoring
---
## Descripción general {#overview}

El Historial de versiones rastrea automáticamente los cambios realizados en sus pruebas de Synthetic Monitoring y guarda las versiones anteriores para que pueda ver exactamente qué cambió y quién realizó la actualización. Usted puede ejecutar una versión anterior de una prueba, restaurar su prueba a cualquier versión guardada o clonar una versión para crear una nueva prueba de Synthetic Monitoring.

El Historial de versiones le permite:

- **Solucionar problemas de pruebas fallidas**: Determine si un cambio reciente introdujo la falla.
- **Colaborar con compañeros de equipo**: Vea quién realizó cambios y qué se actualizó.
- **Revertir pruebas**: Restaure una versión anterior después de una reversión de implementación o una actualización incorrecta.
- **Clonar pruebas**: Cree una prueba basada en una versión anterior, sin cambiar la prueba actual.
- **Admitir pruebas en múltiples entornos**: Implemente diferentes versiones de las pruebas para que coincidan con el código que se ejecuta en cada entorno, lo que garantiza que las pruebas sigan siendo compatibles con las implementaciones específicas de cada entorno.

## Requisitos previos {#prerequisites}

Todas las pruebas de Synthetic Monitoring conservan 30 días de historial de versiones de forma predeterminada. Para poder ver versiones anteriores, se debe haber realizado una edición en los últimos 30 días.

Con [Audit Trail][1] habilitado, el historial de versiones se extiende de 30 a 90 días. Después de habilitar Audit Trail, usted puede ver cualquier edición realizada hace entre 30 y 90 días en todas las pruebas Synthetic existentes.

## Ver versiones {#view-versions}

Desde una prueba individual de Synthetic Monitoring, haga clic en el menú de configuración en la parte superior derecha de la página y seleccione {{< ui >}}Version History{{< /ui >}}. Si no hay ediciones dentro del período de retención, el Historial de versiones se deshabilita.

{{< img src="/synthetics/guide/version_history/synthetics_version_history_2.png" alt="Menú de historial de versiones de Synthetic Monitoring" style="width:60%;" >}}

El panel lateral del Historial de versiones muestra los cambios en orden cronológico. Cada entrada muestra los campos que se modificaron, los valores antes y después, el usuario que realizó el cambio y la marca de tiempo. Utilice el menú contextual para restaurar, clonar o ejecutar cualquier versión.

## Restaurar una versión {#restore-a-version}

Desde el panel lateral del Historial de versiones, después de elegir la versión que desea restaurar, haga clic en el menú kebab a la derecha de un perfil de usuario y seleccione {{< ui >}}Restore this test version{{< /ui >}}.

Al restaurar una versión, se actualiza la prueba y se crea una nueva entrada en el historial de versiones que documenta la restauración y muestra los pasos que se agregaron a la prueba o se eliminaron de ella. Su historial de cambios existente permanece intacto, lo que le permite restaurar cualquier versión dentro del período de retención.

{{< img src="/synthetics/guide/version_history/synthetics_restore_version_2.png" alt="Menú de historial de versiones de Synthetic Monitoring, con la opción de restaurar una versión resaltada" style="width:60%;" >}}

## Clonar una versión {#clone-a-version}

Para crear una nueva prueba basada en una versión anterior sin modificar su prueba actual, puede clonar cualquier versión de su historial. En el panel lateral del Historial de versiones, seleccione la versión deseada, haga clic en el menú kebab junto al perfil de usuario y elija {{< ui >}}Clone to a new test{{< /ui >}}.

## Ejecutar cualquier versión {#run-any-version}

Desde el panel lateral del Historial de versiones, después de elegir la versión que desea restaurar, haga clic en el menú kebab a la derecha de un perfil de usuario y seleccione {{< ui >}}Run this test version{{< /ui >}}.

{{< img src="/synthetics/guide/version_history/synthetics_run_version.png" alt="Menú de historial de versiones de Synthetic Monitoring, con la opción de ejecutar esta versión de la prueba resaltada" style="width:60%;" >}}

Opcionalmente, haga clic en {{< ui >}}Copy version ID{{< /ui >}} para ejecutar la versión de la prueba con la [Datadog CLI][2] o la [Datadog API][3]:

{{< tabs >}}
{{% tab "Datadog CLI" %}}

Utilice el patrón `<test_public_id>@<version_number>`, por ejemplo:

```text
datadog-ci synthetics run-tests -p m8f-pfb-gkz@36
```

{{% /tab %}}

{{% tab "Datadog API" %}}

Utilice el campo opcional `version` para elegir qué versión ejecutar:

```json
POST https://api.{{< region-param key="dd_site" >}}/api/v1/synthetics/tests/trigger/ci
Authorization: Bearer {{access_token}}
Content-Type: application/json

{
  "tests": [
    {
        "public_id": "m8f-pfb-gkz",
        "version": 2
    },
    {
        "public_id": "xj3-i4r-zzr",
        "version": 16
    },
  ]
}
```

{{% /tab %}}
{{< /tabs >}}

   **Notas**:
   - Al ejecutar pruebas a través de la CLI o la API, puede combinar el parámetro de versión con otros parámetros. Los parámetros adicionales anulan la configuración de la versión (como ocurre con las pruebas sin una versión fijada).

   - Las versiones utilizadas en ejecuciones de CI se conservan automáticamente durante 16 meses después de su última ejecución para evitar la eliminación de versiones de canalización utilizadas activamente. Aunque estas versiones extendidas permanecen ocultas en la interfaz de usuario, siguen cumpliendo con las reglas de visibilidad estándar de 30 y 90 días.

## Retención del historial de versiones {#version-history-retention}
|                          | Período de retención    |
| -----------------------  | ------- |
| Audit Trail **Deshabilitado** | 30 días |
| Audit Trail **Habilitado**  | 90 días |

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/account_management/audit_trail/
[2]: https://github.com/DataDog/datadog-ci/tree/master/packages/plugin-synthetics#run-tests-command
[3]: /es/api/latest/synthetics/#trigger-tests-from-cicd-pipelines