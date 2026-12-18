---
description: Planifique su instalación de Datadog para obtener buenos resultados.
further_reading:
- link: /getting_started/tagging/unified_service_tagging/
  tag: Documentación
  text: Introducción a Unified Service Tagging
- link: /getting_started/tracing/
  tag: Documentación
  text: Introducción al rastreo de APM
title: Planifique su instalación de Datadog
---
## Descripción general {#overview}

Cuando planifica una nueva instalación de software, es crucial comprender sus capacidades, objetivos, cronogramas, equipos y patrones de diseño. En la fase de planificación, aprenda los conceptos básicos de Datadog, defina sus objetivos más importantes, comprenda las mejores prácticas e identifique cómo optimizar su instalación de Datadog. 

## Diseño {#design}

### Ejercicio de alcance {#scoping-exercise}

Establecer un objetivo claro es fundamental para instalar Datadog. Sin embargo, en la práctica, es imposible predecir todo lo que podría necesitar desde el principio. Los ingenieros de producto realizan sus despliegues de forma iterativa y los operadores de sistemas controlan sus cambios para reducir el riesgo. La implementación de una instalación de Datadog a gran escala se beneficiará de las prácticas estándar de gestión de proyectos. Como parte de ese proceso, hay ciertos elementos de Datadog que debe incluir. 

**Recomendaciones:**   
Comience desde el principio a recopilar y consolidar información para una encuesta sobre su organización. Cree una vista integral de sus ecosistemas, lenguajes de aplicación, almacenamiento de datos, redes e infraestructura.

Un formulario de encuesta de muestra podría verse así: 

```
Application name:  
  Language:  
     Frameworks:  
  Model layer:  
  View layer: 
  Controller layer:  
  Infra type:  
  Operating systems:
```

## Mejores prácticas generales {#general-best-practices}

Complete el ejercicio de alcance para comprender los tipos de tecnologías con las que trabaja y comience a asignarlas a los productos principales en Datadog.

### Etiquetado de recursos {#resource-tagging}

Datadog es una herramienta para correlacionar datos de máquinas con las aplicaciones en ejecución y sus descriptores físicos. Puede realizar referencias cruzadas de un dato individual con otros, independientemente del tipo. El nombre de servidor, las regiones de la nube, la versión del sistema operativo y la IP son solo algunos de los atributos de recursos aplicados automáticamente. Además, Datadog le permite generar etiquetas personalizadas como `cost-code`, `AppName`, `environment` y `version`.

La fortaleza de Datadog radica en su capacidad para mantener y gestionar un vocabulario unificado e incluye funciones de datos integradas. [Unified Service Tagging][1] utiliza etiquetas reservadas que permiten la correlación de telemetría en todas las funciones de la plataforma Datadog.

Las etiquetas son pares `key:value` o valores simples. Añaden dimensión a los datos de rendimiento de las aplicaciones y a las métricas de infraestructura. Antes de comenzar a monitorear con Datadog, aproveche las capacidades de etiquetado que ofrecen sus plataformas, ya que Datadog importa automáticamente estas etiquetas a través de sus integraciones. La siguiente tabla es una representación de cómo funcionan los pares `key:value` y si las etiquetas se agregan de forma automática o manual.

| ETIQUETA                  | CLAVE            | VALOR         |  MÉTODO     |
|----------------------|----------------|---------------| ---------------|
| env:staging     | env            | staging  | automático
| component_type:database | component_type | database      | manual
| region:us-west-1 | region | us-west-1      | automático


La guía [Introducción al etiquetado][2] es un excelente punto de partida para este tema. Aquí hay algunos puntos destacados adicionales:

- Un servicio se define como una única instancia de aplicación que puede desplegarse de forma independiente.
- Los valores de las etiquetas deben ser consistentes. Por ejemplo, "Production" es diferente de "Prod".
- Defina fuentes de verdad para etiquetas dinámicas como la versión del código.

**Recomendaciones**:  

- Tan pronto como sea posible, comprenda [Datadog Unified Service Tagging][2] y desarrolle su esquema de etiquetado.
- Alinee su infraestructura con sus etiquetas recopiladas y automatice el proceso de etiquetado siempre que sea posible (por ejemplo, utilice valores hash de git de las canalizaciones de CI como etiquetas de versión a través de etiquetas de Kubernetes). Esto unifica sus datos, lo que le permite crear alertas informativas al asignar [responsables a los servicios][72] y alternar entre métricas, registros y trazas de servicio.

El siguiente diagrama muestra cómo puede verse cada una de las tres etiquetas reservadas a medida que construye su entorno:

{{< img src="/administrators_guide/unified_service_tagging_diagram.png" alt="Diagrama de Unified Service Tagging con las 3 etiquetas reservadas: Service, Env, Version" style="width:90%;">}}

### Control de acceso {#access-control}

A nivel de diseño arquitectónico, existen dos áreas principales de control de acceso dentro de Datadog: la estructura de la organización y el [control de acceso basado en roles (RBAC)][4].

#### RBAC {#rbac}

El control de acceso basado en roles de Datadog puede conectarse a su servicio de autenticación SAML existente. Las asignaciones de grupos SAML se pueden crear con base en los roles predeterminados y los objetos de equipo de Datadog. Datadog proporciona tres roles predeterminados, los cuales puede personalizar para que coincidan con la complejidad de sus propios roles de AD/LDAP. También puede configurar [cuentas de servicio][6] para fines no interactivos, como la titularidad de [claves de API y de aplicación][7], para separar las actividades de los usuarios de las tareas del sistema. Los permisos granulares establecen el acceso y las protecciones que necesita.  

Como capa adicional, [Teams][8] le permite configurar grupos flexibles, informales y ad-hoc a los que los usuarios pueden unirse o ser añadidos. La función Teams está disponible en todos los productos de Datadog.

#### Estructura multiorganizacional {#multi-organizational-structure}

Los clientes más grandes de Datadog a menudo tienen más de una instalación de Datadog. Los proveedores de servicios administrados suelen usar esto para garantizar que sus clientes no tengan acceso a los datos de los demás. En algunos casos, es necesario un aislamiento total dentro de una misma empresa. Para adaptarse a esta topología, puede administrar [varias cuentas de organización][5]. Por ejemplo, puede ver el uso total a nivel de la organización principal, mientras las organizaciones permanecen completamente separadas en lo tecnológico. Las organizaciones secundarias deben administrarse desde una única cuenta de organización principal. 

**Recomendaciones:**

- Establezca un plan específico para desarrollar los roles de usuario de Datadog.    
- Aproveche las cuentas de servicio para la administración de claves de API.
- Explore Teams para vincular recursos como paneles, servicios, monitores e incidentes a un grupo de usuarios.

## Mejores prácticas del producto {#product-best-practices}

### APM {#apm}

APM depende de la aplicación de Unified Service Tagging. Estas etiquetas son fundamentales para la experiencia operativa y también son útiles para permitir la correlación entre sus datos de telemetría. Así es como Datadog puede ayudar a determinar el propietario de cualquier proceso Java que descubra.  
Por lo general, la configuración predeterminada de APM es suficiente para la mayoría de los casos de uso, pero si, por ejemplo, desea cambiar las tasas de muestreo o personalizar otras configuraciones de APM, utilice las siguientes pautas.   

**Recomendaciones:** 
- Identifique los servicios que desea instrumentar y determine si están basados en servidores, contenedorizados o sin servidor.
- Determine el método disponible para instrumentar sus servicios en Datadog, según el lenguaje utilizado o su entorno de ejecución. Estos métodos van desde la [instrumentación][75] de un solo paso hasta la manual.
- Revise la documentación de [controles de ingesta][9].  
- Configure su tasa de muestreo con [Remote Configuration][10] para escalar la ingesta de trazas de su organización según sus necesidades, sin necesidad de reiniciar su Agent. Para obtener más información, consulte [casos de uso de tasa de muestreo][11].  
- Asegúrese de que se aplique [Unified Service Tagging][12] y revise la [semántica de las etiquetas de tramo][13].
- Opte por [dependencias de servicio inferidas][51] para habilitar la detección automática de sus nombres de servicio a partir de los atributos de tramo.

### Log Management {#log-management}

Con las capacidades de Log Management, usted y sus equipos pueden diagnosticar y solucionar los problemas de su infraestructura. [Logging without Limits™][14] le permite crear patrones de recolección de registros ajustables y extraer información de sus datos de registro en métricas personalizadas. También puede recibir alertas sobre errores críticos en sus registros, sin necesidad de indexarlos.

{{< img src="/administrators_guide/logging_without_limits.png" alt="Diagrama de Logging without Limits" style="width:90%;">}}

La arquitectura de índice de registros de Datadog es un almacén columnar de series temporales distribuido, optimizado para realizar consultas de escaneo y agregación de gran tamaño. Consulte [Introducción a Husky][47] y [Análisis profundo de Husky][48] para obtener más información sobre la arquitectura de registro de Datadog. 

La plataforma de registro se puede configurar con muchas capas de almacenamiento de registros. Cada una tiene sus propios casos de uso descritos aquí:
|  | Datos capturados | Retención | Recuperación a Datadog | Factor de costo |
| :---- | :---- | :---- | :---- | :---- |
| Ignorado | No | Ninguno | Ninguno | N/A |
| [Ingerido][15] | Registros a métricas | 15m en LiveTail | Ninguno | Volumen |
| [Archivo][16] | Al rehidratar | Infinito | Lento | Volumen |
| [Reenviar registros][17] | Registros a métricas | Determinado por el destino | Ninguno | Volumen |
| [Indexar][18] | Sí | 3,7,15,30 días | Inmediato | Volumen y cantidad de mensajes |
| [Flex Logs][19] | Sí\* | [Niveles de almacenamiento][74]  | Rápido | Volumen de recuperación |

\* La capacidad de Flex Logs no incluye monitores/alertas ni Watchdog. Sin embargo, aún puede convertir registros en métricas en el flujo de ingesta antes de que los registros se indexen (ya sea en la modalidad estándar o Flex) y usar esas métricas en los monitores. Se admite la correlación con otros tipos de telemetría, como las trazas.

Con estas funciones base, puede ingerir y monitorear registros para algunos de los siguientes casos de uso:

Normalización del formato de los registros  
: Control centralizado de fecha/hora, reemplazo de valores y búsqueda referenciada.

Gestión global de datos confidenciales e información de identificación personal (PII)
: Primero se depuran la información de identificación personal (PII) y los datos sensibles mediante Sensitive Data Scanner (SDS).

Enrutamiento y reenvío 
: Una interfaz de usuario centralizada para enviar registros a un índice, un archivo o un destino de reenvío.  

Captura de valor rentable 
: Definición flexible de los campos de los registros y destilación de datos de alto volumen y bajo valor.  

Archivo global de registros 
: Archivador general de registros.  

SIEM global 
: Todos los registros se prueban para detectar problemas de seguridad durante la ingesta, como paso previo de procesamiento.

**Recomendaciones:**  
- Determine el método para enviar sus registros a Datadog, ya sea directamente a los puntos de conexión de las URL de ingesta de registros de Datadog o mediante herramientas como Fluentbit, Syslog o Logstash. 
- Ajuste su plan de ingesta de registros y revise las mejores prácticas para la gestión de registros.
- Comprenda [Logging without Limits][14]™ Identifique el estado de los servicios que generan más registros, observe los patrones de generación de registros de alto volumen y cree filtros de exclusión de patrones de registros.
- Configure los [archivos de registros][16].

### Real User Monitoring {#real-user-monitoring}

Real User Monitoring y Session Replay brindan información detallada sobre las experiencias del usuario final de su servicio o aplicación. Instale RUM en aplicaciones con sesiones de alto valor para aprovechar los datos y realizar cambios significativos. Session Replay proporciona una representación visual que es invaluable para solucionar problemas observados por los usuarios. Puede realizar un seguimiento de la experiencia real del cliente, lo cual es más valioso en entornos de producción.    

**Recomendaciones:** 

- Identifique los sitios web, las pantallas de aplicaciones móviles, las acciones de los usuarios y el código frontend que son fundamentales para su negocio y a los que debe dar seguimiento.
- Implemente RUM y Session Replay en entornos de producción y cercanos a la producción.
- [Descartar errores del frontend][21].  
- Configure su [tasa de muestreo de RUM][22]. 

### Synthetic Monitoring {#synthetic-monitoring}

Synthetic Monitoring es una suite completa de pruebas sintéticas, que incluye pruebas para aplicaciones de navegador, aplicaciones móviles y API. Los resultados de las pruebas Synthetic se pueden vincular al comportamiento de la aplicación que generaron y, desde allí, a la base de datos, las colas de mensajes y los servicios descendentes.  

**Recomendaciones:**

- Identifique los puntos finales de API y los recorridos de usuario que son fundamentales para su negocio y pruébelos con frecuencia.
- Desarrolle una hoja de ruta de transacciones comerciales para probar.
- Utilice Synthetic Monitoring junto con [APM y RUM][49].
- Revise las [consideraciones sobre el consumo de Synthetic Monitoring][23].
- Reduzca el mantenimiento de las pruebas mediante el uso de [subpruebas][24].
- Elija cuidadosamente las ubicaciones de las pruebas. Realice pruebas desde donde se encuentran realmente sus clientes.     
- Utilice la [verificación de HTTP][25] o la [verificación de TCP][50] para monitorear el vencimiento del certificado SSL o la disponibilidad básica.  

## Integrations {#integrations}

Puede utilizar las integraciones de Datadog {{< translate key="integration_count" >}}+ para reunir todas las métricas y registros de su infraestructura y obtener información sobre todo el sistema de observabilidad. Las integraciones, ya sean basadas en SaaS o en Agent, recopilan métricas para monitorear en Datadog. Las integraciones basadas en servidores se configuran con archivos YAML que residen en el directorio `conf.d`, y las integraciones basadas en contenedores se configuran con metadatos como anotaciones o etiquetas. 

Hay diferentes tipos de integraciones en Datadog, y aquí se presentan en el orden en que Datadog recomienda instalarlas.

| Categoría | Descripción |
|-----------------------------------------------|-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| Tecnologías en la nube ([AWS][52], [Google Cloud][53], [Azure][54]) | Estas integraciones utilizan credenciales aprovisionadas para extraer métricas de los puntos finales de monitoreo. Ajústelas para ingerir solo la telemetría deseada.                                                                                                  |
| Incident Response ([Slack][55], [Jira][56], [PagerDuty][57]) | Estas integraciones envían notificaciones cuando ocurren eventos y son vitales para establecer un sistema de alertas eficiente.                                                                                                                          |
| Infrastructure ([orquestación][58], [sistema operativo][59], [red][60]) | Estas integraciones sirven como componentes fundamentales para monitorear su infraestructura, recopilando tanto métricas como registros.                                                                                                               |
| Capas de datos ([almacenes de datos][61], [colas de mensajes][62]) | Estas integraciones generalmente consultan tablas de métricas internas de la base de datos, por lo que esto usualmente requiere que un administrador de base de datos proporcione acceso al Agent.                                                                                              |
| Desarrollo ([automatización][63], [lenguajes][64], [control de versiones][65]) | Estas integraciones envían métricas a Datadog y requieren configuración de su parte. Algunas pueden requerir DogStatsD para enviar métricas.                                                                                                               |
| Security y Compliance ([Okta][66])   | Estas integraciones le permiten verificar el cumplimiento de sus estándares.                                                                                                     |

**Recomendaciones**:

- Comience a recopilar métricas en sus proyectos lo antes posible en el proceso de desarrollo.
- Los Agents instalados tienen activas automáticamente las integraciones del sistema y de NTP, y pueden detectar automáticamente las tecnologías compatibles en el servidor. ([Live processes](#live-processes) deben estar habilitados para esta funcionalidad)
- Puede elegir de la lista anterior lo que desea monitorear. Si hay servicios que desea monitorear que no tienen una integración, puede explorar [Live processes](#live-processes), [Universal Services Monitoring][68], una [integración de procesos][69] o una [verificación personalizada][70].  

## Recursos adicionales {#additional-resources}

Ha logrado algunos avances importantes y adoptado mejores prácticas con APM, RUM, Synthetic Monitoring y Log Management. A continuación se describen algunos recursos adicionales que son importantes al planificar su fase de instalación.

### Live processes {#live-processes}

Utilice [Live processes][26] para ver todos sus procesos en ejecución en un solo lugar. Por ejemplo, vea información a nivel de PID de un proceso de Apache en ejecución, para ayudarle a comprender y solucionar problemas transitorios. Además, puede consultar los procesos que se ejecutan en un servidor específico, en una zona de disponibilidad específica o que ejecutan una carga de trabajo específica. [Configure][27] los procesos activos en sus servidores, contenedores o instancias de Amazon ECS Fargate para aprovechar esta función.

### Disponibilidad, latencia y caducidad de SSL {#availability-latency-and-ssl-expiration}

Las operaciones del servidor web dependen de la disponibilidad de red de los puertos, la validez de los certificados SSL y las latencias bajas. Instale [HTTP_Check][25] para monitorear endpoints HTTP locales o remotos, detectar códigos de respuesta incorrectos (como 404) y usar pruebas de API sintéticas para identificar [certificados SSL][71] que están por caducar.

### Cloud Network Monitoring {#cloud-network-monitoring}

Los servidores web casi siempre están interconectados con otros servicios a través de una infraestructura de red susceptible a la pérdida de paquetes, lo que puede provocar retransmisiones. Utilice la [integración de red][28] de Datadog y habilite [Cloud Network Monitoring][29] para obtener visibilidad del tráfico de red entre sus servicios, contenedores, zonas de disponibilidad y otras etiquetas en su infraestructura.

## Servicios de plataforma {#platform-services}

El monitoreo de infraestructura de Datadog incluye productos adicionales que puede usar para maximizar la observabilidad de sus entornos.

### Catalog {#catalog}

[Catalog][30] ofrece una visión general de los servicios, mostrando cuáles se implementaron recientemente, cuáles no se han implementado en un tiempo, qué servicios reportan la mayor cantidad de errores y cuáles tienen incidentes en curso, entre otras cosas.

Catalog también le ayuda a evaluar la cobertura de su configuración de observabilidad. A medida que continúa con su implementación, puede consultar la pestaña {{< ui >}}Setup Guidance{{< /ui >}} de cada uno de sus servicios para asegurarse de que tengan las configuraciones esperadas:

{{< img src="/administrators_guide/software_catalog_2.png" alt="Pantalla de inicio de Catalog" style="width:90%;">}}

Puede agregar componentes que no planea monitorear de inmediato, como trabajos cron o bibliotecas, para crear una vista integral de su sistema y marcar a los miembros del equipo responsables de estos componentes antes de la siguiente fase de su implementación de Datadog.

Consulte la [lista de endpoints][33] para categorizar los endpoints de su API, monitorear su rendimiento y confiabilidad, y administrar su propiedad.

### Resource Catalog {#resource-catalog}

Use [Resource Catalog][46] para ver información clave de recursos, como metadatos, propiedad, configuraciones, relaciones entre activos y riesgos de seguridad activos. Es el punto central de todos sus recursos de infraestructura. Resource Catalog ofrece visibilidad sobre el cumplimiento de la infraestructura, promueve buenas prácticas de etiquetado, reduce los riesgos de las aplicaciones al identificar vulnerabilidades de seguridad, proporciona al liderazgo de ingeniería una vista de alto nivel de las prácticas de seguridad y permite la exportación de recursos para el mantenimiento de registros o auditorías.

Puede usar Resource Catalog en una variedad de contextos, incluidos:

- Identificar qué equipo es responsable de cada recurso y encontrar los recursos huérfanos para eliminarlos.
- Planificar actualizaciones de recursos que ejecutan versiones obsoletas.
- Acceder a información de configuración y otros metadatos para acelerar la respuesta ante incidentes.
- Mantener su postura de seguridad mediante la búsqueda y resolución de configuraciones incorrectas y vulnerabilidades.

### Event Management {#event-management}

Sin ninguna configuración adicional, [Event Management][31] puede mostrar los estados de eventos de terceros y los eventos generados por el Agent y las integraciones instaladas. Datadog Event Management centraliza eventos de terceros, como alertas y eventos de cambio. Datadog también crea automáticamente eventos a partir de varios productos, incluidos monitores y Error Tracking. También puede usar Event Management para enviar alertas y notificaciones de monitores basadas en consultas de eventos.

### Error Tracking {#error-tracking}

Vea los errores donde ocurren con [Error Tracking][32] de Datadog. Error Tracking puede ingerir errores de APM, Log Management y Real User Monitoring para depurar problemas más rápido.

### Fleet Automation {#fleet-automation}

Administre de forma centralizada todos sus Agents de Datadog con [Fleet Automation][34]. Fleet Automation puede identificar qué Agents necesitan una actualización, enviar un flare al soporte y ayudar en la tarea de deshabilitar o rotar las claves de API.

{{< img src="/administrators_guide/fleet_automation.png" alt="Pantalla de inicio de Fleet Management" style="width:90%;">}}

### Remote Configuration {#remote-configuration}

Utilice [Remote Configuration][35] de Datadog (habilitada de forma predeterminada) para configurar y cambiar de forma remota el comportamiento de los componentes de Datadog (por ejemplo, Agents, SDK y Observability Pipelines Worker) implementados en su infraestructura. Para obtener más información, consulte [productos y capacidades compatibles][36].

### Notebooks {#notebooks}

Utilice [Notebooks][37] de Datadog para compartir información con los miembros del equipo y ayudar a investigar problemas e incidentes.

## Optimización de la recopilación de datos {#optimizing-data-collection}

Datadog recopila muchos datos de sus entornos, por lo que es importante limitar la cantidad de puntos de recopilación y establecer límites de seguridad. En esta sección, aprenderá los mecanismos que controlan la recopilación de telemetría y analizará cómo puede codificar las necesidades de su organización.

### Infrastructure {#infrastructure}

Datadog interactúa con la API de monitoreo de administradores de hipervisores (Hyper-V, vSphere, PCF), programadores de contenedores (Kubernetes, Rancher, Docker) y proveedores de nube pública (AWS, Azure, GCP). La plataforma para [autodescubrir][38] recursos (pods, máquinas virtuales, EC2, ALB, AzureSQL, blobs de GCP) dentro de esos entornos. Es importante limitar la cantidad de recursos monitoreados, ya que tienen implicaciones en la facturación.

**Recomendaciones**:   

Habilite la recopilación de recursos para [AWS][39] y [GCP][44] para ver un inventario de recursos, así como información sobre costos y seguridad. Además, limite la recopilación de métricas para sus [recursos de Azure][40] y sus entornos [contenedorizados][45].

## Niveles de servicio {#service-tiers}

Durante la fase de planificación, es posible que descubra que no todas las instancias de observabilidad son igual de importantes. Algunas son de misión crítica, mientras que otras no. Por esta razón, es útil diseñar patrones para los niveles de cobertura y qué entornos desea monitorear con Datadog. Por ejemplo, un entorno de producción podría monitorearse en todos los niveles, pero una instancia de desarrollo de la misma aplicación podría tener solo las herramientas enfocadas en el desarrollador.

**Recomendaciones**:

- Establezca estimaciones de los niveles de servicio desde el principio. No necesitan ser precisas al principio, pero serán útiles a medida que la adopción aumente.

### Ciclo de vida de desarrollo de software {#software-development-lifecycle}

Para comenzar a trazar sus patrones de instalación, combine la información que recopiló del [ejercicio de alcance](#scoping-exercise) con la capacitación de [Datadog 101][73] y desarrolle un plan de acción. Considere el siguiente ejemplo y modifíquelo para adaptarlo a las necesidades de su organización. El ejemplo describe un patrón de instalación según el entorno del SDLC (dev, qa, etapa, prod), que puede adaptar a sus estándares y condiciones. Comience a establecer expectativas dentro de su propia base de usuarios de Datadog sobre lo que significa una "instalación estándar de Datadog". 

|  | Dev | QA | Staging | Prod |
| :---- | :---- | :---- | :---- | :---- |
| **APM** | Denegar/Permitir | Permitir | Permitir | Permitir |
| **Synthetic Monitoring** | Denegar | Denegar/Permitir | Permitir | Permitir |
| **Log Management** | Permitir | Permitir | Permitir | Permitir |
| **RUM** | Denegar | Denegar/Permitir |  Permitir | Permitir |
| **DBM** | Denegar/Permitir | Denegar/Permitir | Permitir | Permitir |
| **Live Processes** | Denegar | Denegar/Permitir | Permitir | Permitir |
|  |  |  |  |  |

**Recomendaciones**:
No todas las herramientas se adaptan a todos los trabajos. Evalúe los casos de uso de los productos de Datadog y determine cuáles se ajustan a sus necesidades. Considere los niveles del SDLC, la importancia de la aplicación y el propósito de cada producto de Datadog.

## Resumen {#summary}

Es importante desarrollar y planificar una estrategia realista para instalar Datadog. En esta sección, aprendió sobre la fase de planificación y mejores prácticas para establecer una presencia de Datadog sólida desde el principio. Identificó y reunió su base de conocimientos y a los miembros de su equipo, desarrolló sus modelos de instalación, planificó optimizaciones y compiló una lista de mejores prácticas para los productos principales. Estas bases lo preparan para las siguientes fases de la instalación de Datadog: build y run.  

## Próximos pasos {#next-steps}

Cree una metodología de implementación detallada en la fase de [build][41]: concéntrese en la configuración de Datadog, mejore su entorno de forma iterativa, establezca mecanismos de soporte interno y prepárese para la producción.


## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}



[1]: /es/getting_started/tagging/unified_service_tagging/
[2]: /es/getting_started/tagging/
[3]: /es/getting_started/tagging/unified_service_tagging
[4]: /es/account_management/rbac/?tab=datadogapplication
[5]: /es/account_management/multi_organization/
[6]: /es/account_management/org_settings/service_accounts/
[7]: /es/account_management/api-app-keys/
[8]: /es/account_management/teams/
[9]: /es/tracing/trace_pipeline/ingestion_controls/
[10]: /es/tracing/trace_pipeline/ingestion_controls/#managing-ingestion-for-all-services-at-the-agent-level
[11]: /es/tracing/guide/ingestion_sampling_use_cases/
[12]: /es/getting_started/tagging/unified_service_tagging/?tab=kubernetes
[13]: /es/tracing/trace_collection/tracing_naming_convention/
[14]: /es/logs/guide/getting-started-lwl/
[15]: /es/logs/log_configuration/logs_to_metrics/
[16]: /es/logs/log_configuration/archives/?tab=awss3
[17]: /es/logs/log_configuration/forwarding_custom_destinations/?tab=http
[18]: /es/logs/log_configuration/indexes
[19]: /es/logs/log_configuration/flex_logs/
[20]: /es/logs/guide/best-practices-for-log-management/
[21]: /es/real_user_monitoring/guide/enrich-and-control-rum-data/?tab=event
[22]: /es/real_user_monitoring/guide/best-practices-for-rum-sampling/
[23]: https://www.datadoghq.com/pricing/?product=synthetic-testing--monitoring#synthetic-testing--monitoring-common-questions
[24]: /es/synthetics/browser_tests/advanced_options/#subtests
[25]: /es/integrations/http_check/
[26]: /es/infrastructure/process/?tab=linuxwindows
[27]: /es/infrastructure/process/?tab=linuxwindows\#installation
[28]: /es/integrations/network/
[29]: /es/network_monitoring/cloud_network_monitoring/
[30]: /es/internal_developer_portal/catalog/
[31]: /es/events/
[32]: /es/error_tracking/
[33]: /es/internal_developer_portal/catalog/endpoints/
[34]: /es/agent/fleet_automation/
[35]: /es/remote_configuration
[36]: /es/remote_configuration#supported-products-and-features
[37]: /es/notebooks/
[38]: /es/getting_started/containers/autodiscovery/?tab=adannotationsv2agent736
[39]: /es/account_management/billing/aws/#aws-resource-exclusion
[40]: /es/integrations/guide/azure-native-integration/#metrics-and-logs
[41]: /es/administrators_guide/build
[42]: https://drive.google.com/file/d/1yUuz6fUFkFagNi0cYkpyDa7b2sQLHKD6/view
[43]: /es/integrations/ping/
[44]: /es/integrations/google_cloud_platform/?tab=project#resource-changes-collection
[45]: /es/containers/guide/container-discovery-management/?tab=datadogoperator
[46]: /es/infrastructure/resource_catalog/
[47]: https://www.datadoghq.com/blog/engineering/introducing-husky/
[48]: https://www.datadoghq.com/blog/engineering/husky-deep-dive/
[49]: /es/real_user_monitoring/enrich_rum_data/track_frontend_to_backend_traces/?platform=browser
[50]: /es/integrations/tcp_check/?tab=host#data-collected
[51]: /es/tracing/services/inferred_services
[52]: /es/integrations/amazon_web_services/
[53]: /es/integrations/google_cloud_platform/
[54]: /es/integrations/azure/
[55]: /es/integrations/slack/?tab=datadogforslack
[56]: /es/integrations/jira/
[57]: /es/integrations/pagerduty/
[58]: /es/integrations/#cat-orchestration
[59]: /es/integrations/#cat-os-system
[60]: /es/integrations/network/
[61]: /es/integrations/#cat-data-stores
[62]: /es/integrations/#cat-message-queues
[63]: /es/integrations/#cat-automation
[64]: /es/integrations/#cat-languages
[65]: /es/integrations/#cat-source-control
[66]: /es/integrations/okta/
[68]: /es/universal_service_monitoring/
[69]: /es/integrations/process/
[70]: /es/extend/custom_checks/#should-you-write-a-custom-agent-check-or-an-integration
[71]: /es/synthetics/api_tests/ssl_tests/
[72]: /es/internal_developer_portal/catalog/entity_model/
[73]: https://learn.datadoghq.com/courses/dd-101-sre
[74]: /es/logs/log_configuration/flex_logs/#configure-storage-tiers
[75]: /es/tracing/trace_collection/