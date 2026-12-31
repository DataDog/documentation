---
description: Defina un Restricted Dataset para el Access Control
further_reading:
- link: /data_security/
  tag: Documentación
  text: Reducción de riesgos relacionados con los datos
is_public: true
title: Data Access Control
---
## Descripción general {#overview}

Sus datos en Datadog pueden contener datos confidenciales y deben manejarse con cuidado. Si está ingiriendo datos confidenciales en Datadog, el Data Access Control permite a los administradores y gestores de acceso dentro de una organización de Datadog regular el acceso a estos datos. Utilice Data Access Control para identificar datos confidenciales con una consulta y restringir el acceso solo a [Teams][1], [roles][2] o [agentes de IA de Bits AI](#agents) compatibles.

Cuando define un _conjunto de datos restringido_, cualquier dato dentro del límite de ese conjunto de datos queda restringido. Los datos fuera de cualquier conjunto de datos restringido permanecen sin restricciones y accesibles para los usuarios con los permisos adecuados. Data Access Control proporciona una interfaz intuitiva que permite a los administradores de acceso otorgar acceso a datos confidenciales incluidos en los conjuntos de datos solo a los usuarios permitidos.

## Requisitos previos {#prerequisites}

### Configure Access Control {#configure-access-controls}

Data Access Control se basa en la configuración de Access Control de Datadog existente en su organización. Configure los [Access Controls][3] antes de configurar Data Access Control.

### Etiquete los datos entrantes {#tag-incoming-data}

El Data Access Control depende de las etiquetas y los atributos de sus datos que se pueden utilizar para definir un límite de acceso. Si no tiene etiquetas definidas, considere [comenzar con las etiquetas][4] antes de configurar el Data Access Control.

## Configure el acceso a los datos {#configure-data-access}

El Data Access Control le permite crear un conjunto de datos restringido, especificando los datos a los que solo pueden acceder los equipos, roles o agentes designados.

Para ver todos sus conjuntos de datos restringidos, navegue a [Organization Settings][6]. En el panel izquierdo, debajo del encabezado {{< ui >}}Access{{< /ui >}}, seleccione [Access Control][7]. Esta acción abre la pestaña {{< ui >}}Data Access Control{{< /ui >}}, que tiene tres secciones:

- {{< ui >}}Restricted Datasets{{< /ui >}}: Los conjuntos de datos restringidos en su organización, con los equipos o roles que pueden acceder a cada uno y los datos que cubre.
- {{< ui >}}Unrestricted User Groups{{< /ui >}}: Los equipos y roles con [acceso sin restricciones](#unrestricted-user-groups) a un tipo de telemetría.
- {{< ui >}}Data Hidden by Default{{< /ui >}}: Los tipos de telemetría donde los [datos fuera de un conjunto de datos restringido](#strict-mode) están ocultos de forma predeterminada.

### Crear un conjunto de datos restringido {#create-a-restricted-dataset}

Puede crear hasta 100 conjuntos de datos restringidos en el plan Enterprise y hasta 10 en otros planes. Los clientes de Enterprise que establecen un tipo de telemetría como [Restricted](#strict-mode) pueden crear hasta 1.000 conjuntos de datos restringidos.

Para crear un conjunto de datos restringido:

1. Inicie sesión como usuario con el rol Datadog Admin o con un rol que tenga [el permiso `user_access_manage`][5].
1. Navegue a [Organization Settings][6].
1. En el panel izquierdo, debajo de {{< ui >}}Access{{< /ui >}}, seleccione [Access Control][7].
1. En la sección {{< ui >}}Restricted Datasets{{< /ui >}}, haga clic en {{< ui >}}New Policy{{< /ui >}}.

    {{< img src="/account_management/rbac/restricted_dataset-4.png" alt="La página New Policy con la pestaña Restricted Datasets seleccionada y una pestaña Unrestricted User Groups al lado, que muestra los campos Choose Data Scope, Designate Users with Access y Name Policy.">}}

1. Debajo de {{< ui >}}Choose Data Scope{{< /ui >}}, defina los datos que desea restringir:
    1. Junto a {{< ui >}}In Product{{< /ui >}}, seleccione un producto. Consulte [Tipos de telemetría compatibles](#supported-telemetry).
    1. Junto a {{< ui >}}Tagged{{< /ui >}}, seleccione una clave de etiqueta y uno o más valores. Un conjunto de datos restringido puede incluir hasta 10 pares clave:valor. Si necesita más, cree un conjunto de datos restringido adicional.
    1. (Opcional) Para agregar otro producto al mismo conjunto de datos, haga clic en {{< ui >}}New Product{{< /ui >}}.
1. En {{< ui >}}Designate Users with Access{{< /ui >}}, seleccione los equipos, roles o agentes que pueden acceder a los datos. Los agentes aparecen en Agents and Automated Processes. Los usuarios que no son miembros de estos grupos no pueden acceder a los datos. Puede agregar hasta 50 equipos, roles o agentes a un conjunto de datos restringido.
1. En {{< ui >}}Name Policy{{< /ui >}}, ingrese un nombre descriptivo que ayude a los usuarios a entender qué datos contiene el conjunto de datos.
1. Guarde la política.

### Tipos de telemetría admitidos {#supported-telemetry}

- Trazas de Agent Observability, Experiments, Datasets, Annotation Queues, Evaluator Configs y prompts gestionados
- Trazas de APM
- Costos de la nube
- Métricas personalizadas
    - **Nota:** Las métricas estándar no son compatibles.
- Incidencias de Error Tracking
- Event Management
- Logs
- Sesiones RUM
- Señales de seguridad (señales de Cloud SIEM y Workload Protection)
- Información del repositorio de Software Delivery (en pipelines de CI Visibility)
- Eventos del Workload Protection Agent

Lo siguiente está disponible como vista previa bajo solicitud:
- Database Monitoring
- Servidores
- Procesos
- Containers
- Hallazgos de seguridad (hallazgos de Cloud Security, Code Security, Workload Protection y App and API Protection)
- Serverless

## Configuración avanzada {#advanced-configuration}

### Datos que no están en un conjunto de datos restringido {#strict-mode}

Cada tipo de telemetría tiene una configuración que controla quién puede ver los datos fuera de un conjunto de datos restringido. Los tipos de telemetría configurados en {{< ui >}}Restricted{{< /ui >}} aparecen en la sección {{< ui >}}Data Hidden by Default{{< /ui >}} de la página [Access Control][7]. Si no hay tipos de telemetría configurados en {{< ui >}}Restricted{{< /ui >}}, la sección muestra {{< ui >}}All Products Unrestricted{{< /ui >}}.

{{< ui >}}Unrestricted{{< /ui >}} (predeterminado)
: Los datos que no están en un conjunto de datos restringido y los datos sin etiquetas son visibles para todos los usuarios con los permisos adecuados.

{{< ui >}}Restricted{{< /ui >}}
: Los datos fuera de un conjunto de datos restringido solo son visibles para los usuarios con acceso explícito. Los usuarios pueden ver datos de ese tipo de telemetría solo si tienen acceso a un conjunto de datos restringido o tienen [acceso sin restricciones](#unrestricted-user-groups).

La configuración {{< ui >}}Restricted{{< /ui >}} ayuda a proteger los datos confidenciales cuando:
- El etiquetado inconsistente de la telemetría podría dejar registros confidenciales visibles con la configuración {{< ui >}}Unrestricted{{< /ui >}}.
- Se agregan valores de etiqueta nuevos con frecuencia y no puede garantizar que un conjunto de datos restringido existente coincida con cada valor nuevo.
- La postura de Compliance requiere una postura de denegación predeterminada para un tipo de telemetría.

Un tipo de telemetría debe tener al menos un conjunto de datos restringido antes de que pueda configurarlo en {{< ui >}}Restricted{{< /ui >}}. Esto evita la pérdida involuntaria de acceso. Si elimina todos los conjuntos de datos restringidos de un tipo de telemetría configurado en {{< ui >}}Restricted{{< /ui >}}, solo los equipos, roles y agentes con [acceso sin restricciones](#unrestricted-user-groups) conservarán el acceso. Para restaurar el acceso de otros usuarios, concédales acceso a través de un nuevo conjunto de datos restringido o vuelva a configurar el tipo de telemetría en {{< ui >}}Unrestricted{{< /ui >}}.

Los conjuntos de datos restringidos no se pueden compartir entre las configuraciones {{< ui >}}Unrestricted{{< /ui >}} y {{< ui >}}Restricted{{< /ui >}}. Cada conjunto de datos pertenece a una configuración.

**Antes de configurar un tipo de telemetría en {{< ui >}}Restricted{{< /ui >}}**, identifique cualquier dato de ese tipo de telemetría que _no_ esté en un conjunto de datos restringido. Después de guardar el cambio, esos datos se ocultarán a los usuarios sin [acceso sin restricciones](#unrestricted-user-groups). Revise la sección {{< ui >}}Restricted Datasets{{< /ui >}} en la página [Access Control][7] para confirmar la cobertura.

Para cambiar la configuración de un tipo de telemetría, debe tener [el permiso `user_access_manage`][5].

1. Vaya a [Access Control][7].
1. En la sección {{< ui >}}Data Hidden by Default{{< /ui >}}, haga clic en {{< ui >}}Add New{{< /ui >}}.

### Acceso sin restricciones {#unrestricted-user-groups}

Algunos usuarios, como los administradores con privilegios elevados o los equipos de observabilidad central con acceso a datos en toda la organización, necesitan visibilidad completa de un tipo de telemetría independientemente de cualquier Restricted Dataset. En lugar de agregar a estos usuarios a cada Conjunto de datos restringido individualmente, puede otorgar a su equipo o rol _acceso sin restricciones_ para un tipo de telemetría específico. También puede otorgar acceso sin restricciones a un agente de IA de Bits AI compatible.

Un equipo, rol o agente con acceso sin restricciones para un tipo de telemetría ve todos los datos de ese tipo de telemetría, independientemente de los límites de los conjuntos de datos restringidos o de la configuración para los datos que no están en un conjunto de datos restringido. El acceso sin restricciones se otorga a equipos, roles o agentes (no a usuarios individuales) y se configura por tipo de telemetría. Por ejemplo, un rol puede tener acceso sin restricciones a registros sin afectar el acceso a RUM. Para darle a un agente acceso sin restricciones a más de un tipo de telemetría, agréguelo a cada tipo de telemetría por separado.

Para otorgar acceso sin restricciones:

1. Vaya a [Access Control][7].
1. Haga clic en {{< ui >}}New Policy{{< /ui >}}, luego seleccione la pestaña {{< ui >}}Unrestricted User Groups{{< /ui >}}.
1. En {{< ui >}}Designate User Groups{{< /ui >}}, agregue los equipos, roles o agentes.
1. En {{< ui >}}Choose Content Scope{{< /ui >}}, seleccione {{< ui >}}Data{{< /ui >}}, {{< ui >}}Assets{{< /ui >}} o {{< ui >}}Infrastructure{{< /ui >}}. Junto a {{< ui >}}Users can always view{{< /ui >}}, seleccione uno o más tipos de telemetría.
1. Guarde la política. 

La sección {{< ui >}}Unrestricted User Groups{{< /ui >}} enumera estos equipos, roles y agentes, junto con los tipos de telemetría que pueden ver.

**Nota:** El acceso sin restricciones permite que un agente lea todos los datos de ese tipo de telemetría, incluidos los datos en conjuntos de datos restringidos creados posteriormente. Cuando un agente solo necesite algunos datos restringidos, agréguelo a los conjuntos de datos restringidos específicos en su lugar. Reserve el acceso sin restricciones para agentes cuyo trabajo requiera cada registro de un tipo de telemetría y revise la sección {{< ui >}}Unrestricted User Groups{{< /ui >}} regularmente.

El acceso sin restricciones se combina especialmente bien con la configuración {{< ui >}}Restricted{{< /ui >}} porque permite que los administradores designados sigan trabajando sin ser agregados a cada conjunto de datos.

**Nota:** Otros métodos de control de acceso (como [Logs Restriction Queries][11] y [Permissions][3]) siguen aplicándose a equipos, roles y agentes con acceso sin restricciones.

## Restricciones de uso {#usage-constraints}

Después de activar el Data Access Control, Datadog deshabilita o limita otras funciones para controlar el acceso a datos confidenciales. Consulte la lista de funciones afectadas a continuación para ver cómo están restringidas.

### Real User Monitoring (RUM) {#real-user-monitoring-rum}

#### Session Replay: Retención extendida {#session-replay-extended-retention}
De forma predeterminada, los datos de Session Replay se conservan durante 30 días. Para extender la retención a 15 meses, puede habilitar la Retención extendida en reproducciones de sesión individuales. Cuando crea un Restricted Dataset para RUM, Datadog deshabilita la opción de Retención extendida.

#### Session Replay: Playlists {#session-replay-playlists}

Las Playlists son colecciones de Session Replays que puede agrupar en una estructura similar a una carpeta. Cuando crea un Restricted Dataset para RUM, Datadog deshabilita Session Replay Playlists.

### Registros {#logs}
El Data Access Control es independiente de la función existente de [Logs RBAC permissions][11], también conocida como log restriction queries. Datadog recomienda utilizar una única solución para restringir los datos de registros. Si limita el acceso de los usuarios utilizando tanto el Data Access Control como las log restriction queries, se aplicarán ambos conjuntos de restricciones.

### Monitores {#monitors}
Los usuarios pueden crear monitores que consulten y alerten sobre telemetría activa. Aunque el usuario solo puede consultar directamente los datos a los que tiene permiso de acceso, el monitor opera como un usuario del sistema con acceso completo a los datos.

Si le preocupa el acceso no autorizado a los datos a través de monitores, Datadog recomienda que realice un seguimiento de los monitores que crean sus usuarios. Luego, restrinja el acceso a la creación de monitores que lean datos confidenciales.

### Información del repositorio de Software Delivery (pipelines de CI Visibility) {#software-delivery-repository-info-ci-visibility-pipelines}

* **Telemetría admitida**: Solo se admiten pipelines de CI Visibility. Las pruebas de Test Optimizations no son compatibles.
* **Logs de CI**: Los Logs de CI se almacenan en el producto Log Management. Para restringir el acceso a los CI Logs, cree un Logs Dataset.
* **Etiquetas de conjunto de datos admitidas**: Solo se admiten las siguientes etiquetas:
  * `@git.repository_url`
  * `@git.repository.id`
  * `@git.repository.id_v2`
  * `@gitlab.groups`

### Agent Observability {#agent-observability}

* **Telemetría compatible**:
  * Trazas, con cualquier etiqueta.
  * Experimentos, conjuntos de datos y colas de anotación, restringidos por proyecto. Un `ml_app` filtro configurado con un ID de proyecto oculta ese proyecto y sus experimentos, conjuntos de datos, registros de conjuntos de datos, tramos, métricas de evaluación y colas de anotación de las vistas de lista, búsquedas y enlaces directos. Una cola de anotación que no pertenece a un proyecto no puede restringirse. Consulte [Data Access Control in Agent Observability][14].
  * Configuraciones de evaluador, restringidas por aplicación. Un `ml_app` filtro configurado con un nombre de aplicación impide que los usuarios fuera de los equipos o roles autorizados vean, editen o creen configuraciones de evaluador que tengan como objetivo esa aplicación. Los filtros en otras claves de etiqueta no restringen las configuraciones de evaluador. Consulte [Data Access Control in Agent Observability][14].
  * Prompts administrados, restringidos por aplicación. Un `ml_app` filtro configurado con un nombre de aplicación impide que los usuarios fuera de los equipos o roles autorizados accedan a los prompts administrados asociados con esa aplicación o los modifiquen. Los prompts creados directamente en Prompt Management no tienen asociación con ninguna aplicación y no pueden restringirse. Consulte [Data Access Control in Agent Observability][14].
* **No se admite**: un conjunto de datos restringido de Agent Observability no restringe las `ml_obs.*` métricas, como las métricas de costo de tramos, de tokens y de evaluación. Como se trata de métricas estándar y no de Custom Metrics, un conjunto de datos restringido de Custom Metrics tampoco puede restringirlas. Son distintas de las métricas de evaluación de las ejecuciones de experimentos, que quedan ocultas por una restricción de proyecto. Los usuarios que pueden consultar métricas pueden consultar las `ml_obs.*` métricas para un `ml_app` restringido a través de la API de métricas, paneles y monitores. Consulte [Data Access Control in Agent Observability][14].
* **OpenTelemetry**: Al utilizar [instrumentación de OpenTelemetry][13], algunos datos enviados a Agent Observability también pueden escribirse en trazas de APM, así como en métricas y monitores. Si está protegiendo datos confidenciales con un Conjunto de datos restringido en Agent Observability, considere también configurar Conjuntos de datos restringidos en APM, métricas o monitores con límites de datos coincidentes.


## Seleccionar etiquetas para el acceso {#select-tags-for-access}

Cada Conjunto de datos restringido puede controlar el acceso a múltiples tipos de datos, como las métricas. Usted es libre de usar las mismas etiquetas o diferentes en múltiples tipos de telemetría. Dentro de cada tipo de telemetría, debe usar una _sola_ etiqueta o atributo para definir su estrategia de acceso.

Si tiene demasiadas combinaciones de etiquetas o atributos para ajustarse a estas restricciones, considere [revisar su etiquetado][4] para definir una nueva etiqueta que refleje mejor su estrategia de acceso.

### Ejemplo admitido {#supported-example}

#### Conjunto de datos restringido 1 {#restricted-dataset-1}
- Tipo de telemetría: RUM
   - Filtros: `@application.id:ABCD`

#### Conjunto de datos restringido 2 {#restricted-dataset-2}
* Tipo de telemetría: RUM
    * Filtros: `@application.id:EFGH`
* Telemetría type: Custom Metrics
    * Filtros: `env:prod`

### Ejemplo no admitido {#not-supported-example}

#### Conjunto de datos restringido 1: {#restricted-dataset-1-1}
* Tipo de telemetría: RUM
    * Filtros: `@application.id:ABCD`

#### Conjunto de datos restringido 2: {#restricted-dataset-2-1}
* Tipo de telemetría: RUM
    * Filtros: `env:prod`

El Conjunto de datos restringido 1 utiliza `@application.id` como etiqueta para los datos de RUM, por lo que un nuevo Conjunto de datos restringido no puede cambiar a una etiqueta diferente. En su lugar, considere reconfigurar el Conjunto de datos restringido 2 para usar `@application.id`, o cambiar todos sus Conjuntos de datos restringidos con datos de RUM para usar otra etiqueta.

### Ejemplo no admitido {#not-supported-example-1}

#### Conjunto de datos restringido 1: {#restricted-dataset-1-2}
* Tipo de telemetría: RUM
    * Filtros: `@application.id:ABCD`

#### Conjunto de datos restringido 2: {#restricted-dataset-2-2}
* Tipo de telemetría: RUM
    * Filtros: `@application.id:IJKL` `env:prod`

Este ejemplo utiliza correctamente la etiqueta `@application.id` para RUM, tal como se hizo para el Conjunto de datos restringido 1. Sin embargo, el límite es una etiqueta por tipo de telemetría. En su lugar, considere crear un Conjunto de datos restringido con _ya sea_ `application.id` o `env`, o identifique una etiqueta diferente que combine mejor estos atributos.

## Mejores prácticas {#best-practices}

### Estrategia de acceso {#access-strategy}

Antes de configurar Access Control, es importante evaluar su estrategia de acceso. Considere revisar [Reducción de riesgos relacionados con los datos][8] mientras evalúa su estrategia de acceso. Eliminar o reducir los datos innecesarios o confidenciales antes de que lleguen a Datadog reduce la necesidad de una configuración de acceso adicional.

#### Protección de datos confidenciales conocidos {#protecting-known-sensitive-data}

Si ya ha identificado qué datos deben protegerse, puede crear su configuración de Access Control solo en torno a estos datos específicos. Esto garantiza que los datos no confidenciales estén generalmente disponibles para sus usuarios, permitiéndoles colaborar y comprender los problemas o incidentes en curso.

Por ejemplo, si tiene una única aplicación que está instrumentada con Real User Monitoring (RUM) y captura entradas confidenciales de los usuarios, considere crear un conjunto de datos restringido solo para esa aplicación:
* {{< ui >}}Name dataset:{{< /ui >}} Datos restringidos de RUM
* {{< ui >}}Select data to be included in this Dataset:{{< /ui >}}
    * Tipo de telemetría: RUM
        * Filtros: `@application.id:<rum-app-id>`
* {{< ui >}}Grant access:{{< /ui >}}
    * Equipos o roles de usuarios que pueden ver estos datos de RUM

Este ejemplo de configuración protegería los datos de RUM de esta aplicación y mantendría otros datos de esta aplicación disponibles para los usuarios existentes en su organización.

#### Protección de todos los datos de un servicio {#protecting-all-data-from-a-service}

Si en su lugar busca proteger los datos de un servicio específico, puede crear su configuración de Access Control en torno a la etiqueta `service:`.

Por ejemplo, si tiene un servicio `NewService` que está instrumentado con Real User Monitoring (RUM) y captura entradas confidenciales de los usuarios, considere crear un conjunto de datos restringido solo para esa aplicación:

* {{< ui >}}Name Dataset:{{< /ui >}} Datos restringidos de NewService
* {{< ui >}}Select data to be included in this Dataset:{{< /ui >}}
    * Tipo de telemetría: RUM
        * Filtros: `@service:NewService`
    * Telemetría type: Custom Metrics
        * Filtros: `@service:NewService`
    * Tipo de telemetría: APM
        * Filtros: `@service:NewService`
    * Tipo de telemetría: Logs
        * Filtros: `@service:NewService`
* {{< ui >}}Grant access:{{< /ui >}}
    * Team que posee el servicio

Este ejemplo de configuración protege todos los datos admitidos de `NewService`.

### Equipos y roles {#teams-and-roles}

Data Access Control permite otorgar acceso a los usuarios a través de roles o equipos de Datadog, y a [agentes](#agents). Al otorgar acceso, considere su configuración de Access Control y su estrategia de acceso existentes. Si está siguiendo un enfoque basado en servicios y ya está [personalizando el catálogo][9], aproveche el modelo de propiedad del servicio utilizando Teams como parte de su configuración de Access Control.

**Nota:** Los equipos utilizados para Data Access Control deben configurarse de tal manera que agregar o eliminar usuarios solo pueda ser realizado por miembros del equipo o un administrador, no por `Anyone in the organization`.

### Agentes {#agents}

Los agentes de IA autónomos de Bits AI, como Bits AI Security Analyst, tienen su propia identidad en Datadog. No pueden ver datos en un conjunto de datos restringido a menos que les otorgue acceso. Para permitir que un agente trabaje con datos restringidos, otórguele acceso de la misma manera que a un equipo o rol: agregue al agente a los conjuntos de datos restringidos que necesite. Por ejemplo, agregue Bits AI Security Analyst a un conjunto de datos restringido para registros de seguridad, de modo que sus investigaciones puedan consultar esos registros.

Solo los agentes que admiten la configuración de acceso aparecen en el selector de acceso, bajo {{< ui >}}Agents and Automated Processes{{< /ui >}}. Otorgue a un agente [acceso sin restricciones](#unrestricted-user-groups) solo cuando necesite cada registro de un tipo de telemetría.

**Nota:** Es posible que cualquier usuario que pueda usar o interactuar con un agente vea datos de un conjunto de datos restringido si el agente los muestra. Antes de otorgar a un agente acceso a un conjunto de datos restringido, revise quién puede usar ese agente.

## Aplicación del acceso {#access-enforcement}

Los usuarios en una organización de Datadog con Data Access Control habilitado solo pueden ver los resultados de las consultas de los datos a los que tienen acceso, como en un Dashboard, en un Explorer o a través de la API. Un conjunto de datos restringido elimina el acceso a los datos definidos en el conjunto de datos restringido para los usuarios que no tienen permiso, en todas las experiencias y puntos de entrada de Datadog.

### Exploradores de datos {#data-explorers}

Al explorar Datadog con las restricciones habilitadas, los usuarios sin permisos aún pueden navegar por la lista de nombres de activos (aplicaciones o métricas), pero no pueden ver los resultados de las consultas, las etiquetas principales ni los detalles de facetas restringidos por los conjuntos de datos. Por ejemplo, consultar una métrica con datos restringidos devuelve un gráfico en blanco, lo que hace que parezca que la consulta no coincide con ningún dato.

### Dashboards y Notebooks {#dashboards-and-notebooks}

De manera similar a la exploración de datos en un explorador de datos como el RUM Explorer o el Metrics Explorer, ver datos en dashboards en una organización que tiene habilitados los conjuntos de datos restringidos solo muestra los datos a los que el usuario puede acceder. Dado que los Dashboards son objetos compartidos a los que otros pueden acceder, es posible que dos usuarios que tienen diferentes accesos vean el mismo Dashboard o Notebooks al mismo tiempo y observen datos distintos.

**Nota**: Los usuarios que visualizan [Dashboards compartidos][12] ven todos los datos de telemetría mostrados en el Dashboard de acuerdo con los permisos del creador. Revise el contenido de su dashboard antes de compartirlo para asegurarse de que no se expongan datos confidenciales o sensibles.

### APIs {#apis}

Al consultar datos a través de las APIs de Datadog con las restricciones habilitadas, los usuarios sin permisos **no** ven los resultados de las consultas que han sido restringidos por los conjuntos de datos restringidos.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/account_management/teams/
[2]: /es/account_management/rbac/?tab=datadogapplication#role-based-access-control
[3]: /es/account_management/rbac/
[4]: /es/getting_started/tagging/
[5]: /es/account_management/rbac/permissions/#access-management
[6]: https://app.datadoghq.com/organization-settings/
[7]: https://app.datadoghq.com/organization-settings/access-controls
[8]: /es/data_security/
[9]: /es/internal_developer_portal/catalog/set_up/
[11]: /es/logs/guide/logs-rbac/?tab=ui#restrict-access-to-logs
[12]: /es/dashboards/sharing/shared_dashboards/
[13]: /es/llm_observability/instrument/otel_instrumentation/
[14]: /es/llm_observability/data_governance/access_control/