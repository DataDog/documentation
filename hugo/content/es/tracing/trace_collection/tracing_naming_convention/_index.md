---
further_reading:
- link: logs/log_configuration/attributes_naming_convention
  tag: Documentación
  text: Aprenda más sobre los atributos estándar para Log Management
- link: /real_user_monitoring/setup/data_collected/?platform=browser
  tag: Documentación
  text: Datos recopilados para RUM Browser
- link: /tracing/trace_explorer/query_syntax/
  tag: Documentación
  text: Aprenda a explorar sus trazas
title: Semántica de etiquetas de tramo
---
## Descripción general {#overview}

Los [Datadog SDKs][1] proporcionan soporte inmediato para instrumentar una variedad de bibliotecas.
Estas instrumentaciones generan tramos para representar unidades lógicas de trabajo en sistemas distribuidos.
Cada tramo consiste en [etiquetas de tramo][2] para proporcionar información adicional sobre la unidad de trabajo que ocurre en el sistema. Las convenciones de nomenclatura describen el nombre y el contenido que se pueden utilizar en los eventos de tramo.

<div class="alert alert-info">Para encontrar una lista completa de todas las etiquetas de tramo, los atributos reservados y las convenciones de nomenclatura, consulte <a href="/standard-attributes/?product=apm">Atributos estándar predeterminados.</a></div>

## Convenciones de nomenclatura de las etiquetas de tramo {#span-tag-naming-conventions}

Existe una variedad de etiquetas de tramo para describir el trabajo que ocurre en el sistema. Por ejemplo, existen etiquetas de tramo para describir los siguientes dominios:

- **Reservado**: Atributos que siempre están presentes en todos los tramos.
- **Núcleo**: Instrumentación utilizada y el tipo de operación.
- **Comunicaciones de red**: Unidades de trabajo correspondientes a comunicaciones de red.
- **Solicitudes HTTP**: Tramos de cliente y servidor HTTP.
- **Base de datos**: Tramos de base de datos.
- **Cola de mensajes**: Tramos de sistemas de mensajería.
- **Llamadas a procedimientos remotos**: Tramos correspondientes a llamadas a procedimientos remotos como RMI o gRPC.
- **Errores**: Errores asociados con los tramos.

Para obtener más información, consulte [Atributos estándar predeterminados][6].

## Etiquetas de tramo y atributos de tramo {#span-tags-and-span-attributes}

Las etiquetas de tramo y los atributos de tramo son conceptos similares pero distintos:

- [Las etiquetas de tramo](#span-tags) proporcionan contexto relacionado con el tramo. Por ejemplo, etiquetas de servidor o de contenedor en la infraestructura en la que se ejecuta el servicio.
- [Los atributos de tramo](#span-attributes) son el contenido del tramo, recopilado con instrumentación automática o manual en la aplicación.

### Etiquetas de tramo {#span-tags}

Las etiquetas de tramo proporcionan contexto relacionado con el tramo. Por ejemplo, etiquetas de servidor o de contenedor en la infraestructura en la que se ejecuta el servicio. Otros ejemplos son:

- **Etiquetas de servidor**: `hostname`, `availability-zone`, `cluster-name`
- **Etiquetas de contenedor**: `container_name`, `kube_deployment`, `pod_name`

La lista de etiquetas añadidas se puede encontrar para [Kubernetes][7], [Docker][8] y [Amazon ECS][9].

Las etiquetas generalmente se enriquecen a partir de otras fuentes de datos, como las etiquetas obtenidas del servidor, el contenedor o Catalog. Estas etiquetas se añaden al tramo para describir el contexto. Por ejemplo, las etiquetas podrían describir las propiedades del servidor y del contenedor del que proviene el tramo, o las propiedades de los servicios desde los que se emite el tramo.

Para encontrar etiquetas de tramo en Datadog, vaya a la pestaña {{< ui >}}Infrastructure{{< /ui >}} en el panel lateral de Trace:

{{< img src="/tracing/attributes/span-tags.png" alt="Etiquetas de tramo en la pestaña Infrastructure." style="width:100%;" >}}

### Atributos de tramo {#span-attributes}

Los atributos de tramo son el contenido del tramo, recopilado con instrumentación automática o manual en la aplicación. Algunos ejemplos incluyen:

- `http.url`
- `http.status_code`
- `error.message`

Para consultar atributos de tramo, use el carácter `@` seguido del nombre del atributo en el cuadro de búsqueda. Por ejemplo, `@http.url`.

Para encontrar atributos de tramo en Datadog, vaya a la pestaña {{< ui >}}Info{{< /ui >}} en el panel lateral de Trace:

{{< img src="/tracing/attributes/span-attributes.png" alt="Atributos de tramo en la pestaña Info." style="width:100%;" >}}

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/tracing/setup_overview/
[2]: /es/glossary/#span-tag
[3]: https://opentelemetry.io/docs/reference/specification/trace/api/#spankind
[4]: /es/tracing/setup_overview/configure_data_security/
[5]: /es/tracing/trace_collection/library_config/
[6]: /es/standard-attributes/?product=apm
[7]: /es/containers/kubernetes/tag/
[8]: /es/containers/docker/tag/
[9]: /es/containers/amazon_ecs/tags/