---
description: 'Comprenda cómo Datadog instrumenta instancias de Amazon EC2, funciones
  de AWS Lambda y clústeres de Amazon EKS a través de la integración con AWS: los
  recursos creados, el mecanismo de instrumentación, el modelo de seguridad y cómo
  Datadog mantiene la instrumentación.'
further_reading:
- link: https://docs.datadoghq.com/integrations/guide/aws-agent-installation/
  tag: Documentación
  text: Instale la instrumentación de Datadog a través de la integración con AWS
- link: https://docs.datadoghq.com/integrations/amazon_web_services/
  tag: Documentación
  text: Integración de AWS
- link: https://docs.datadoghq.com/agent/fleet_automation/
  tag: Documentación
  text: Fleet Automation
- link: https://docs.datadoghq.com/account_management/workload_identity_federation/
  tag: Documentación
  text: Federación de identidad de carga de trabajo
title: Cómo funciona la instrumentación de Datadog a través de la integración con
  AWS
---
Esta página explica cómo Datadog instrumenta y mantiene las cargas de trabajo de AWS a través de la integración con AWS. Para obtener instrucciones de configuración y los permisos que Datadog requiere, consulte [Instalar la instrumentación de Datadog a través de la integración con AWS][1].

Esta página cubre instancias de Amazon EC2, funciones de AWS Lambda y clústeres de Amazon EKS.

Datadog también ofrece [instrumentación remota][4] para funciones de AWS Lambda. La instrumentación remota implementa una función instrumentadora en su propia cuenta en lugar de realizar los cambios desde Datadog. Para obtener una comparación entre ambas opciones, consulte [Elegir entre la integración con AWS y la instrumentación remota][6] en la guía de configuración.

## Recursos de AWS que crea Datadog {#aws-resources-that-datadog-creates}

### Creado una vez, por la pila de CloudFormation {#created-once-by-the-cloudformation-stack}

La plantilla de CloudFormation que usted inicia crea los siguientes recursos una sola vez, en una única pila:

| Recurso | Nombre | Propósito |
|---|---|---|
| Conexión de EventBridge | `datadog-agent-resource-update-intake-connection` | Almacena sus claves de aplicación y Datadog API para que los eventos puedan enviarse a Datadog |
| Destino de API de EventBridge | `datadog-agent-resource-update-intake-destination` | Envía eventos de cambio de recursos a Datadog |
| Regla de EventBridge | `datadog-agent-resource-update-rule-ec2` | Notifica a Datadog cuando una instancia cubierta cambia. Creado cuando selecciona la carga de trabajo de EC2 |
| Regla de EventBridge | `datadog-agent-resource-update-rule-lambda` | Notifica a Datadog cuando una función cubierta cambia. Creado cuando selecciona la carga de trabajo de Lambda |
| Regla de EventBridge | `datadog-agent-resource-update-rule-eks` | Notifica a Datadog cuando un clúster cambia. Creado cuando selecciona la carga de trabajo de EKS |
| Rol de IAM | con nombre automático | Permite que EventBridge envíe eventos al destino de API `datadog-agent-resource-update-intake-destination` |
| Rol de IAM | `datadog-eventbridge-cross-region-role` | Permite que otras regiones reenvíen eventos a su región principal |

La pila también adjunta los permisos de IAM para las cargas de trabajo que seleccionó a su rol de integración con AWS. Si selecciona solo la carga de trabajo de Lambda, la pila no otorga permisos de EC2 ni de EKS.

Cuando selecciona EKS, la pila también crea:

| Recurso | Nombre | Propósito |
|---|---|---|
| Función de Lambda de suscripción a AWS Marketplace y rol de ejecución de IAM | con nombre automático | Acepta el acuerdo único a nivel de cuenta para el add-on de Datadog Operator para EKS |
| Límite de permisos de IAM | `datadog-instrumenter-eks-ascp-boundary` bajo `/datadog/instrumenter-boundaries/` | Limita los permisos disponibles para el rol de sincronización de credenciales por clúster |

### Creado según sea necesario, para instancias de EC2 {#created-as-needed-for-ec2-instances}

| Recurso | Nombre | Propósito |
|---|---|---|
| Documento de Systems Manager | `datadog-ec2-instrumenter` | El script de instalación y desinstalación. Un documento por cuenta. |
| Secreto de Secrets Manager | `/datadog/ec2-instrumenter/<ACCOUNT_ID>/<INSTANCE_ID>` | Almacena la clave de API de Datadog para que la instancia pueda obtenerla por sí misma. Cifrado con la clave predeterminada administrada por AWS. |
| Rol de IAM y perfil de instancia | `datadog-ssm-<INSTANCE_ID>` y `datadog-ssm-profile-<INSTANCE_ID>` | Creados solo cuando la instancia no tiene un perfil de instancia, bajo la ruta de IAM `/datadog-ec2-instrumenter/` para que sean identificables. Recibe la `AmazonSSMManagedInstanceCore` política administrada por AWS para que Systems Manager pueda acceder a la instancia. |
| Política de IAM en línea | `datadog-ec2-instrumenter-secrets` | Agregada al rol de la instancia. Otorga acceso de solo lectura a los secretos bajo `/datadog/ec2-instrumenter/`. |
| Reglas de EventBridge en sus otras regiones | Mismos nombres que los recursos de la región principal | Reenvían eventos de cambio a su región principal. |

Datadog no crea buckets de S3, buses de eventos, grupos de registros o parámetros de SSM, y no etiqueta sus instancias.

### No se crean recursos adicionales para funciones de AWS Lambda {#no-additional-resources-created-for-lambda-functions}

Aparte de la regla de EventBridge de Lambda que crea la pila de CloudFormation, Datadog no crea recursos de AWS para la instrumentación de Lambda. El único otro cambio es en la configuración de las funciones que cubre su regla. Datadog no crea secretos, roles de IAM ni documentos de SSM para Lambda, y no etiqueta sus funciones.

### Creado según sea necesario, para clústeres de EKS {#created-as-needed-for-eks-clusters}

Datadog crea los siguientes recursos de AWS durante la instrumentación:

| Recurso | Nombre | Propósito |
|---|---|---|
| Add-on de EKS | `datadog_operator` | Ejecuta Datadog Operator, que crea y mantiene los recursos del Agent dentro del clúster |
| Add-ons de EKS | `aws-secrets-store-csi-driver-provider` y `eks-pod-identity-agent` | Sincronizan las credenciales de Datadog desde AWS Secrets Manager hacia el clúster. Datadog crea estos add-ons solo cuando no están presentes |
| Secret de Secrets Manager | `/datadog/eks-instrumenter/<ACCOUNT_ID>/<CLUSTER_NAME>` | Contiene la clave de API de Datadog para el clúster |
| Secret de Secrets Manager | `/datadog/eks-instrumenter/<ACCOUNT_ID>/<CLUSTER_NAME>/service-access-token` | Contiene el Service Access Token de Datadog específico del clúster |
| Rol de IAM y política en línea | `dd-eks-ascp-sync-<CLUSTER_NAME>-<HASH>` y `dd-eks-instrumenter-ascp-sync-policy` | Permiten que la cuenta de servicio de sincronización de credenciales lea solo los dos secretos específicos del clúster |
| Asociación de EKS Pod Identity | `datadog-agent/datadog-ascp-sync` | Asocia la cuenta de servicio de sincronización de credenciales con su rol de IAM de alcance limitado |

Datadog crea o reutiliza una cuenta de servicio **Datadog EKS Instrumenter** en su organización de Datadog y crea un Service Access Token específico del clúster con solo el permiso **Remote Configuration Read**. Este flujo de trabajo no crea una clave de aplicación de Datadog.

El add-on Datadog Operator y sus componentes de sincronización de credenciales administran los siguientes recursos de Kubernetes dentro del clúster:

| Recurso | Nombre | Propósito |
|---|---|---|
| Kubernetes Secret | `datadog-agent/datadog-managed-secret` | Hace que la clave de API y el Service Access Token estén disponibles dentro del clúster |
| `DatadogAgent` recurso personalizado | `datadog-agent/datadog-agent` | Define la configuración del Agent que mantiene el Datadog Operator |

## Cómo funciona la instrumentación {#how-instrumentation-works}

Después de guardar una regla de instrumentación, Datadog evalúa la consulta que definió en su cuenta para determinar los recursos cubiertos, luego ejecuta la siguiente secuencia en cada uno. Para conocer los requisitos previos, incluidas las plataformas y los tiempos de ejecución compatibles, consulte [Prerequisites][2] en la guía de configuración.

### En Amazon EC2 {#on-amazon-ec2}

1. Datadog verifica que cada instancia cubierta esté en ejecución, en una plataforma compatible y que sea accesible mediante AWS Systems Manager.
2. Cuando una instancia no tiene un perfil de instancia de IAM, Datadog crea uno para que Systems Manager pueda acceder a ella. Cuando una instancia ya tiene uno, Datadog agrega la política de SSM y la política de lectura de secretos con alcance al rol existente.
3. Datadog verifica si ya hay un Datadog Agent presente. Cuando hay un Datadog Agent presente que Datadog no instaló, Datadog se detiene y deja la instancia intacta.
4. Datadog llama a `ssm:SendCommand`, una instancia a la vez, ejecutando el documento `datadog-ec2-instrumenter`.
5. En la instancia, el documento obtiene la clave de API de Secrets Manager utilizando el propio rol de IAM de la instancia. Luego, ejecuta el instalador estándar del Datadog Agent (`install_script_agent7.sh` en Linux, o el MSI estándar en Windows) con la recopilación de registros y la instrumentación de servidor de APM habilitadas.

Datadog no reinicia sus instancias. El único servicio que Datadog toca es el propio Datadog Agent, el cual se inicia al instalarse y se detiene al desinstalarse. Sus aplicaciones y otros servicios no se ven afectados.

### En AWS Lambda {#on-aws-lambda}

La instrumentación de Lambda se ejecuta completamente desde Datadog. Datadog no implementa ningún cómputo, como una función de instrumentación, en su cuenta para instrumentar sus funciones.

1. Datadog lee la configuración y las etiquetas actuales de la función, y verifica que cumpla con los [Lambda prerequisites][3].
2. Datadog verifica si la función ya está instrumentada. Datadog omite una función que contiene capas de Datadog, un controlador de Datadog o variables de entorno de Datadog que Datadog no aplicó. Datadog también omite una función administrada por [remote instrumentation][4] e informa cuál de las dos razones aplica.
3. Datadog utiliza las versiones de las layers especificadas en la regla de instrumentación para identificar las layers correspondientes según el runtime, la arquitectura, la región y la partición de AWS de la función.
4. Datadog calcula la configuración deseada completa y registra exactamente lo que está a punto de cambiar, antes de cambiar nada.
5. Datadog autoriza al rol de ejecución de la función a enviar telemetría a su organización de Datadog. Consulte la sección [Cómo se autentica la telemetría de Lambda](#how-lambda-telemetry-is-authenticated).
6. Datadog llama a `lambda:UpdateFunctionConfiguration` una vez, enviando la lista completa y el mapa de entorno. Datadog marca el cambio como aplicado solo después de que AWS informa el éxito.

Una actualización de Lambda es una operación de tipo reemplazo: la lista de capas enviada y el mapa de entorno se convierten en la nueva configuración. Por lo tanto, Datadog calcula el estado deseado completo en lugar de añadirlo, lo que preserva sus capas y variables de entorno existentes. La actualización lleva el ID de revisión de la función, por lo que un cambio realizado en su cuenta entre la lectura y la escritura de Datadog hace que la actualización falle en lugar de sobrescribir el cambio.

#### Lo que Datadog cambia en una función {#what-datadog-changes-on-a-function}

| Cambio | Se aplica a |
|---|---|
| Agrega la capa de extensión de Datadog (`Datadog-Extension` o `Datadog-Extension-ARM`) | Todos los tiempos de ejecución compatibles |
| Agrega la capa de rastreo de Datadog correspondiente | Node.js, Python, Ruby, Java y .NET |
| Establece `DD_SITE` y `DD_ORG_UUID` | Todos los tiempos de ejecución compatibles |
| Establece `DD_TRACE_ENABLED` y `DD_SERVERLESS_LOGS_ENABLED` en `true` o `false` para que coincidan con las opciones de APM y Logs de la regla de instrumentación, sobrescribiendo los valores existentes | Todos los runtimes compatibles |
| Redirige el controlador al controlador de Datadog y mueve el original a `DD_LAMBDA_HANDLER` | Node.js y Python |
| Establece `AWS_LAMBDA_EXEC_WRAPPER` en `/opt/datadog_wrapper` | Java y .NET |

La regla de instrumentación tiene prioridad para `DD_TRACE_ENABLED` y `DD_SERVERLESS_LOGS_ENABLED`: cuando se cambia cualquiera de ellos en una función cubierta, Datadog lo restablece para que coincida con la regla. Al desinstalar, Datadog restaura el valor original de cada variable o lo elimina si la función no lo había establecido antes de la instrumentación.

Datadog no cambia el código de la función, el tamaño de la memoria, el tiempo de espera, la configuración de VPC, la concurrencia ni ninguna otra configuración de la función.

### En Amazon EKS {#on-amazon-eks}

1. Datadog confirma que el clúster es elegible y que el rol de integración de AWS tiene los permisos necesarios.
2. Datadog aprovisiona el Service Access Token e instala o reutiliza los add-ons AWS Secrets Store CSI Driver Provider y EKS Pod Identity Agent. Datadog también prepara los secretos específicos del clúster, el rol de IAM y la asociación de Pod Identity utilizados para la sincronización de credenciales.
3. Datadog crea el add-on Datadog Operator EKS en el espacio de nombres `datadog-agent`. La sincronización de credenciales hace que la clave de API y el Service Access Token estén disponibles en el Kubernetes Secret `datadog-managed-secret`.
4. Datadog actualiza la configuración del add-on para solicitar la instalación del Agent. El Operator crea el recurso `DatadogAgent` y sus recursos dependientes dentro del clúster.
5. El Operator informa el resultado de la operación de ciclo de vida solicitada a Datadog. Datadog reconoce ese resultado en la configuración del complemento antes de marcar la instrumentación como activa.

### Recursos que Datadog excluye {#resources-that-datadog-excludes}

En EC2, Datadog excluye:

- Instancias que no se están ejecutando
- Nodos de trabajo de EKS
- Instancias de contenedor de ECS
- Instancias que ya tienen un Datadog Agent instalado que no fue instalado por Datadog

En Lambda, Datadog excluye:

- Funciones de imagen de contenedor y funciones en un tiempo de ejecución o arquitectura no compatibles
- Funciones fuera de la partición `aws` comercial
- Réplicas de Lambda@Edge y las funciones que replican
- Funciones ya instrumentadas por usted o mediante instrumentación remota
- Funciones que ya establecen `AWS_LAMBDA_EXEC_WRAPPER` en un envoltorio que no es de Datadog
- Funciones donde agregar las capas de Datadog excedería el límite de cinco capas de AWS

En EKS, Datadog excluye:

- Clústeres fuera de la partición comercial `aws`
- Clústeres que ejecutan versiones de Kubernetes anteriores a la 1.27
- Clústeres con perfiles de EKS Fargate
- Clústeres con un add-on `datadog_operator` existente que Datadog no instaló

Si un clúster seleccionado se encuentra en el estado `CREATING`, `PENDING` o `UPDATING`, Datadog pospone la instrumentación y programa otro intento para una reconciliación posterior. Para conocer las configuraciones de nodos admitidas y otros requisitos del clúster, consulte [Requisitos previos][2] en la guía de configuración.

## Security, auditoría y control de cambios {#security-auditing-and-change-control}

### Cómo obtiene acceso Datadog {#how-datadog-gets-access}

Datadog utiliza el mismo rol IAM entre cuentas que la integración de AWS, autenticado con un ID externo. Datadog recibe credenciales temporales de corta duración, y cada tipo de trabajo (leer EC2, administrar IAM, enviar comandos, actualizar funciones) utiliza una sesión de credenciales con alcance específico en lugar de una sesión amplia. Datadog no almacena ninguna clave de AWS de larga duración.

Para EKS, los permisos adicionales permiten a Datadog inspeccionar clústeres y administrar los add-ons de EKS, los secretos, el rol de IAM y la asociación de Pod Identity utilizados para la instrumentación. Datadog utiliza las API de AWS, no la API de Kubernetes, y no requiere ni almacena credenciales de Kubernetes. El Operator crea y elimina los recursos administrados dentro del clúster.

### Auditoría de las acciones de Datadog {#auditing-datadogs-actions}

Las llamadas a la API de AWS de Datadog aparecen en AWS CloudTrail. Los recursos creados para EC2 son identificables por nombre: los recursos tienen el prefijo `datadog-`, los secretos se almacenan bajo `/datadog/ec2-instrumenter/` y los roles IAM utilizan la ruta inmutable `/datadog-ec2-instrumenter/`. Debido a que una ruta IAM no se puede editar después de su creación, la ruta no puede cambiarse silenciosamente. Los resultados de los comandos en la instancia aparecen en el historial de Systems Manager Run Command. Los cambios en la configuración de Lambda aparecen como eventos `UpdateFunctionConfiguration` atribuidos a su rol de integración de AWS.

Los cambios en el add-on de EKS aparecen como eventos `CreateAddon`, `UpdateAddon` y `DeleteAddon` atribuidos a su rol de integración de AWS. Los cambios en la asociación de Pod Identity aparecen como eventos `CreatePodIdentityAssociation` y `DeletePodIdentityAssociation`. Los recursos de EKS son identificables por sus nombres y etiquetas: los secretos usan el prefijo `/datadog/eks-instrumenter/`, el rol de sincronización de credenciales usa el prefijo `dd-eks-ascp-sync-` y el add-on de Datadog Operator incluye etiquetas que identifican la instrumentación y el clúster.

### Cómo se maneja la clave de API en EC2 {#how-the-api-key-is-handled-on-ec2}

La clave de API se almacena en su propio Secrets Manager, cifrada en reposo. Solo se pasa el Amazon Resource Name (ARN) del secreto en el comando SSM; la clave en sí nunca aparece en los parámetros del comando ni en CloudTrail. La instancia lee el secreto con su propio rol de IAM, restringido a una sola ruta. Datadog almacena internamente solo una referencia a la clave, no la clave en sí.

### Cómo se autentica la telemetría de Lambda {#how-lambda-telemetry-is-authenticated}

La instrumentación de Lambda no almacena ninguna credencial de Datadog en su cuenta. La extensión de Datadog se autentica con la identidad de ejecución de AWS de la función a través de [Workload Identity Federation][5], utilizando los valores `DD_ORG_UUID` y `DD_SITE` que Datadog establece en la función. No se escribe ninguna clave de API de Datadog, ARN secreto o clave cifrada con KMS en la configuración de la función.

Para que esa autenticación tenga éxito, Datadog autoriza al rol de ejecución de la función a enviar telemetría a su organización de Datadog. Datadog configura esta autorización antes de actualizar una función y coincide exactamente con el rol de ejecución, en lugar de hacerlo mediante un patrón más amplio.

Debido a que un solo rol de ejecución a menudo se comparte entre funciones, Datadog crea estas autorizaciones pero no las elimina al desinstalar. Eliminar la autorización para un rol compartido podría romper otra función que aún dependa de él.

### Cómo se manejan la clave de API y el Service Access Token en EKS {#how-the-api-key-and-service-access-token-are-handled-on-eks}

La clave de API y el Service Access Token específico del clúster se almacenan en secretos separados de AWS Secrets Manager, que están cifrados en reposo. Datadog crea el token solo con el permiso **Remote Configuration Read**. La configuración del add-on de EKS contiene solo los identificadores de secreto, no los valores de las credenciales.

La cuenta de servicio de sincronización de credenciales asume un rol de IAM dedicado a través de EKS Pod Identity. Su política en línea puede leer solo los dos secretos para ese clúster. AWS Secrets Store CSI Driver Provider sincroniza sus valores en `datadog-agent/datadog-managed-secret`. El Operator utiliza el Service Access Token en lugar de una clave de aplicación de Datadog.

Datadog reutiliza un secreto de token existente cuando sus metadatos de propiedad coinciden con el clúster. Si el token ha sido revocado, Datadog crea un reemplazo y actualiza el secreto. Durante la desinstalación, Datadog revoca el token y elimina ambos secretos de AWS propiedad de Datadog después de validar sus metadatos de propiedad. Si el rol de integración de AWS no puede eliminar un secreto, o si sus metadatos de propiedad no coinciden con el clúster, Datadog conserva el secreto.

### Quién puede cambiar la instrumentación {#who-can-change-instrumentation}

- **En AWS**: El acceso se rige por sus propias políticas de IAM. Eliminar los permisos entre cuentas detiene a Datadog inmediatamente.
- **En Datadog**: Ver las reglas de instrumentación requiere el permiso **Hosts Read**. Crear, editar o eliminar reglas requiere el permiso **Agent Install**. Los cambios en las reglas están sujetos a un límite de tasa.

### Barreras de protección {#guardrails}

- Datadog nunca elimina la instrumentación que no instaló.
- Datadog rastrea qué recursos instrumentó, por lo que solo limpia su propio trabajo.
- En EC2, cuando no se pueden listar algunas regiones, Datadog omite la limpieza en lugar de arriesgarse a eliminar la instrumentación de forma masiva.
- En Lambda, Datadog restaura una función a partir de la configuración que registró antes de instrumentarla, por lo que una desinstalación revierte exactamente el cambio que realizó Datadog.
- Un fallo se encuentra en el contexto del recurso individual. Un recurso que falla no afecta a los recursos que ya están instrumentados.

Para EKS, también se aplican las siguientes protecciones:

- Datadog no reemplaza ni adopta un add-on de Datadog Operator existente.
- Datadog reutiliza los add-ons compatibles AWS Secrets Store CSI Driver Provider y EKS Pod Identity Agent sin modificarlos y los deja instalados durante la desinstalación.
- Datadog no reemplaza una asociación de Pod Identity existente para la cuenta de servicio `datadog-ascp-sync`. Solo reutiliza una cuando coincide con la asociación que Datadog creó anteriormente.
- Datadog elimina solo el add-on de Datadog Operator, el rol de IAM y la asociación de Pod Identity que coinciden con la instrumentación registrada.

## Cómo mantiene Datadog la instrumentación {#how-datadog-maintains-instrumentation}

### Reconciliación continua {#continuous-reconciliation}

Datadog mantiene continuamente el estado que usted define en los recursos cubiertos:

- Datadog vuelve a comprobar los recursos cubiertos de acuerdo con un horario regular y limpia los recursos que ya no existen. Para EC2 y Lambda, estas comprobaciones restauran la instrumentación que falta y reintentan la instrumentación fallida.
- Los eventos de cambio enviados desde su cuenta permiten que Datadog reaccione en cuestión de minutos, en lugar de esperar a la siguiente verificación programada. Datadog reacciona tanto ante un recurso cubierto que cambió como ante un recurso recién creado que coincide con una regla basada en consultas:
  - **EC2**: Los eventos provienen de la regla de EventBridge de la pila de CloudFormation.
  - **Lambda**: La regla `datadog-agent-resource-update-rule-lambda` envía eventos de creación de función, actualización de configuración, etiquetado y eliminación de etiquetas.
  - **EKS**: La regla `datadog-agent-resource-update-rule-eks` reenvía los eventos de creación de clústeres y los cambios en la configuración, la versión y las etiquetas del clúster.
- En EC2, las instancias que ya tienen el Agent se vuelven a verificar con menos frecuencia, para evitar actividades innecesarias.
- En Lambda, Datadog llama a la API de Lambda en su cuenta solo para las funciones que necesitan un cambio. Una flota cuyas funciones ya coinciden con las versiones de capa y la configuración de APM y Logs de la regla de instrumentación no produce actividad por función.

Para EKS, Datadog reconcilia los clústeres de acuerdo con un horario regular, reintenta la instrumentación incompleta y elimina la instrumentación de los clústeres que ya no están cubiertos. El Datadog Operator reconcilia continuamente los recursos del Agent dentro de cada clúster cubierto. Una vez completada la instalación, Datadog no vuelve a crear automáticamente un add-on del Operator eliminado manualmente.

### Cómo las funciones Lambda obtienen nuevas versiones de capa {#how-lambda-functions-pick-up-new-layer-versions}

Datadog compara las capas de una función cubierta con las versiones establecidas en la regla de instrumentación. Cuando una capa de una función cubierta se cambia manualmente, Datadog la restablece a la versión de la regla. Datadog no actualiza las versiones de capa en una regla por usted. Una función cubierta adopta una nueva versión de capa solo cuando usted edita la regla. Para obtener más información sobre dónde establecer las versiones, consulte [Instalar la instrumentación de Datadog][8] en la guía de configuración.

Una actualización de configuración de Lambda que aún está en curso se deja intacta y se reintenta poco después, por lo que Datadog no compite con un cambio que ya se está aplicando.

### Cómo determina la cobertura una regla {#how-a-rule-determines-coverage}

Una regla no es una selección única. Datadog reevalúa su consulta con el tiempo y reacciona a los eventos de cambio enviados desde su cuenta. Datadog instrumenta un recurso tan pronto como detecta una coincidencia, en cualquiera de los siguientes casos:

- **Se creó después de que usted guardó la regla.** Los eventos de creación de recursos, incluidos `RunInstances`, `CreateFunction` y `CreateCluster`, se reenvían, por lo que una nueva instancia de EC2, función de Lambda o clúster de EKS que coincida se detecta en cuestión de minutos.
- **Ya existía y comenzó a coincidir.** Etiquetar un recurso para incluirlo en el contexto es el caso común, por lo que los eventos de etiqueta también se reenvían: `CreateTags` y `DeleteTags` en EC2, y `TagResource` y `UntagResource` en Lambda y EKS. Esto permite escribir una regla como `@Tags:datadog:true` primero y, luego, etiquetar los recursos en el contexto a medida que avanza.

Una regla que creó seleccionando recursos específicos contiene una consulta que nombra esos recursos, por lo que nada más coincide con ella.

Para obtener orientación sobre cómo escribir una consulta, incluido cuándo hacer coincidir una etiqueta fija, consulte [Elija cómo su regla coincide con los recursos][7] en la guía de configuración.

### Qué sucede cuando cambia la cobertura {#what-happens-when-coverage-changes}

Datadog vuelve a evaluar la regla y compara los recursos cubiertos con el conjunto anterior. A los recursos que ya no están cubiertos se les elimina la instrumentación. Los recursos recién cubiertos se instrumentan. Eliminar una regla quita la instrumentación de todo lo que la regla cubría.

<div class="alert alert-warning">
Datadog elimina la instrumentación cuando un recurso ya no coincide con la regla, ya sea que el cambio provenga de una edición en Datadog o de volver a etiquetar o reconfigurar el recurso en AWS. Tenga en cuenta este comportamiento cuando escriba una regla basada en etiquetas que otros equipos puedan cambiar.
</div>

### Recursos terminados, detenidos o eliminados {#terminated-stopped-or-deleted-resources}

En EC2, Datadog detecta las instancias terminadas y limpia los recursos de IAM que creó para ellas. Datadog deja las instancias detenidas sin cambios hasta que regresan. En Lambda, una función eliminada deja de estar cubierta. En EKS, un clúster eliminado deja de estar cubierto. Datadog revoca su Service Access Token y limpia los secretos de credenciales propiedad de Datadog, la asociación de Pod Identity y el rol de IAM limitado al clúster asociados con el clúster.

### Cuando la instrumentación falla {#when-instrumentation-fails}

Para EC2 y Lambda, Datadog vuelve a intentar automáticamente, con un retraso creciente entre intentos. Los problemas que requieren su acción, como un permiso faltante o una función en el límite de capas, se reportan y ya no se reintentan hasta que usted los resuelva.

Para EKS, Datadog vuelve a intentar fallos transitorios y operaciones incompletas durante reconciliaciones posteriores. La instrumentación no puede continuar hasta que resuelva cualquier problema reportado de permisos, propiedad de credenciales o configuración de add-ons.

Los problemas de permisos faltantes aparecen como un inconveniente en el **mosaico de integración de AWS** y en la página de instalación de Fleet.

<div class="alert alert-warning">
La regla es la fuente de la verdad. Para detener la cobertura, actualice o elimine la regla en lugar de eliminar los componentes de Datadog manualmente.
</div>

## Eliminar la instrumentación de Datadog {#remove-datadog-instrumentation}

Para eliminar la instrumentación, elimine los recursos de una regla, edite la consulta de la regla o elimine la regla.

- **EC2**: Datadog elimina el Datadog Agent, los directorios `/etc/datadog-agent` y `/opt/datadog-agent` en Linux (o realiza una desinstalación MSI en Windows), y cualquier rol de IAM o perfil de instancia que Datadog haya creado para cada instancia.
- **Lambda**: Datadog elimina las capas que agregó y restaura las variables de entorno y el handler que la función tenía anteriormente. Datadog primero compara su registro de la configuración original con la configuración actual de la función, por lo que no elimina una capa o variable que no agregó. La autorización de telemetría para el rol de ejecución se deja en su lugar, porque el rol puede compartirse con otras funciones.
- **EKS**: Datadog realiza la limpieza en este orden:

  1. El Datadog Operator elimina el recurso personalizado `DatadogAgent` que creó y sus recursos de Kubernetes dependientes.
  1. Después de que el Operator informa que la limpieza se completó, Datadog elimina el add-on de EKS `datadog_operator` que instaló.
  1. Datadog revoca el Service Access Token de la instalación y luego elimina el secreto de AWS Secrets Manager que le pertenece.
  1. Datadog elimina la asociación de Pod Identity y el rol de IAM limitado al clúster que creó.
  1. Datadog elimina el secreto de AWS Secrets Manager que le pertenece y que contiene la copia de la clave de API.

  Los add-ons AWS Secrets Store CSI Driver Provider y EKS Pod Identity Agent permanecen instalados para que pueda usarlos con otras cargas de trabajo. Datadog valida los metadatos de propiedad de cada secreto de credenciales antes de eliminarlo y no revoca la clave de API de Datadog en sí. Si el rol de integración de AWS no puede eliminar un secreto o si sus metadatos de propiedad no coinciden con el clúster, Datadog conserva el secreto.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://docs.datadoghq.com/es/integrations/guide/aws-agent-installation/
[2]: https://docs.datadoghq.com/es/integrations/guide/aws-agent-installation/#prerequisites
[3]: https://docs.datadoghq.com/es/integrations/guide/aws-agent-installation/#aws-lambda-functions
[4]: https://docs.datadoghq.com/es/serverless/aws_lambda/remote_instrumentation/
[5]: https://docs.datadoghq.com/es/account_management/workload_identity_federation/
[6]: https://docs.datadoghq.com/es/integrations/guide/aws-agent-installation/#choose-between-the-aws-integration-and-remote-instrumentation
[7]: https://docs.datadoghq.com/es/integrations/guide/aws-agent-installation/#choose-how-your-rule-matches-resources
[8]: https://docs.datadoghq.com/es/integrations/guide/aws-agent-installation/#install-datadog-instrumentation