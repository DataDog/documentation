---
code_lang: python
code_lang_weight: 50
title: Requisitos de compatibilidad de Python
type: multi-code-lang
---
## Compatibilidad con las capacidades de Security para aplicaciones {#application-security-capabilities-support}

Las siguientes capacidades de Security para aplicaciones son compatibles con la biblioteca de Python, para la versión del rastreador especificada:

| Capacidad de Security para aplicaciones        | Versión mínima del rastreador de Python |
|----------------------------------------|-------------------------------|
| Detección de amenazas                       | `1.9.0`                       |
| Protección contra amenazas                      | `1.10.0`                      |
| Personalice la respuesta a las solicitudes bloqueadas | `1.19.0`                      |
| Software Composition Analysis (SCA)    | `1.5.0`                       |
| Code Security                          | Vista previa (`>=2.21.0`)          |
| Rastreo automático de eventos de actividad del usuario | `1.17.0`                      |
| API Security                           | `2.6.0`                       |

**Nota**: La protección contra amenazas requiere habilitar [Remote Configuration][2], que se incluye en la versión mínima del rastreador indicada.

### Tipos de implementación admitidos {#supported-deployment-types}
| Tipo        | Compatibilidad con detección de amenazas | Software Composition Analysis |
|-------------|--------------------------|-------------------------------|
| Docker      | {{< X >}}                | {{< X >}}                     |
| Kubernetes  | {{< X >}}                | {{< X >}}                     |
| Amazon ECS  | {{< X >}}                | {{< X >}}                     |
| AWS Fargate | {{< X >}}                | {{< X >}}                     |
| AWS Lambda  | {{< X >}}                |                               |


## Compatibilidad con lenguajes y marcos de trabajo {#language-and-framework-compatibility}

### Versiones de Python compatibles {#supported-python-versions}

La biblioteca cliente de Security para aplicaciones de Python sigue una [política de versiones][3] que especifica el nivel de soporte para las diferentes versiones de la biblioteca y el tiempo de ejecución de Python.

Se admiten dos ramas de lanzamiento:

{{< partial name="trace_collection/python/supported_versions.html" >}}

Y la biblioteca admite los siguientes tiempos de ejecución:

{{< partial name="trace_collection/python/supported_runtimes.html" >}}


### Compatibilidad con marcos web {#web-framework-compatibility}

**Las integraciones de marcos de trabajo web proporcionan:**

- Detalles de la solicitud HTTP de la fuente del ataque
- Etiquetas para la solicitud HTTP (código de estado, método, etc.)
- Seguimiento distribuido para ver los flujos de ataque a través de sus aplicaciones

##### Notas sobre las capacidades de Security para aplicaciones {#application-security-capability-notes}
- **Software Composition Analysis** es compatible con todos los marcos de trabajo

### Frameworks soportados {#supported-frameworks}


| Marco de trabajo  | Versiones | ¿Detección de amenazas compatible? | ¿Protección contra amenazas compatible? |
|------------|----------|-----------------------------|------------------------------|
| Django     | `2.2`    | {{< X >}}                   | {{< X >}}                    |
| FastAPI    | `0.86`   | {{< X >}}                   | {{< X >}}                    |
| Flask      | `1.1`    | {{< X >}}                   | {{< X >}}                    |


<div class="alert alert-info">Si no ve el marco de trabajo de su elección en la lista, ¡háganoslo saber! Complete <a href="https://forms.gle/gHrxGQMEnAobukfn7">este breve formulario para enviar los detalles</a>.</div>

### Compatibilidad con almacenes de datos {#data-store-compatibility}


**El rastreo de Datastore proporciona:**

- tiempo transcurrido entre la solicitud y la respuesta
- información de consulta (por ejemplo, una cadena de consulta saneada)
- captura de errores y seguimientos de pila

##### Notas sobre las capacidades de Security para aplicaciones {#application-security-capability-notes-1}
- **Software Composition Analysis** es compatible con todos los marcos de trabajo.
- **La protección contra amenazas** también funciona en la capa de solicitud HTTP (entrada), por lo que funciona para todas las bases de datos de forma predeterminada, incluso aquellas que no figuran en la tabla a continuación.
-
La biblioteca de Python es compatible con las [especificaciones de la API de base de datos][4] y es compatible con todas las bases de datos SQL genéricas. Esto incluye bases de datos como SQLite, Mysql, Postgres y MariaDB.

### Compatibilidad con marcos de trabajo de autenticación de usuarios {#user-authentication-frameworks-compatibility}

**Las Integrations con marcos de trabajo de autenticación de usuarios proporcionan:**

- Eventos de inicio de sesión de usuario, incluidos los ID de usuario
- Monitoreo de detección de apropiación de cuentas para eventos de inicio de sesión de usuario

| Marco de trabajo         | Versiones del marco de trabajo              |
|-------------------|---------------------------------|
| Django            | `1.11`, `2.2`, `3.2`, `>=4.0`   |

[1]: /es/tracing/trace_collection/compatibility/python/
[2]: /es/tracing/guide/remote_config/
[3]: https://ddtrace.readthedocs.io/en/stable/versioning.html
[4]: https://peps.python.org/pep-0249/