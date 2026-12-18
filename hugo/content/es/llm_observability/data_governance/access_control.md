---
aliases:
- /es/llm_observability/improve/access_control/
description: Utilice Data Access Control para restringir los proyectos de Agent Observability,
  las configuraciones de evaluadores y los prompts gestionados asociados a aplicaciones
  a equipos o roles específicos.
further_reading:
- link: /account_management/rbac/data_access/
  tag: Documentación
  text: Data Access Control
- link: /llm_observability/data_governance/
  tag: Documentación
  text: Gobernanza de datos
- link: /account_management/rbac/permissions/#access-management
  tag: Documentación
  text: Permisos de gestión de acceso
title: Data Access Control en Agent Observability
---
## Descripción general {#overview}

Los proyectos de Agent Observability pueden contener material confidencial, incluidos prompts de conjuntos de datos y resultados esperados, traces de ejecuciones de experimentos, resultados de evaluación y traces bajo revisión en colas de anotación. [Data Access Control][1] le permite restringir un proyecto para que solo los equipos o roles que usted especifique puedan verlo.

Cuando un proyecto está restringido, los usuarios fuera de los equipos o roles a los que usted otorgó acceso no pueden:

- Ver el proyecto, o sus experimentos offline, conjuntos de datos y colas de anotación, en cualquier vista de lista o resultado de búsqueda
- Leer los registros del conjunto de datos del proyecto, incluidos los datos de entrada y los resultados esperados
- Leer las métricas de evaluación producidas por las ejecuciones de experimentos del proyecto
- Leer los tramos producidos por esas ejecuciones, excepto los de los experimentos offline ejecutados a través del SDK (consulte [Limitaciones](#limitations))
- Leer las colas de anotación del proyecto, incluidos los traces bajo revisión y las etiquetas aplicadas a ellos
- Crear, modificar o eliminar cualquier elemento dentro del proyecto, incluso con un ID que hayan obtenido anteriormente

Los usuarios fuera de esos equipos o roles reciben una respuesta de *no encontrado* cuando abren un enlace directo al proyecto o a cualquier elemento dentro de él.

También puede restringir las configuraciones de evaluadores que se ejecutan en las trazas de una aplicación y los prompts gestionados asociados a esa aplicación. Consulte [Restringir datos con ámbito de aplicación](#restrict-application-scoped-data).

Las restricciones se aplican en la interfaz de usuario de Datadog y en la API. Las claves de aplicación están sujetas a las mismas restricciones que el usuario que las posee.

## Requisitos previos {#prerequisites}

- Data Access Control está configurado para su organización. Consulte [Data Access Control][1].
- Usted tiene el rol de Datadog Admin, u otro rol que tenga el permiso [`user_access_manage`][2].
- El proyecto o la aplicación que desea restringir ya existe en Agent Observability.

## Restrinja un proyecto en la interfaz de usuario {#restrict-a-project-in-the-ui}


1. Vaya a [Organization Settings > Access Control][3].
2. En la sección {{< ui >}}Restricted Datasets{{< /ui >}}, haga clic en {{< ui >}}New Policy{{< /ui >}}. En la página {{< ui >}}New Policy{{< /ui >}}, seleccione la pestaña {{< ui >}}Restricted Datasets{{< /ui >}}.
3. En {{< ui >}}Choose Data Scope{{< /ui >}}, seleccione {{< ui >}}Agent Observability{{< /ui >}} como producto y, a continuación, seleccione el proyecto de la lista de valores. La lista tiene dos grupos: sus proyectos y las aplicaciones que envían trazas a Agent Observability. Seleccione del grupo de proyectos.

    <div class="alert alert-warning"><ul><li>Escribir el nombre del proyecto, incluso parcialmente o con un error tipográfico, no coincide con ningún dato de Offline Experiments. El proyecto permanece visible para todos y la restricción parece estar funcionando.</li><li>Los proyectos que ya están cubiertos por otro Restricted Dataset no aparecen en la lista. Un proyecto puede pertenecer a un solo Restricted Dataset a la vez.</li></ul></div>

4. En {{< ui >}}Designate Users with Access{{< /ui >}}, añada los equipos o roles que deben mantener el acceso al proyecto. Se puede asignar un máximo de 50 equipos o roles a un Restricted Dataset.
5. En {{< ui >}}Name Policy{{< /ui >}}, introduzca un nombre que identifique el proyecto que protege, por ejemplo `Offline Experiments - Fraud Detection`.
6. Guarde el Restricted Dataset.

**Nota**: La clave de filtro puede estar bloqueada. Agent Observability utiliza una clave de etiqueta, `ml_app`, tanto para aplicaciones como para proyectos, y Data Access Control permite una clave de etiqueta por tipo de telemetría. Si su organización ya tiene un Agent Observability Restricted Dataset, los nuevos reutilizan la misma clave.

La restricción entra en vigor tan pronto como se guarda. El proyecto y sus experimentos offline, conjuntos de datos, registros de conjuntos de datos y colas de anotación se ocultan inmediatamente, independientemente de cuándo se crearon. Los tramos de experimentos offline ejecutados a través del SDK son una excepción. Consulte [Limitaciones](#limitations).

## Restrinja un proyecto a través de la API {#restrict-a-project-through-the-api}

También puede crear una restricción con el Data Access Control [Datasets API][5]. El filtro de producto `ml_obs` toma el ID del proyecto como su valor `ml_app`:

```json
{
  "data": {
    "type": "dataset",
    "attributes": {
      "name": "Offline Experiments - Fraud Detection",
      "product_filters": [
        {
          "product": "ml_obs",
          "filters": ["ml_app:3547f4ac-3af4-4733-9a70-8fe596e1e76d"]
        }
      ],
      "principals": ["team:f771276e-0847-4c24-a277-6744f8520bb4"]
    }
  }
}
```

## Restringir datos con ámbito de aplicación {#restrict-application-scoped-data}

Las configuraciones de evaluadores y los prompts gestionados se restringen por aplicación en lugar de por proyecto. Para restringirlos, cree un Restricted Dataset con un filtro de `ml_app` de Agent Observability cuyo valor sea el nombre de la aplicación:

- En la página de Access Control, seleccione la aplicación del grupo de aplicaciones en la lista de valores.
- En la página de Data Access Controls o en la Datasets API, introduzca el nombre de la aplicación como valor de `ml_app`. La coincidencia en el nombre de la aplicación no distingue entre mayúsculas y minúsculas.

Otorgue acceso a los equipos o roles que deban poder acceder a los datos de la aplicación y, luego, guarde el Restricted Dataset.

## Colas de anotación {#annotation-queues}

Una cola de anotación que pertenece a un proyecto hereda la restricción de ese proyecto. Restringir un proyecto oculta sus colas, los seguimientos que contienen para revisión, las etiquetas que aplicaron los revisores y el esquema de etiquetas de cada cola. Los usuarios fuera de los equipos o roles otorgados no pueden anotar, editar ni eliminar una cola, y no pueden exportar sus interacciones anotadas a un conjunto de datos o a CSV.

La [configuración de acceso][7] propia de una cola es independiente: las restricciones de revisor y asignado controlan quién puede anotar una cola que un usuario ya puede ver. El Data Access Control controla quién puede ver la cola en absoluto.

Cada cola de anotación que cree debe pertenecer a un proyecto. Las colas creadas antes de que este requisito entrara en vigor pueden no tener proyecto. Consulte [Limitaciones](#limitations).

## Configuraciones de evaluador {#evaluator-configs}

Las [configuraciones de evaluador][8], incluidas las configuraciones de LLM-as-a-judge personalizadas y las configuraciones de evaluador gestionadas, están restringidas por aplicación en lugar de por proyecto. Cada configuración de evaluador apunta a una aplicación y sigue al Restricted Dataset cuyo valor de `ml_app` es el nombre de esa aplicación. La coincidencia en el nombre de la aplicación no distingue entre mayúsculas y minúsculas.

Los usuarios fuera de los equipos o roles autorizados no pueden ver, editar ni crear configuraciones de evaluador que apunten a una `ml_app` restringida o a un proyecto restringido.

## Prompts gestionados {#managed-prompts}

Los [prompts gestionados][9] promovidos desde [Prompt Tracking][11] conservan el nombre de la aplicación de sus tramos rastreados. Siguen al Restricted Dataset cuyo valor de `ml_app` es ese nombre de aplicación.

Los usuarios fuera de los equipos o roles autorizados no pueden listar, ver, recuperar, resolver, actualizar o eliminar el prompt gestionado ni sus versiones. Esta restricción se aplica en la interfaz de usuario de Datadog y a las operaciones de la API y el SDK de Prompt Management. Un prompt restringido tampoco puede utilizarse como fuente en la [composición de prompts][10] sin acceso a dicho prompt.

Los prompts creados directamente en la interfaz de usuario, la API o el SDK de Prompt Management no están asociados a una aplicación. No se pueden restringir con Data Access Control. Para crear un prompt gestionado asociado a una aplicación, primero rastree el prompt en una aplicación instrumentada y, luego, promuévalo al registro de prompts gestionados.

## Encuentre el ID de un proyecto {#find-a-projects-id}

La API de Datasets toma un ID de proyecto como valor de `ml_app`, no un nombre de proyecto. Tome el ID del proyecto de la URL del proyecto en Offline Experiments, o del campo `id` devuelto por la [Offline Experiments API][4] al listar proyectos.

## Otorgar y revocar acceso {#grant-and-revoke-access}

Otorgue acceso editando los equipos o roles en el Restricted Dataset. Eliminar un equipo o rol tiene efecto inmediato. Eliminar el Restricted Dataset elimina la restricción por completo, y el proyecto vuelve a ser visible para todos en la organización con acceso de lectura a Agent Observability.

Ser administrador no lo exime de una restricción. El permiso `user_access_manage` le permite crear y editar Restricted Datasets, pero el acceso a un proyecto restringido sigue solo la membresía de equipo y rol. Un administrador que no está en un equipo o rol otorgado ve el proyecto como no encontrado, exactamente como lo haría cualquier otro usuario.

## Limitaciones {#limitations}

- **Los tramos de una ejecución de experimento a través del SDK no están restringidos por un Restricted Dataset en el proyecto.** Estos tramos se atribuyen a la aplicación que ejecutó el experimento, no al proyecto. Un Restricted Dataset en el proyecto oculta el proyecto y sus conjuntos de datos, registros de conjuntos de datos y métricas de evaluación, pero no las entradas y salidas en esos tramos. Para restringir esos tramos también, agregue un segundo filtro para el valor `ml_app` de la aplicación al mismo Restricted Dataset.
- **Las configuraciones de evaluador solo siguen a los Restricted Datasets que filtran por `ml_app`.** Un filtro de Restricted Dataset en cualquier otra clave de etiqueta no restringe las configuraciones de evaluador, incluso si restringe los traces de la aplicación.
- **Solo los prompts gestionados asociados a una aplicación pueden restringirse.** Los prompts creados directamente en Prompt Management no tienen un valor de `ml_app` y permanecen visibles para todos los que tengan los permisos necesarios de Agent Observability, incluso cuando los datos de Agent Observability fuera de los Restricted Datasets están configurados como [Restricted][6].
- **Una cola de anotación que no pertenece a un proyecto es visible para todos** con acceso de lectura a Agent Observability, y ningún Restricted Dataset puede ocultarla. Mueva la cola a un proyecto, o vuelva a crearla en uno, para someterla a una restricción.
- **Un proyecto sin un Restricted Dataset es visible para todos** con acceso de lectura a Agent Observability. El Access Control es permisivo por defecto, a menos que su organización configure los datos de Agent Observability que están fuera de los Restricted Datasets a [Restricted][6]. Un Restricted Dataset cuyo valor no coincide con ningún proyecto no restringe nada de forma silenciosa. Confirme cada nueva restricción con un usuario fuera de los equipos o roles otorgados.
- **Cuando Agent Observability se configura como [Restricted][6], un proyecto solo es visible si un Conjunto de Datos Restringido nombra su ID de proyecto.** Un valor de `ml_app` que es un nombre de aplicación no otorga nada en Offline Experiments, por lo que el proyecto permanece oculto para todos, incluidos los equipos y roles en sus otros Restricted Datasets. Consulte [Encontrar el ID de un proyecto](#find-a-projects-id).
- **Los Restricted Datasets no pueden restringir las métricas `ml_obs.*`.** Agent Observability genera [métricas `ml_obs.*`][12], como métricas de costo de tramos, tokens y evaluación, a partir de sus tramos. Estas son métricas estándar y [Data Access Control][1] solo admite métricas personalizadas, por lo que ni un Restricted Dataset de Agent Observability ni un Restricted Dataset de métricas personalizadas las restringen. Son independientes de las métricas de evaluación que se muestran para las ejecuciones de experimentos de un proyecto. Los usuarios que pueden consultar métricas pueden consultar las métricas `ml_obs.*` para un `ml_app` restringido a través de la API de métricas, los paneles y los monitores.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/account_management/rbac/data_access/
[2]: /es/account_management/rbac/permissions/#access-management
[3]: https://app.datadoghq.com/organization-settings/access-controls
[4]: /es/llm_observability/guide/offline_experiments_api/
[5]: /es/api/latest/datasets/
[6]: /es/account_management/rbac/data_access/#strict-mode
[7]: /es/llm_observability/investigate/annotation_queues/#managing-queue-access
[8]: /es/llm_observability/investigate/evaluations/
[9]: /es/llm_observability/configure/prompt_management/
[10]: /es/llm_observability/configure/prompt_management/#reuse-prompts-with-composition
[11]: /es/llm_observability/instrument/prompt_tracking/
[12]: /es/llm_observability/investigate/metrics/