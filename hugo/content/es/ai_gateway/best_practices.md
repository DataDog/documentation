---
customclass: ai-gateway-best-practices
description: Planifique, configure y opere AI Gateway con recomendaciones para identidad,
  enrutamiento, acceso, controles de gasto, agentes de codificación, observabilidad
  y captura de datos.
further_reading:
- link: /ai_gateway/getting_started/
  tag: Documentación
  text: Comience con AI Gateway
- link: /ai_gateway/troubleshooting/
  tag: Documentación
  text: Solucione problemas de AI Gateway
title: Mejores prácticas de Datadog AI Gateway
---
Utilice estas mejores prácticas operativas para planificar, configurar y ejecutar AI Gateway para desarrolladores, aplicaciones y agentes. Antes de comenzar, complete los [requisitos previos de AI Gateway][1].

## Planifique antes de conectarse {#plan-before-you-connect}

- **Asigne a cada llamador la identidad correcta.** Utilice identidades personales para los desarrolladores y una cuenta de servicio independiente para cada carga de trabajo gobernada de forma independiente. Los [tokens de acceso personal (PAT)][2] caducan en menos de un año; los [tokens de acceso de servicio (SAT)][3] pueden tener una fecha de caducidad o no tenerla. Para uso interactivo, prefiera un asistente de credenciales OAuth aprobado que actualice los tokens de acceso automáticamente. Rote los PAT y SAT mediante un proceso compatible antes de que caduquen, de acuerdo con su horario de rotación y cuando cambie la propiedad.

- **Defina un esquema de etiquetas.** Las solicitudes pueden incluir encabezados `x-dd-tag-<KEY>`, y los presupuestos, límites de tasa y vistas de gasto pueden filtrarse según ellos. Elija algunas claves específicas de la aplicación antes del lanzamiento, como `project`, `ai_agent` y una clave de centro de costos de FinOps. Mantenga los valores con baja cardinalidad y use mayúsculas y minúsculas de forma uniforme. Evite `env`, `ml_app` y las claves con el prefijo `gateway.` para los presupuestos, ya que los presupuestos no pueden importar el uso histórico de esas etiquetas.

- **Decida su postura de acceso predeterminada.** Los [valores predeterminados de la organización][4] definen a qué proveedores, modelos y reglas de enrutamiento pueden acceder todas las identidades de la organización con **AI Gateway Usage**. Mantenga estos valores predeterminados limitados a los recursos aprobados para todos y otorgue acceso adicional de forma selectiva a través de políticas de acceso. Agregar un recurso a otra política no elimina el acceso otorgado a través de los valores predeterminados de la organización. Pruebe los cambios con los llamadores afectados y la configuración de solicitud.

<div class="alert alert-tip">

**Administre la puerta de enlace como código.** Use automatización aprobada, como [Terraform][5], para versionar y revisar los cambios de configuración. Restrinja los permisos de edición de AI Gateway a la cuenta de servicio de la automatización y otórguele solo los permisos que necesita. En producción, otorgue a los usuarios humanos acceso de solo lectura a la interfaz de usuario de AI Gateway y aplique los cambios de configuración a través de código.

</div>

## Conectar proveedores {#connect-providers}

- **Elija slugs de proveedor permanentes.** El slug es parte de cada ID de modelo directo (`<PROVIDER_SLUG>/<MODEL_ID>`). No puede cambiar el slug, el tipo de proveedor ni la cuenta de integración después de la creación. Use nombres cortos y estables como `anthropic-prod` o `bedrock-us`, y haga que los clientes llamen a las reglas de enrutamiento para que no dependan de los slugs de proveedor. El enlace de la cuenta de integración es inmutable, pero puede rotar las credenciales almacenadas en esa cuenta.

- **Use nombres y etiquetas de proveedor informativos.** Identifique la cuenta, el proyecto o la cuenta de servicio detrás de cada proveedor. Use nombres y etiquetas de cuenta de integración descriptivos cuando estén disponibles, como en la integración de OpenAI, para que el destino sea reconocible.

- **Cree un proveedor por cuenta y propósito.** Separe la producción del desarrollo, las evaluaciones y la codificación. Asigne a un equipo con su propio contrato su propio proveedor. Luego puede asignar un presupuesto a cada proveedor, limitar su tasa, rotar sus credenciales y usarlo como respaldo de forma independiente.

- **Centralice las credenciales para los proveedores de cuentas de integración.** Almacene las credenciales del proveedor en las cuentas de integración de Datadog para que los emisores de llamadas se autentiquen con una credencial de Datadog sin necesidad de tener la clave del proveedor. Esto centraliza la rotación y reduce la distribución de credenciales. Los proveedores de suscripción utilizan una configuración diferente: quienes realizan las llamadas conservan sus credenciales de acceso al proveedor externo, como se describe en [Agentes de codificación](#coding-agents).

- **Personalice los precios cuando sea necesario.** AI Gateway calcula los costos a partir del uso de tokens y los precios efectivos configurados del modelo. Para tarifas negociadas, establezca el multiplicador de costo del proveedor (`0.8` significa el 80 % del precio automático) o precios personalizados por modelo, los cuales omiten el multiplicador. Asigne un precio a cada modelo cubierto por un presupuesto: los presupuestos en modo **Block** rechazan los modelos sin precio con `budget_pricing_unavailable`.

- **Elimine las referencias antes de eliminar un proveedor.** Actualice las reglas de enrutamiento, los presupuestos, los límites de tasa y las políticas de acceso que hacen referencia al proveedor antes de eliminarlo. Utilice reglas de enrutamiento en lugar de ID de modelo codificados de forma fija para reducir los cambios en el cliente.

<div class="alert alert-warning">

**Revise los términos del proveedor y el acceso a la configuración.** Su organización es responsable de revisar los términos de procesamiento de datos de los proveedores que configure. Seleccione proveedores que cumplan con los requisitos de cumplimiento y manejo de datos de su organización. Datadog recomienda aplicar la misma revisión a cada destino de respaldo antes de agregarlo a una regla de enrutamiento.

La URL base de un proveedor personalizado reside en su cuenta de integración. Cualquier persona que pueda editar esa cuenta puede cambiar a dónde se envían la clave del proveedor y las instrucciones del usuario. Restrinja la administración de integraciones y monitoree los cambios en la URL base y las nuevas cuentas de integración.

</div>

Para obtener instrucciones de configuración, consulte [Conectar proveedores][6].

## Autenticación {#authentication}

- **Otorgue solo los permisos que necesiten quienes realizan las llamadas.** Tanto el principal que realiza la llamada como los alcances de la credencial deben permitir **AI Gateway Usage** (`ai_gateway_usage`). Si AI guard evalúa las solicitudes, ambos también deben permitir **AI Guard Evaluate** (`ai_guard_evaluate`). Otorgue **AI Gateway Config Read** (`ai_gateway_config_read`) donde se necesite visibilidad de la configuración, y reserve **AI Gateway Config Write** (`ai_gateway_config_write`) para los administradores de la puerta de enlace y la automatización aprobada.

- **Revise el rol Standard antes de habilitar el acceso predeterminado.** El rol Datadog Standard incluye **AI Gateway Usage**. Los usuarios con este rol pueden consultar los modelos incluidos en la política de acceso predeterminada cuando sus credenciales también permiten ese uso.

- **Asigne a cada carga de trabajo su propia cuenta de servicio.** Utilice una cuenta de servicio independiente con los permisos mínimos necesarios para cada aplicación o agente administrado de forma independiente. Esto le da a los gastos, presupuestos y límites de tasa una identidad clara y le permite revocar una carga de trabajo sin afectar a las demás. Para una cobertura de AI guard específica para la carga de trabajo, adjunte una política a la regla de enrutamiento de la carga de trabajo. Use una asociación predeterminada de la organización para una cobertura más amplia.

- **Mantenga los tokens fuera del código, los repositorios y los registros.** Almacénelos en un administrador de secretos o en un asistente de credenciales. Para los agentes de codificación, distribuya la URL de la puerta de enlace a través de la configuración administrada o del repositorio y obtenga el token en tiempo de ejecución.

Para conocer las opciones de credenciales y los encabezados de solicitud, consulte [Autenticar solicitudes][7].

## Enrutamiento {#routing}

- **Asigne alias estables a los clientes.** Cree una regla de enrutamiento para cada clase de trabajo, como `coding-fast`, `coding-balanced` y `coding-capable`, y haga que los clientes envíen `router/<RULE_SLUG>` como modelo. La descontinuación de modelos, los cambios de precios y los problemas de disponibilidad requieren entonces editar una regla en lugar de hacer un cambio en cada cliente. Los slugs de las reglas no pueden cambiar después de su creación, así que nombre las reglas por su propósito en lugar de por el modelo.

- **Otorgue acceso cuando cree la regla.** La opción de acceso predeterminada, **Decide later**, no otorga acceso a nadie. Las llamadas devuelven `no_permitted_target` (HTTP `403`) hasta que una política de acceso incluya la regla. Elija los equipos o las cuentas de servicio durante la creación.

- **Ordene las alternativas de la más a la menos compatible.** Coloque primero el mismo modelo en otro proveedor, por ejemplo, Claude a través de Anthropic, luego Amazon Bedrock o Vertex AI. Continúe con un modelo de la misma familia y luego con uno de otra familia. Las alternativas entre familias pueden depender de la traducción de API y cambiar el estilo de salida, la llamada a herramientas y las funciones específicas del proveedor. Decida de antemano si un costo más alto, una latencia más larga o una menor calidad en la ejecución de la tarea son aceptables durante una interrupción.

- **Pruebe cada alternativa con solicitudes representativas.** Verifique la compatibilidad con herramientas, salida estructurada, imágenes, configuraciones de razonamiento y longitud de contexto antes de depender de la cadena.

- **Sepa qué activa una alternativa.** Una regla intenta el siguiente destino cuando el actual devuelve HTTP `401`, `402`, `403`, `408`, `429` o un error `5xx`. Otros errores `4xx` se devuelven a quien realizó la llamada. Los presupuestos y los límites de frecuencia se verifican por destino: un límite cuyo contexto se restringe a un modelo puede redirigir el tráfico, mientras que uno que coincide con todos los destinos devuelve HTTP `402` o `429`. Se recurre a una alternativa solo antes de que comience una respuesta. Las sesiones con estado tienen restricciones adicionales, descritas a continuación.

- **Utilice estrategias que tengan en cuenta la sesión para preservar el caché de prompts.** Los pasos Weighted y Smart eligen un destino por sesión, y el anclaje de sesiones envía los turnos posteriores al destino que atendió la sesión. Las señales de sesión incluyen `x-session-id`, el ID de sesión de un agente de codificación o una [huella digital de prompt][22]. Envíe un ID de sesión explícito cuando sea posible; las solicitudes que continúan el historial almacenado del proveedor podrían no tener una huella digital.

- **Pruebe nuevos modelos con divisiones ponderadas.** Las ponderaciones dividen las sesiones en lugar de las solicitudes. Inicie un modelo con entre el 5% y el 10% de las sesiones y compare la calidad, la latencia y el costo antes de aumentar su participación. Cambiar las ponderaciones no mueve las sesiones ancladas, por lo que las nuevas sesiones reciben el cambio. En Agent Observability, utilice las etiquetas proporcionadas por la puerta de enlace para comparar modelos. Ejecute evaluaciones de LLM-as-a-judge con los mismos criterios específicos de la tarea para ambos modelos, luego compare las puntuaciones de calidad junto con la latencia y el costo. Utilice un conjunto de datos de evaluación aprobado o una captura de contenido revisada. Los spans de gateway que solo contienen metadatos no incluyen el texto de la conversación necesario para las evaluaciones basadas en contenido.

<div class="alert alert-info">

**Las sesiones con estado permanecen con su destino.** Cuando el anclaje de sesiones está habilitado y se puede leer el registro de la sesión, las solicitudes que continúan con un estado vinculado al proveedor permanecen en el destino anclado. Si ese destino falla o un presupuesto o un límite de frecuencia lo bloquea, AI Gateway devuelve el error en lugar de recurrir a una alternativa. Los usuarios pueden esperar a que se restablezca un límite de frecuencia, solicitar un ajuste del límite o iniciar una nueva sesión que pueda seleccionar otro destino. Si AI Gateway no puede leer el registro de anclaje, el enrutamiento ordinario puede reanudarse. Consulte [Anclaje de sesiones][8].

</div>

Para obtener detalles sobre la configuración de enrutamiento y las alternativas, consulte [Enrutar solicitudes][9].

## Permisos de los modelos {#model-permissions}

- **Aplique con cuidado los cambios en la política predeterminada.** Mantenga los valores predeterminados de la organización limitados a los recursos aprobados para todos y otorgue acceso adicional de forma selectiva a través de políticas de acceso.

- **Pruebe los cambios de acceso como la entidad principal afectada.** Una llamada `<PROVIDER_SLUG>/<MODEL_ID>` y una llamada `router/<RULE_SLUG>` pueden usar diferentes políticas efectivas. Después de un cambio, envíe ambos tipos de solicitud como un usuario no administrador o una cuenta de servicio. Espere `no_permitted_target` (HTTP `403`) solo donde pretendía denegar el acceso.

- **Ponga las reglas de enrutamiento a disposición de los usuarios siempre que sea posible.** El acceso a una regla permite a quienes la utilizan acceder a sus destinos directos sin necesidad de otorgar acceso a cada modelo por separado. Puede cambiar los modelos a los que dirige una regla sin cambiar las políticas de acceso. Una regla que enruta a otra regla requiere acceso a ambas.

- **Revise los cambios en las reglas de enrutamiento como si fueran cambios en las políticas.** El acceso depende de los destinos de una regla, por lo que cambiar un destino modifica a qué pueden acceder quienes utilizan la regla. Revise los cambios de destino con el mismo rigor que los cambios de políticas.

- **Limite las configuraciones costosas en la política.** Las políticas pueden deshabilitar el modo rápido y establecer un nivel máximo de razonamiento. Úselas para bloquear las combinaciones más costosas, como el nivel de razonamiento más alto en su modelo más grande, en lugar de depender de los valores predeterminados de cada cliente.

- **Cubra cada ruta hacia un modelo.** Los modelos se identifican por proveedor y modelo, por lo que Claude a través de Anthropic y Claude a través de Amazon Bedrock son recursos separados. Controle cada par de proveedor y modelo habilitado. Restringir uno no cambia los permisos para el mismo modelo a través de Vertex AI.

Para la configuración de políticas, consulte [Controlar el acceso a modelos][10].

## Establezca presupuestos {#set-budgets}

- **Cree un presupuesto para toda la organización como medida de seguridad.** Cree un presupuesto mensual cuyo contexto sea **Everything** antes de agregar presupuestos más específicos. Cuenta todo el gasto coincidente, incluido el tráfico también cubierto por presupuestos más específicos, y detecta el tráfico que esos presupuestos omiten. Utilice **Untracked** en la página de presupuestos para encontrar el gasto no cubierto.

- **Comience en el modo Alert-only.** El tráfico continúa mientras el monitor del presupuesto alerta en el umbral de advertencia y en el límite. Alertar a los desarrolladores cuando exceden los umbrales configurados puede ayudar a reducir el gasto en codificación. Vea [cómo Datadog optimiza el uso de IA][11].

- **Cambie al modo Block con umbrales basados en el uso observado.** Después de un período representativo en **Alert-only**, revise el uso antes de elegir un límite. Elija límites a partir del gasto observado para cargas de trabajo y períodos contables comparables, con margen para los picos esperados. En el modo **Block**, los clientes reciben HTTP `402` cuando los presupuestos coincidentes bloquean todos los destinos.

- **Cuente el uso existente al agregar un presupuesto a mitad del período.** Seleccione **Track existing usage for current period** y verifique el gasto inicial después de guardar. De lo contrario, el contador comienza en cero y la primera ventana puede permitir más gasto del previsto.

- **Agregue un presupuesto diario además del presupuesto mensual.** Las ventanas presupuestarias siguen los días, semanas o meses del calendario en UTC. Agregue un presupuesto diario en el mismo contexto para reducir el riesgo de gastar la asignación mensual en un solo día.

- **Utilice alternativas más económicas donde las sesiones puedan cambiar de destino.** Combine un presupuesto de **Block** en un modelo o proveedor costoso con una regla de enrutamiento que contenga una alternativa más económica. Defina el contexto del presupuesto para que tampoco bloquee ese destino. Las sesiones nuevas y las solicitudes sin anclaje de sesiones con estado pueden recurrir a la alternativa cuando el destino costoso alcanza su límite. Las sesiones con estado ya ancladas reciben el error de presupuesto y necesitan un ajuste del límite o una sesión nueva. Mantenga un presupuesto general que cubra todos los destinos.

- **Envíe alertas a las personas que puedan actuar.** El monitor de cada presupuesto notifica a su creador de forma predeterminada. Agregue el canal de notificación o el identificador de guardia del equipo propietario. Establezca un umbral de advertencia, como el 80%, que deje tiempo para actuar antes del límite estricto.

- **Seleccione un equipo para la atribución y los límites.** Sin `x-ai-gateway-team`, las solicitudes de los usuarios pueden contabilizarse en los presupuestos y límites de frecuencia coincidentes para cada equipo al que pertenezca directamente el usuario. Envíe el slug de un equipo autorizado en el encabezado para seleccionar ese equipo. Los controles de usuario y organización coincidentes siguen aplicándose.

- **Publique un proceso para solicitar un ajuste de límite.** Decida quién puede aumentar los límites y cómo solicitan cambios los usuarios. Puede aumentar una asignación o restablecer el gasto del período activo sin cambiar los períodos futuros.

- **Trate el gasto en dólares como una estimación.** AI Gateway calcula el gasto a partir de los recuentos de tokens y los precios a medida que se completan las solicitudes. Los totales pueden diferir de las facturas y las solicitudes simultáneas pueden exceder un límite. Deje un margen, concilie mensualmente con su factura o Cloud Cost Management y utilice límites de gasto impuestos por el proveedor, cuando estén disponibles, como medida de seguridad adicional.

<div class="alert alert-warning">

**Utilice dimensiones confiables para los controles impuestos.** Quienes envían las solicitudes establecen sus propias etiquetas de solicitud y pueden cambiarlas. Base los límites impuestos en usuarios, equipos, cuentas de servicio, modelos o proveedores, y utilice presupuestos de etiquetas para la atribución y los límites cooperativos. Base también las anulaciones de la captura de datos en dimensiones confiables. Si utiliza etiquetas para estos controles, exija la propiedad de las claves relevantes fuera de la configuración controlada por el emisor.

</div>

<div class="alert alert-info">

**Las asignaciones de plantilla se aplican a cada contador.** Asigne a cada usuario o modelo un contador independiente, como $100 por mes para cada uno, sin crear presupuestos separados. El monto se aplica por contador: $100 para cada uno de los 50 usuarios permite un total de hasta $5.000. Las solicitudes que no incluyen la dimensión utilizada para separar los contadores no coinciden con la plantilla, por lo que debe mantener un presupuesto para toda la organización.

</div>

Para conocer los alcances de presupuesto, las plantillas y los ajustes de período activo, consulte [Establecer presupuestos][12].

## Límites de tasa {#rate-limits}

- **Comience en el modo Alert.** Las reglas nuevas tienen como valor predeterminado **Alert**, que cuenta las solicitudes que se limitarían sin rechazarlas. Revise la actividad de **Would limit** durante un período representativo y, luego, cambie a **Enforce**, que devuelve HTTP `429` con `gateway_rate_limit` cuando no hay una alternativa disponible.

- **Dimensione los límites según el tráfico observado.** Base cada límite en el tráfico que cubre y deje margen para los picos. Los cambios se aplican en segundos, así que haga más estrictos los límites gradualmente.

- **Deje margen por debajo de las cuotas del proveedor.** Establezca los límites de la puerta de enlace en función de las cuotas del proveedor compartidas por la cuenta subyacente, incluido el tráfico fuera de la puerta de enlace. Los límites más bajos en la puerta de enlace pueden reducir la limitación del tráfico por parte del proveedor, pero las diferencias en la forma de contabilizar las solicitudes y las solicitudes simultáneas impiden evitarla por completo.

- **Otorgue asignaciones independientes a los usuarios y Agents que consumen muchos recursos.** Una regla de equipo con asignación compartida distribuye esa asignación entre el tráfico coincidente del equipo. Utilice una plantilla con contadores por usuario cuando cada miembro necesite una asignación independiente.

- **Utilice límites con alcance de destino para redirigir el exceso de tráfico a un segundo proveedor.** En una regla de enrutamiento, un límite aplicado a un solo destino puede hacer que las solicitudes recurran al siguiente destino. Un límite a nivel de toda la organización se aplica a todos los destinos. Las sesiones ancladas con estado conservan su destino, como se describe en [Enrutamiento](#routing).

- **Comprenda cómo se contabiliza el uso sujeto a los límites.** Los límites por minuto utilizan una ventana móvil de 60 segundos, y las solicitudes cuentan para cada regla coincidente. Los tokens cuentan cuando se completa una respuesta, por lo que las solicitudes simultáneas pueden exceder un límite de tokens antes de que se aplique la restricción. La coincidencia de equipos sigue el comportamiento de selección descrito en [Establecer presupuestos](#set-budgets). Una organización puede tener hasta 100 reglas activas.

- **Utilice límites de tasa para controlar el ritmo del tráfico y presupuestos para limitar los totales.** Los límites de tasa restringen los bucles descontrolados durante una ventana móvil, mientras que los presupuestos limitan el gasto durante un día, una semana o un mes. Utilice ambos para cargas de trabajo que necesiten control sobre el tráfico y el gasto total.

<div class="alert alert-warning">

**Los controles de gasto pueden fallar en modo abierto.** Si AI Gateway no puede verificar un presupuesto o un límite de tasa, puede permitir que la solicitud continúe. La selección explícita de equipos y las comprobaciones de políticas de acceso fallan en modo cerrado. La búsqueda automática de pertenencia a un equipo puede fallar en modo abierto, lo que permite que las solicitudes continúen sin atribución a un equipo o sin que se les apliquen los presupuestos y límites de tasa correspondientes del equipo. Se siguen comprobando otros controles de coincidencia. Trate los presupuestos y límites de tasa de la puerta de enlace como medidas de control operativo y utilice los límites de gasto impuestos por el proveedor, cuando estén disponibles, como protección adicional.

</div>

Para la configuración de reglas y encabezados de respuesta, consulte [Set rate limits][13].

<!-- vale Datadog.headings = NO -->
## Agentes de codificación {#coding-agents}
<!-- vale Datadog.headings = YES -->

- **Distribuya la configuración de forma centralizada.** Envíe la URL base, los encabezados y el asistente de credenciales a través de la configuración administrada o una herramienta de administración de dispositivos móviles (MDM), como Jamf o Intune. La administración central le permite actualizar o revertir la configuración entre los desarrolladores.

- **Distribuya la URL y obtenga la credencial en tiempo de ejecución.** Mantenga los tokens fuera de la configuración compartida de Agent, incluido el `.claude/settings.json` de un proyecto. Para el tráfico financiado por la organización, utilice un asistente de credenciales aprobado, como `apiKeyHelper` de Claude Code, para recuperar las credenciales en tiempo de ejecución. El tráfico de suscripción requiere la configuración de inicio de sesión por separado que se describe a continuación.

- **Envíe encabezados de enrutamiento desde la configuración.** Establezca `x-ai-gateway-provider` o un modelo `router/<RULE_SLUG>`. Al seleccionar un equipo, establezca también `x-ai-gateway-team`. Utilice la configuración de encabezado del cliente, como `ANTHROPIC_CUSTOM_HEADERS` para Claude Code o `http_headers` para Codex, para que las solicitudes se resuelvan sin que los usuarios ingresen un prefijo de proveedor.

- **Permita los modelos que Agent de codificación utiliza en segundo plano.** Claude Code utiliza un modelo pequeño de clase Haiku para tareas en segundo plano, como los títulos de las sesiones, y los subagentes pueden usar un modelo diferente al seleccionado por el usuario. Otorgue acceso a esos modelos o configure un modelo aprobado en la configuración de modelos del cliente, como `ANTHROPIC_DEFAULT_HAIKU_MODEL`.

- **Muestre a los usuarios solo los modelos que pueden utilizar.** Utilice la configuración de lista de modelos del cliente para exponer los modelos aprobados para cada usuario o equipo. Verifique el formato de catálogo del cliente: una respuesta de listado de modelos de AI Gateway no es un catálogo de modelos de Codex. Consulte [Configure Codex][14].

- **Conserve el caché de prompts y controle el costo de la sesión.** Evite cambios de enrutamiento y alternativas que muevan una sesión entre proveedores. Limite el esfuerzo de razonamiento y deshabilite el modo rápido en las políticas de acceso para los grupos que no los necesiten.

- **Pruebe cada superficie de cliente antes del lanzamiento.** Algunas funciones requieren una identidad directa del proveedor y pueden dejar de funcionar u omitir la puerta de enlace cuando un cliente utiliza credenciales de la puerta de enlace. Para Claude Code, Remote Control y el dictado por voz no están disponibles con una credencial de puerta de enlace, y las sesiones de Slack y en la nube no utilizan la puerta de enlace. Haga un inventario de las aplicaciones de escritorio, los sistemas operativos, las sesiones remotas y otras funciones que utilizan los desarrolladores; luego verifique que cada una dirija el tráfico como se espera.

- **Conserve el inicio de sesión del proveedor para los proveedores de suscripción.** Mantenga la credencial de suscripción del proveedor del usuario en `Authorization` y envíe el PAT de Datadog en `dd-application-key`. Siga la [configuración de suscripción para su Agent de codificación][15] para que se proporcionen ambas credenciales y la actualización del token del proveedor continúe funcionando. Los asistentes de credenciales para el uso financiado mediante API pueden anular el inicio de sesión del proveedor; no aplique esa configuración al tráfico de suscripción.

- **Mantenga un perfil de proveedor directo temporal durante la migración.** Ofrezca a los desarrolladores una forma de utilizar el proveedor directamente mientras migran a la puerta de enlace. Pídales que informen cada uso y luego elimine esa ruta cuando bloquee la salida directa.

<div class="alert alert-info">

**Utilice límites de solicitud y de token para el tráfico de suscripción.** El tráfico de suscripción está excluido de los presupuestos en dólares de la puerta de enlace. Utilice límites de solicitud y de token con atribución, confirme que los proveedores de suscripción estén habilitados para su organización y verifique las cuotas y los términos de facturación del plan del proveedor.

</div>

Para la configuración del cliente, consulte [Connect Applications][16].

<!-- vale Datadog.headings = NO -->
## Aplicaciones y Agents {#applications-and-agents}
<!-- vale Datadog.headings = YES -->

- **Especifique el proveedor o la regla en cada llamada.** Envíe `<PROVIDER_SLUG>/<MODEL_ID>` o `router/<RULE_SLUG>` como modelo, o configure `x-ai-gateway-provider`. Un nombre de modelo sin prefijo ni selección de proveedor falla con `model_not_found`.

- **Etiquete cada solicitud con su aplicación.** Envíe `x-dd-tag-ml_app: <APPLICATION_NAME>` para que los spans de la puerta de enlace utilicen el nombre de la aplicación en Agent Observability en lugar del `datadog-ai-gateway` predeterminado. Agregue las otras etiquetas de su esquema al mismo tiempo. Un nombre de aplicación propagado desde Agent Observability también puede reemplazar al predeterminado; un `x-dd-tag-ml_app` explícito tiene prioridad.

- **Elija dónde se ejecuta la instrumentación de LLM.** Si la aplicación ya instrumenta llamadas de LLM, decida si desea conservar tanto los tramos del cliente como los de la puerta de enlace. Para evitar la instrumentación de LLM duplicada, deshabilite la instrumentación del cliente superpuesta para las llamadas enrutadas por la puerta de enlace mientras conserva el rastreo de la aplicación. Si conserva ambos, propague el contexto de rastreo de Datadog para conectar los tramos en un solo rastreo. La propagación correlaciona los tramos; no los desduplica. Configure los informes de uso y costo para evitar contar una llamada dos veces.

- **Transmita solicitudes de larga duración.** Las llamadas sin transmisión en tiempo real están sujetas a los plazos de la puerta de enlace y de la infraestructura. Configure los tiempos de espera del cliente para la operación completa, incluidos los reintentos y el mecanismo de respaldo.

- **Maneje las transmisiones interrumpidas.** Los eventos de red o de infraestructura pueden interrumpir las transmisiones largas. Haga que los llamadores reintenten las solicitudes interrumpidas cuando sea apropiado y mantenga el trabajo idempotente siempre que sea posible.

- **Registre el código de error de la puerta de enlace y el ID de la regla.** Registre `X-Ai-Gateway-Error-Code` y, para los límites de frecuencia, `X-Ai-Gateway-Ratelimit-Id`. Estos identifican las fallas de la puerta de enlace y la regla que limitó una solicitud. Los errores generados por la puerta de enlace antes de que comience la respuesta incluyen el encabezado de código de error, excepto en el caso de fallas de autenticación. Las respuestas de error del proveedor que se transmiten sin cambios no incluyen este encabezado. Las fallas de transmisión pueden llegar como eventos de error dentro de una respuesta HTTP `200`. Inspeccione los errores de flujo y los eventos de finalización junto con el estado y los encabezados HTTP.

- **Utilice Bits Chat para ayudar en la resolución de problemas.** Haga preguntas sobre la telemetría de Datadog a la que puede acceder. Incluya la regla de enrutamiento, el modelo o proveedor, el rango de tiempo y el código de error de la puerta de enlace. Siga los enlaces a los datos subyacentes para verificar los hallazgos.

Para la correlación y el diagnóstico, consulte [Observar la actividad de AI Gateway][17] y [Códigos de error de AI Gateway][18].

## Captura de datos, seguridad y cumplimiento {#data-capture-security-and-compliance}

<div class="alert alert-warning">

**Restrinja el acceso al contenido capturado.** La configuración de captura de datos controla lo que registra AI Gateway; no restringe quién puede leerlo. Los usuarios con acceso a las trazas de Agent Observability pueden leer las solicitudes y respuestas capturadas a menos que se aplique una restricción de Data Access Control correspondiente. Configure y verifique las restricciones de acceso para esos tramos antes de habilitar Full capture para cargas de trabajo sensibles.

</div>

- **Establezca Metadata only como valor predeterminado y restrinja los cambios en la captura.** Establezca el valor predeterminado de captura de datos de la organización en **Metadata only** y, luego, habilite **Full capture** para cargas de trabajo revisadas con filtros de usuario, equipo seleccionado explícitamente, modelo, proveedor o etiqueta personalizada. Cada filtro seleccionado debe coincidir. Cuando coinciden varias anulaciones, prevalece **Metadata only**. Restrinja `ai_gateway_config_write` y el permiso **Edit** de cada anulación a los propietarios aprobados. Para la captura completa, utilice [Data Access Control][19] para restringir la visibilidad de los tramos capturados.

- **Utilice Audit Trail para revisar los cambios de configuración.** Los detalles del evento varían según la operación; no asuma que cada evento incluye valores completos de antes y después. Utilice los tramos de la puerta de enlace en Agent Observability para investigar llamadas de inferencia individuales. Distinga la identidad del llamador autenticado de los nombres de la aplicación y las etiquetas personalizadas proporcionadas por el llamador.

Para la configuración de captura y los permisos, consulte [Security y captura de datos][20]. Para la auditoría de configuración, consulte [Audit Trail][21].

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/ai_gateway/getting_started/#prerequisites
[2]: /es/account_management/personal-access-tokens/
[3]: /es/account_management/service-access-tokens/
[4]: /es/ai_gateway/access_control/#default-policy
[5]: https://registry.terraform.io/providers/DataDog/datadog/latest/docs/resources/ai_gateway_routing_rule
[6]: /es/ai_gateway/providers/
[7]: /es/ai_gateway/applications/#authenticate-requests
[8]: /es/ai_gateway/routing/#session-pinning
[9]: /es/ai_gateway/routing/
[10]: /es/ai_gateway/access_control/
[11]: https://www.datadoghq.com/blog/how-datadog-saves-money-by-optimizing-ai-usage/#creating-automated-ai-cost-alerts-and-spending-guardrails-with-datadog
[12]: /es/ai_gateway/spend_controls/#set-budgets
[13]: /es/ai_gateway/spend_controls/#set-rate-limits
[14]: /es/ai_gateway/applications/#configure-codex
[15]: /es/ai_gateway/providers/#use-subscription-providers
[16]: /es/ai_gateway/applications/
[17]: /es/ai_gateway/observability/
[18]: /es/ai_gateway/troubleshooting/#error-codes
[19]: /es/ai_gateway/security/#restrict-who-can-view-captured-content
[20]: /es/ai_gateway/security/#configure-data-capture
[21]: /es/account_management/audit_trail/
[22]: /es/ai_gateway/routing/#prompt-fingerprints