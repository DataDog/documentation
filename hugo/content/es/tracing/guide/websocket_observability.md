---
description: Rastree conexiones WebSocket, mensajes y eventos del ciclo de vida en
  sus aplicaciones con Datadog APM.
further_reading:
- link: /tracing/
  tag: Documentación
  text: Obtenga información sobre el rastreo de Datadog APM
- link: /tracing/glossary/
  tag: Documentación
  text: Terminología y descripción general de APM
title: Observabilidad de WebSocket
---
## Descripción general {#overview}

La observabilidad de WebSocket proporciona un rastreo integral para las conexiones WebSocket en sus aplicaciones. Esta función captura el protocolo de enlace HTTP, los mensajes entrantes y salientes, y los eventos de cierre de conexión, lo que le permite monitorear el ciclo de vida completo de las sesiones WebSocket en sus trazas.

## Requisitos {#requirements}

### Versiones del trazador {#tracer-versions}

Las siguientes versiones del trazador admiten la observabilidad de WebSocket de forma inmediata:

| Trazador   | Versión    |
|----------|------------|
| Node.js  | `>=5.82.0` |
| Python   | `>=4.3.0`  |
| Java     | `>=1.59.0` |
| PHP      | `>=1.8.0`  |

### Bibliotecas compatibles {#compatible-libraries}

Se admiten las siguientes versiones de biblioteca:

| Lenguaje | Biblioteca                    | Versión   |
|----------|-------------------------------|-----------|
| Node.js  | `ws`                          | `>=8.0.0` |
| Python   | ASGI                          | `>=2.0`   |
| Java     | `javax.websocket`             | `>=1.0`   |
| Java     | `jakarta.websocket`           | `>=2.0`   |
| Java     | `org.eclipse.jetty.websocket` | `12.0.x`  |
| PHP      | `ratchet/pawl`                | `>=0.4`   |
| PHP      | `cboden/ratchet`              | `>=0.4`   |

## Cómo funciona {#how-it-works}

La observabilidad de WebSocket rastrea el ciclo de vida completo de una sesión de WebSocket:

1. **Protocolo de enlace HTTP**: La solicitud inicial de actualización HTTP que establece la conexión WebSocket
2. **Mensajes entrantes**: Mensajes recibidos por su aplicación
3. **Mensajes salientes**: Mensajes enviados desde su aplicación
4. **Cierre de conexión**: Cuando la conexión WebSocket se termina

Cada mensaje de WebSocket entrante crea una traza independiente. Los tramos de entrada, salida y cierre se vinculan al tramo original del protocolo de enlace HTTP mediante enlaces de tramo. Este enfoque mantiene las trazas manejables mientras conserva la relación entre el protocolo de enlace y todos los mensajes subsiguientes.

### Estructura de la traza {#trace-structure}

**Protocolo de enlace HTTP**
- Tramo de servidor o cliente HTTP normal
- Terminado cuando la conexión se actualiza (no cuando la conexión se cierra)
- Etiquetado con `http.upgraded: websocket`

**Tramos de mensaje**
- Cada mensaje entrante crea una nueva raíz de traza con un enlace al tramo del protocolo de enlace HTTP
- Cada mensaje saliente crea un tramo en el contexto de la traza actual con un enlace al tramo del protocolo de enlace HTTP
- Los enlaces de tramos usan el atributo `dd.kind` para indicar la relación:
  - `executed_by`: Para mensajes entrantes
  - `resuming`: Para mensajes salientes

**Tramos de cierre**
- Cierre de conexión iniciado por el par: Crea una nueva raíz de traza (como los mensajes entrantes)
- Cierre de conexión iniciado localmente: Crea un tramo en la traza actual (como los mensajes salientes)

## Configuración {#configuration}

### Controlar el comportamiento de muestreo {#control-sampling-behavior}

Las trazas de mensajes WebSocket entrantes heredan la decisión de muestreo de la traza del protocolo de enlace HTTP de forma predeterminada. Esto ayuda a capturar sesiones WebSocket completas y evita trazas incompletas.

Esta decisión de muestreo no se puede aplicar a todos los mensajes WebSocket salientes. Por ejemplo, una aplicación puede escuchar mensajes en una cola de Kafka y enviar un mensaje WebSocket después de recibir uno. Si el consumo de la cola de Kafka no se muestrea, el envío de WebSocket asociado tampoco se muestrea.

```sh
# Inherit sampling from handshake (default)
DD_TRACE_WEBSOCKET_MESSAGES_INHERIT_SAMPLING=true

# Sample messages independently
DD_TRACE_WEBSOCKET_MESSAGES_INHERIT_SAMPLING=false
```

Configurar esto en `false` es útil para aplicaciones WebSocket de bajo volumen donde desea que los mensajes se muestreen incluso con tasas de muestreo bajas.

### Trazas separadas frente a traza única {#separate-traces-vs-single-trace}

De forma predeterminada, los mensajes WebSocket crean trazas separadas vinculadas al protocolo de enlace HTTP. Para conexiones WebSocket de corta duración, puede mantener todos los mensajes en una sola traza:

```sh
# Create separate traces for each message (default)
DD_TRACE_WEBSOCKET_MESSAGES_SEPARATE_TRACES=true

# Keep all messages in the handshake trace
DD_TRACE_WEBSOCKET_MESSAGES_SEPARATE_TRACES=false
```

Use `false` para aplicaciones que se conectan, intercambian algunos mensajes y cierran la conexión inmediatamente.

### Etiquetar IDs de sesión {#tag-session-ids}

Si su biblioteca de WebSocket proporciona un ID de sesión, puede incluirlo en las etiquetas de los tramos:

```sh
DD_TRACE_WEBSOCKET_TAG_SESSION_ID=true
```

<div class="alert alert-info">No todas las bibliotecas de WebSocket tienen un concepto de ID de sesión integrado. Si su biblioteca no proporciona uno, esta configuración no tiene efecto. Los trazadores no generan ID de sesión.</div>

### Deshabilitar la observabilidad de WebSocket {#disable-websocket-observability}

Para deshabilitar el rastreo de WebSocket, establezca la variable de entorno en `false`:

```sh
DD_TRACE_WEBSOCKET_MESSAGES_ENABLED=false
```

## Etiquetas de tramo y métricas {#span-tags-and-metrics}

### Tramo del protocolo de enlace HTTP {#http-handshake-span}

| Nombre de etiqueta | Valor | Tipo |
|----------|-------|------|
| `http.upgraded` | `websocket` | meta |
| `websocket.session.id` | Identificador de sesión (si está disponible y el etiquetado está habilitado) | meta |

### Tramos de mensajes entrantes {#incoming-message-spans}

**Convenciones semánticas**
- **Servicio**: Igual que el tramo del protocolo de enlace HTTP
- **Operación**: `websocket.receive`
- **Recurso**: `websocket` seguido del nombre del recurso del protocolo de enlace HTTP sin el método HTTP (por ejemplo, `websocket /ws`)
- **Clase de tramo**: `consumer`
- **Tipo de tramo**: `websocket`

**Etiquetas**

| Nombre de etiqueta | Valor | Tipo |
|----------|-------|------|
| `websocket.message.type` | `text` o `binary` | meta |
| `websocket.session.id` | Identificador de sesión (si está disponible y el etiquetado está habilitado) | meta |
| `websocket.message.length` | Tamaño del mensaje en bytes | métricas |
| `websocket.message.frames` | Número de tramas en el mensaje | métricas |
| `websocket.message.receive_time` | Tiempo total en nanosegundos para recibir todas las tramas | métricas |
| `websocket.duration.style` | `handler` o `blocking` (ver Estilos de duración a continuación) | meta |
| `_dd.dm.inherited` | `1` (indica una decisión de muestreo heredada) | métricas |
| `_dd.dm.service` | Nombre del servicio del tramo que toma la decisión | meta |
| `_dd.dm.resource` | Nombre del recurso del tramo que toma la decisión | meta |

**Estilos de duración**
- **handler**: El tramo mide la duración de una función controladora que procesa el mensaje
- **blocking**: El tramo mide el tiempo desde que se completa una lectura bloqueante hasta que comienza la siguiente (para iteradores asíncronos o bucles bloqueantes; solo se usa en Python)

### Tramos de mensajes salientes {#outgoing-message-spans}

**Convenciones semánticas**
- **Servicio**: Hereda del tramo principal o utiliza el nombre de servicio predeterminado
- **Operación**: `websocket.send`
- **Recurso**: `websocket` seguido del nombre del recurso del protocolo de enlace HTTP sin el método HTTP (por ejemplo, `websocket /ws`)
- **Clase de tramo**: `producer`
- **Tipo de tramo**: `websocket`

**Etiquetas**

| Nombre de la etiqueta | Valor | Tipo |
|----------|-------|------|
| `websocket.message.type` | `text` o `binary` | meta |
| `websocket.session.id` | Identificador de sesión (si está disponible y el etiquetado está habilitado) | meta |
| `websocket.message.length` | Tamaño del mensaje en bytes | métricas |
| `websocket.message.frames` | Número de tramas en el mensaje | métricas |
| `websocket.message.send_time` | Tiempo total en nanosegundos para enviar todas las tramas | métricas |

### Tramos de cierre de conexión {#connection-close-spans}

**Convenciones semánticas**
- **Servicio**: Igual que el tramo del handshake HTTP
- **Operación**: `websocket.close`
- **Recurso**: `websocket` seguido del nombre del recurso del handshake sin el método HTTP (por ejemplo, `websocket /ws`)
- **Clase de tramo**: `consumer` (si lo cierra el extremo remoto) o `producer` (si se cierra localmente)
- **Tipo de tramo**: `websocket`

**Etiquetas**

| Nombre de la etiqueta | Valor | Tipo |
|----------|-------|------|
| `websocket.session.id` | Identificador de sesión (si está disponible y el etiquetado está habilitado) | meta |
| `websocket.close.code` | Código de estado de cierre de WebSocket | meta |
| `websocket.close.reason` | Cadena de motivo de cierre (si se proporciona) | meta |
| `_dd.dm.inherited` | `1` (solo cuando lo cierra el extremo remoto) | métricas |
| `_dd.dm.service` | Nombre del servicio del tramo que toma la decisión (solo cuando lo cierra el extremo remoto) | meta |
| `_dd.dm.resource` | Nombre del recurso del tramo que toma la decisión (solo cuando lo cierra el extremo remoto) | meta |

## Trazado distribuido {#distributed-tracing}

Para admitir el rastreo distribuido, herramientas como Datadog inyectan metadatos en los mensajes. Para protocolos como HTTP o Kafka, esto significa agregar metadatos a los encabezados. Si bien el handshake inicial de WebSocket admite encabezados, las operaciones individuales de envío y recepción de mensajes no lo hacen. Algunas bibliotecas permiten agregar datos arbitrarios (por ejemplo, si se garantiza que un mensaje es un objeto JSON), pero no todas ofrecen esta posibilidad. Por esta razón, Datadog no permite agregar metadatos de rastreo distribuido a los mensajes de WebSocket.

Sin embargo, dado que la información de rastreo se conoce durante el handshake y cada mensaje se puede contar, se puede inferir un identificador de traza combinando un identificador de conexión con el contador de mensajes.

El rastreo distribuido asocia las operaciones ascendentes con las operaciones descendentes. Sin embargo, otras funciones como la propagación de baggage no son compatibles.

## Punteros de tramo {#span-pointers}

Los punteros de tramo conectan mensajes de WebSocket relacionados mediante enlaces de tramo con los siguientes atributos:

| Atributo | Valor |
|-----------|-------|
| `link.name` | `span-pointer-down` (saliente) o `span-pointer-up` (entrante) |
| `dd.kind` | `span-pointer` |
| `ptr.kind` | `websocket` |
| `ptr.dir` | `d` (saliente) o `u` (entrante) |
| `ptr.hash` | Hash que combina el ID de traza, el ID de tramo y el contador de mensajes |

El contador de mensajes se incrementa por separado para los mensajes enviados y recibidos, lo que permite una correlación precisa entre mensajes relacionados en comunicaciones WebSocket distribuidas.

En la interfaz de vista de trazas de Datadog, se puede hacer clic en el enlace de tramo para pasar de los tramos individuales al handshake y viceversa.

## Estadísticas de trazas {#trace-statistics}

Los tramos de WebSocket generan estadísticas de trazas independientes de las de los tramos HTTP debido a que tienen nombres de operación distintos:

- `websocket.receive`
- `websocket.send`
- `websocket.close`

Esta separación evita que el tráfico de WebSocket afecte sus métricas y paneles HTTP existentes. Datadog Agent calcula automáticamente las estadísticas de estos tramos según sus clases de tramo `consumer` y `producer`.

## Mejores prácticas {#best-practices}

- **Conexiones de corta duración**: utilice `DD_TRACE_WEBSOCKET_MESSAGES_SEPARATE_TRACES=false` para conexiones WebSocket que intercambian solo unos pocos mensajes
- **Conexiones de larga duración**: mantenga el valor predeterminado `DD_TRACE_WEBSOCKET_MESSAGES_SEPARATE_TRACES=true` para evitar que las trazas se vuelvan demasiado grandes
- **Aplicaciones de alto volumen**: considere configurar el muestreo para controlar el volumen de trazas sin perder visibilidad
- **Seguimiento de sesiones**: habilite `DD_TRACE_WEBSOCKET_TAG_SESSION_ID=true` si su biblioteca proporciona identificadores de sesión para facilitar la depuración

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}