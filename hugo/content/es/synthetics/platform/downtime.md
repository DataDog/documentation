---
description: Pause la ejecución de pruebas Synthetic durante las ventanas de mantenimiento
  planificado para mantener precisas las métricas de disponibilidad y reducir las
  ejecuciones de prueba innecesarias.
further_reading:
- link: /synthetics/platform/settings/
  tag: Documentación
  text: Configuración de Synthetic Monitoring
- link: /synthetics/browser_tests/
  tag: Documentación
  text: Configure una prueba de navegador
- link: /synthetics/api_tests/
  tag: Documentación
  text: Configure una prueba de API
- link: /synthetics/test_suites/
  tag: Documentación
  text: Conjuntos de pruebas
- link: /api/latest/synthetics/#list-synthetics-downtimes
  tag: API
  text: API de tiempos de inactividad de Synthetics
title: Tiempo de inactividad programado
---
## Descripción general {#overview}

Synthetic Monitoring Scheduled Downtime le permite pausar la ejecución de pruebas Synthetic durante las ventanas de mantenimiento planificado. A diferencia de la [función de tiempo de inactividad para monitores][1], que silencia las alertas pero permite que las pruebas sigan ejecutándose, Synthetic Monitoring Scheduled Downtime detiene la ejecución de las pruebas por completo. Esto mantiene precisas sus métricas de disponibilidad y rendimiento y evita ejecuciones de prueba innecesarias y los costos asociados durante las interrupciones esperadas.

**Nota**: Todas las referencias de tiempo de inactividad en esta página se aplican solo a Synthetic Monitoring. Para conocer el comportamiento del tiempo de inactividad a nivel de monitor, consulte [Tiempos de inactividad][1].

{{< img src="synthetics/settings/synthetics_downtimes_updated.png" alt="La página Downtimes en Synthetic Monitoring Settings muestra una lista de tiempos de inactividad configurados a la izquierda con una vista de calendario mensual de sus intervalos de tiempo programados a la derecha" style="width:100%;" >}}

Con Synthetic Monitoring Scheduled Downtime, puede:

- Pause las pruebas durante implementaciones, actualizaciones de infraestructura o interrupciones de terceros.
- Evite que las métricas de disponibilidad y rendimiento se vean alteradas por el mantenimiento planificado.
- Reduzca los costos deteniendo las ejecuciones de prueba durante las ventanas de tiempo de inactividad conocidas.
- Aplique el tiempo de inactividad a pruebas individuales, múltiples pruebas o conjuntos de pruebas de forma masiva.
- Reanude las pruebas automáticamente cuando finalice la ventana de tiempo de inactividad.

## Crear un tiempo de inactividad {#create-a-downtime}

1. Navegue a [{{< ui >}}Digital Experience{{< /ui >}} > {{< ui >}}Synthetic Monitoring & Testing{{< /ui >}} > {{< ui >}}Settings{{< /ui >}}][2] y haga clic en {{< ui >}}Downtimes{{< /ui >}} en la barra lateral izquierda.
2. Haga clic en {{< ui >}}\+ New Downtime{{< /ui >}}.
3. Ingrese un nombre para el tiempo de inactividad.
4. Defina uno o más intervalos de tiempo para admitir programaciones recurrentes o de múltiples ventanas.
5. Seleccione las pruebas Synthetic a las que se aplica el tiempo de inactividad.
6. Opcionalmente, asigne etiquetas, entorno o metadatos de equipo.
7. Haga clic en {{< ui >}}Save{{< /ui >}}.

Los tiempos de inactividad se pueden guardar en un estado habilitado o deshabilitado y modificarse en cualquier momento.

## Administrar tiempos de inactividad {#manage-downtimes}

La página {{< ui >}}Downtimes{{< /ui >}} proporciona una vista de lista y de calendario de todos los tiempos de inactividad configurados. Utilice el calendario para ver cómo se distribuyen los intervalos de tiempo programados a lo largo del mes.

{{< img src="synthetics/settings/synthetics_downtimes_updated.png" alt="La página Downtimes en Synthetic Monitoring Settings muestra una lista de tiempos de inactividad configurados a la izquierda con una vista de calendario mensual de sus intervalos de tiempo programados a la derecha" style="width:90%;" >}}

Utilice los filtros en la parte superior de la página para encontrar tiempos de inactividad específicos:

- {{< ui >}}Tag{{< /ui >}}: Filtrar por etiquetas asociadas.
- {{< ui >}}Environment{{< /ui >}}: Filtrar por entorno.
- {{< ui >}}Team{{< /ui >}}: Filtrar por equipo.
- {{< ui >}}Status{{< /ui >}}: Filtrar por estado habilitado o deshabilitado.

Para modificar o deshabilitar un tiempo de inactividad sin eliminarlo, haga clic en el menú de tres puntos junto a una fila de tiempo de inactividad.

## Aplicar tiempo de inactividad a las pruebas {#apply-downtime-to-tests}

### Durante la creación de la prueba {#during-test-creation}

Al crear una nueva prueba Synthetic, puede adjuntar un tiempo de inactividad existente desde el formulario de configuración de la prueba:

1. En el formulario de creación de pruebas, navegue a la sección {{< ui >}}Downtimes{{< /ui >}}.
2. Haga clic en {{< ui >}}Select downtimes{{< /ui >}} y elija un tiempo de inactividad existente.

La prueba se pausa automáticamente durante los intervalos de tiempo programados del tiempo de inactividad.

**Nota**: No puede crear un tiempo de inactividad desde el formulario de creación de pruebas. Para crear uno, navegue a [{{< ui >}}Settings{{< /ui >}} > {{< ui >}}Downtimes{{< /ui >}}][2].

{{< img src="synthetics/settings/add_downtime_to_test_2.png" alt="La sección Downtimes en el formulario de creación de pruebas muestra el menú desplegable Select downtimes expandido, con los tiempos de inactividad disponibles y un enlace Manage downtimes" style="width:90%;" >}}

### Desde la página Tests o Test Suites {#from-the-tests-or-test-suites-page}

Para aplicar un tiempo de inactividad existente a varias pruebas o conjuntos de pruebas a la vez:

1. Navegue a [{{< ui >}}Digital Experience{{< /ui >}} > {{< ui >}}Synthetic Monitoring & Testing{{< /ui >}}][3].
2. Seleccione una o más pruebas o conjuntos de pruebas usando las casillas de verificación.
3. Haga clic en {{< ui >}}Add to Downtime{{< /ui >}} en la barra de acciones masivas.
4. Seleccione un tiempo de inactividad existente de la lista.

{{< img src="synthetics/settings/bulk_add_downtimes.png" alt="La página Synthetic Monitoring Tests con dos pruebas seleccionadas y el botón Add to Downtime resaltado en la barra de acciones masivas" style="width:90%;" >}}

## Permisos {#permissions}

<!-- vale Datadog.words_case_sensitive = NO -->

Los tiempos de inactividad tienen sus propios permisos, separados de las pruebas Synthetic y la configuración predeterminada:

- **Synthetics Downtime Read** (`synthetics_downtime_read`): Ver tiempos de inactividad.
- **Synthetics Downtime Write** (`synthetics_downtime_write`): Crear, editar y eliminar tiempos de inactividad.

Los [roles administrados por Datadog][5] incluyen los permisos para los tiempos de inactividad:

| Rol | Synthetics Downtime Read | Synthetics Downtime Write |
|------|--------------------------|---------------------------|
| Datadog Admin Role | {{< X >}} | {{< X >}} |
| Datadog Standard Role | {{< X >}} | {{< X >}} |
| Datadog Read Only Role | {{< X >}} | |

Si utiliza [roles personalizados][6], añada **Synthetics Downtime Read** y **Synthetics Downtime Write** a los roles que necesiten acceso a los tiempos de inactividad.

El permiso **Synthetics Downtime Read** también otorga acceso a la página de Synthetic Monitoring {{< ui >}}Settings{{< /ui >}}, donde se gestionan los tiempos de inactividad.

<div class="alert alert-warning">A partir del 31 de enero de 2027, solo los permisos <strong>Synthetics Downtime Read</strong> y <strong>Synthetics Downtime Write</strong> otorgarán acceso a los tiempos de inactividad. Hasta entonces, los permisos <strong>Synthetics Read</strong> y <strong>Synthetics Write</strong> también otorgan acceso. Si su organización utiliza roles personalizados, añádales los permisos para los tiempos de inactividad antes del 31 de enero de 2027 para mantener el acceso a los tiempos de inactividad.</div>

<!-- vale Datadog.words_case_sensitive = YES -->

### Restringir acceso {#restrict-access}

Utilice el [control de acceso granular][7] para limitar quién puede ver o editar un tiempo de inactividad según los roles, equipos o usuarios individuales. Los tiempos de inactividad admiten dos niveles de acceso:

- {{< ui >}}Viewer{{< /ui >}}: Ver el tiempo de inactividad y añadirlo a las pruebas que puede editar.
- {{< ui >}}Editor{{< /ui >}}: Editar o eliminar el tiempo de inactividad y añadirle pruebas o quitárselas. Estas acciones también requieren tener acceso {{< ui >}}Editor{{< /ui >}} a todas las pruebas asociadas con el tiempo de inactividad.

No se le muestran los tiempos de inactividad a los que no tiene acceso {{< ui >}}Viewer{{< /ui >}}.

Para restringir el acceso a un tiempo de inactividad:

1. Abra la sección de permisos del formulario de tiempo de inactividad.
2. Haga clic en {{< ui >}}Edit Access{{< /ui >}}.
  {{< img src="synthetics/settings/grace_2.png" alt="La sección Permissions de un formulario muestra Unrestricted access, con la descripción Everyone in my org has full access y el botón Edit Access" style="width:100%;" >}}
3. Haga clic en {{< ui >}}Restrict Access{{< /ui >}}.
4. Seleccione equipos, roles o usuarios.
5. Haga clic en {{< ui >}}Add{{< /ui >}}.
6. Seleccione el nivel de acceso que desea asociar con cada uno de ellos.
7. Haga clic en {{< ui >}}Done{{< /ui >}}.

### Acceso requerido para cada acción {#access-required-for-each-action}

Los tiempos de inactividad y las pruebas tienen sus propios ajustes de acceso. La siguiente tabla enumera el acceso que requiere cada acción, además de los permisos de RBAC anteriores.

| Acción | Acceso al tiempo de inactividad | Acceso a la prueba |
|--------|-----------------|-------------|
| Ver un tiempo de inactividad | Viewer | Ninguno |
| Crear un tiempo de inactividad con pruebas | Ninguno (requiere `synthetics_downtime_write`) | Editor en cada prueba seleccionada |
| Editar o eliminar un tiempo de inactividad | Editor | Editor en cada prueba asociada |
| Agregar una prueba desde el formulario de tiempo de inactividad | Editor | Editor en la prueba que agrega y en cada prueba asociada |
| Quitar una prueba del formulario de tiempo de inactividad | Editor | Editor en cada prueba asociada |
| Agregar un tiempo de inactividad desde el formulario de prueba | Viewer | Editor |
| Quitar un tiempo de inactividad del formulario de prueba | Ninguno | Editor |

Agregar un tiempo de inactividad a su prueba no requiere acceso a otras pruebas ya asociadas con ese tiempo de inactividad.

**Nota**: Editar un tiempo de inactividad cambia cuándo se ejecutan sus pruebas asociadas. Si no puede editar una de las pruebas asociadas, no puede editar ni eliminar el tiempo de inactividad. Pídale a un usuario con acceso {{< ui >}}Editor{{< /ui >}} a esa prueba que la quite del tiempo de inactividad y luego realice el cambio.

## Mejores prácticas {#best-practices}

- Utilice etiquetas coherentes para simplificar la aplicación de tiempos de inactividad en grupos de pruebas.
- Al ver el calendario con varios tiempos de inactividad configurados, filtre por un tiempo de inactividad específico para evitar una vista saturada.
- Para patrones de recurrencia complejos, divida los requisitos en varias franjas horarias dentro del mismo tiempo de inactividad.

## Administrar tiempos de inactividad mediante programación {#manage-downtimes-programmatically}

Puede crear, actualizar, listar y eliminar tiempos de inactividad de Synthetic Monitoring a través de la [API de Synthetics][4]. Utilice la API para integrar la administración de tiempos de inactividad en sus canalizaciones de implementación o scripts de automatización.

Para administrar el acceso a un tiempo de inactividad mediante programación, utilice la [API de políticas de restricción][8] con el tipo de recurso `synthetics-downtime`.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/monitors/downtimes/
[2]: https://app.datadoghq.com/synthetics/settings/downtimes
[3]: https://app.datadoghq.com/synthetics/tests
[4]: /es/api/latest/synthetics/#list-synthetics-downtimes
[5]: /es/account_management/rbac/#datadog-default-roles
[6]: /es/account_management/rbac/#custom-roles
[7]: /es/account_management/rbac/granular_access/
[8]: /es/api/latest/restriction-policies/