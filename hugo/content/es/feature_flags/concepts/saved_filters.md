---
description: Aprenda a crear reglas de segmentación y listas reutilizables con filtros
  guardados y aplíquelas a varios marcadores.
further_reading:
- link: /feature_flags/concepts/targeting_rules
  tag: Documentación
  text: Reglas y filtros de segmentación
- link: /feature_flags/concepts/traffic_splitting
  tag: Documentación
  text: División de tráfico y aleatorización
- link: /feature_flags/concepts/environments
  tag: Documentación
  text: Entornos
title: Filtros guardados
---
## Descripción general {#overview}

Un **filtro guardado** es un conjunto reutilizable de condiciones de segmentación que usted define una vez y aplica a las reglas de segmentación de muchos marcadores. En lugar de recrear las mismas condiciones en cada marcador, usted mantiene la lógica en un solo lugar y hace referencia a ella donde la necesite.

Cuando usted actualiza un filtro guardado, el cambio se propaga a cada marcador que lo utiliza. Esto hace que los filtros guardados sean útiles para la lógica de segmentación que usted espera cambiar con el tiempo o compartir entre equipos, como una lista de usuarios internos, un conjunto de cuentas beta o una audiencia de lanzamiento regional.

## Tipos de filtros guardados {#saved-filter-types}

Datadog admite estos tipos de filtros guardados:

| Tipo | Descripción |
|------|-------------|
| **Saved Rule** | Una regla de segmentación reutilizable creada a partir de una o más condiciones, combinadas con lógica `AND` o `OR`. Utilice esto para la segmentación de múltiples atributos, como `country` **is one of** `US`, `CA` **and** `tier` **equals** `premium`. |
| **Saved List** | Una lista reutilizable de valores para un solo atributo, evaluada con **is one of** o **is not one of**. Utilice esto para segmentar según la pertenencia a una lista, como una lista de ID de usuario o direcciones de correo electrónico. Puede importar los valores desde un archivo CSV. |

Los filtros guardados contienen solo condiciones de atributo, no se pueden anidar ni pueden hacer referencia a otros filtros guardados.

{{< img src="feature_flags/saved_filters/saved-filters-list.png" alt="La página de la lista Saved Filters en la configuración de Feature Flags." style="width:100%;" >}}

## Crear un filtro guardado {#create-a-saved-filter}

1. En **Feature Flags**, vaya a **Settings > Saved Filters** y haga clic en **New Saved Filter**.
2. Ingrese un **Name** y una **Description** opcional.
3. Elija un **Filter type**:
   - **Saved Rule**: cree sus condiciones en el editor de reglas. Cada condición utiliza un atributo del [contexto de evaluación][1] de su SDK, un operador y uno o más valores.
   - **Saved List**: proporcione el atributo y sus valores. Puede ingresar valores directamente o importarlos desde un archivo CSV.
4. Haga clic en **Save**.

{{< img src="feature_flags/saved_filters/create-saved-filter.png" alt="La ventana modal New Saved Filter, que muestra el selector del tipo de filtro y el editor de reglas." style="width:60%;" >}}

El filtro guardado está disponible para aplicarse a cualquier marcador de su organización.

## Reutilizar un filtro guardado en una regla de segmentación {#reuse-a-saved-filter-in-a-targeting-rule}

Después de crear un filtro guardado, haga referencia a él cuando configure las reglas de segmentación de un marcador:

1. Navegue a **Feature Flags** y seleccione su Feature Flag.
2. Seleccione el entorno cuyas reglas desea modificar.
3. Agregue o edite una regla de segmentación y, luego, haga clic en **Add > Add Saved Filter**.
4. Seleccione el filtro guardado que desea aplicar.

{{< img src="feature_flags/saved_filters/add-saved-filter-to-rule-2.png" alt="El menú Add en una regla de segmentación, que muestra la opción Add Saved Filter." style="width:75%;" >}}

Puede combinar un filtro guardado con otras condiciones en la misma regla. Para obtener detalles sobre cómo se evalúan las reglas de segmentación, consulte [Reglas de segmentación y filtros][2].

## Editar un filtro guardado y aplicar los cambios {#edit-a-saved-filter-and-apply-changes}

Para editar un filtro guardado, ábralo desde **Settings > Saved Filters** y actualice su nombre, descripción o condiciones.

Cuando guarda los cambios en las condiciones de un filtro, la actualización se aplica a todos los marcadores habilitados que utilizan el filtro. Esos marcadores comienzan a evaluarse con la lógica actualizada de inmediato. Para ver qué marcadores se ven afectados, revise la lista **Flags** en el panel del filtro antes de guardar.

{{< img src="feature_flags/saved_filters/saved-filter-panel.png" alt="El panel lateral del filtro guardado, que muestra sus condiciones y la lista de marcadores que lo utilizan." style="width:85%;" >}}

<div class="alert alert-info">
Una sola edición puede cambiar el comportamiento de segmentación en muchos marcadores a la vez.
</div>

## Permisos y aprobaciones {#permissions-and-approvals}

La edición de filtros guardados requiere acceso de escritura a los marcadores. La configuración de gobernanza de los marcadores que utilizan un filtro puede bloquear algunos cambios:

- **Restricciones de permisos en marcadores y entornos descendentes**: Para editar las condiciones de un filtro guardado, necesita acceso de Editor a cada marcador que utilice el filtro, incluidos los marcadores archivados. También necesita acceso de Editor a cada entorno donde esos marcadores lo utilicen. Para obtener más información, consulte [Permisos de entorno][3].
- **Aprobaciones de cambios en marcadores descendentes**: Si un filtro guardado es utilizado por marcadores que requieren aprobación para realizar cambios, las ediciones del filtro se bloquean hasta que se cumplan esos requisitos. Esto ayuda a evitar que un cambio en un filtro del que dependen los marcadores eluda la aprobación de esos marcadores.

## Archivar un filtro guardado {#archive-a-saved-filter}

Cuando ya no necesite un filtro guardado, archívelo desde su panel. Un filtro archivado:

- Se oculta de la lista predeterminada Saved Filters.
- Ya no se puede editar.
- No se puede asignar a ningún marcador adicional.

Los marcadores que ya utilizan el filtro siguen funcionando. Puede desarchivar un filtro en cualquier momento para editarlo o volver a utilizarlo.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/feature_flags/concepts/targeting_rules/#filters-and-evaluation-context
[2]: /es/feature_flags/concepts/targeting_rules/
[3]: /es/feature_flags/concepts/permissions/#environment-permissions