---
description: Ejecute un script personalizado de Vector Remap Language (VRL) en los
  eventos para agregar, actualizar o eliminar atributos y etiquetas en un solo procesador
further_reading:
- link: /events/pipelines_and_processors/
  tag: Documentación
  text: Canalizaciones y pipelines
- link: https://vector.dev/docs/reference/vrl/
  tag: Sitio externo
  text: Referencia de Vector Remap Language (VRL)
- link: https://vector.dev/docs/reference/vrl/functions/
  tag: Sitio externo
  text: Referencia de funciones de VRL
title: Procesador VRL
---
{{< callout url="#" btn_hidden="true" header="¡Únase a la vista previa!" >}}
El procesador VRL para Event Management está en versión preliminar. Comuníquese con su equipo de cuenta de Datadog para solicitar acceso.
{{< /callout >}}

## Descripción general {#overview}

Utilice el procesador VRL para ejecutar un script personalizado de [Vector Remap Language (VRL)][1] en cada evento que pase por una canalización. Un solo script puede aplicar varias operaciones. Por ejemplo, puede reescribir el mensaje o título del evento, agregar etiquetas, establecer una clave de agregación y agregar o eliminar atributos personalizados.

## Cree un procesador VRL {#create-a-vrl-processor}

1. Vaya a [Event Management Pipelines][2] y abra la canalización donde desea agregar el procesador.
1. Agregue un procesador y seleccione {{< ui >}}VRL Processor{{< /ui >}} como el tipo de procesador.
1. Asigne un nombre al procesador. Si deja el nombre vacío, el procesador se guarda como `VRL Processor`.
1. Ingrese su script VRL. Para comenzar con un caso de uso común, haga clic en {{< ui >}}Add Library Function{{< /ui >}}. Para obtener más información, consulte la sección [Escribir un script VRL](#write-a-vrl-script).

    {{< img src="events/pipelines/vrl_processor_create.png" alt="Formulario del procesador VRL con el tipo de procesador, el nombre y un script VRL" style="width:80%;" >}}
1. Opcionalmente, pruebe su script con un evento de muestra. Consulte la sección [Probar el script](#test-the-script).
1. Haga clic en {{< ui >}}Add{{< /ui >}} (o en {{< ui >}}Save{{< /ui >}} al editar un procesador existente).

   El script se valida cuando guarda el procesador. Si el script no se compila, llama a una función bloqueada o escribe en un campo que no puede actualizar, aparece un error debajo del editor de scripts con la línea y la columna del problema.

## Escriba un script VRL {#write-a-vrl-script}

Su script VRL personalizado puede leer, actualizar y eliminar campos y atributos de eventos.

El procesador aplica las actualizaciones de un script solo si todo el script se ejecuta correctamente. Si el script no se ejecuta correctamente, el procesador no aplica ninguna de sus actualizaciones. Por ejemplo, esto sucede cuando una función llamada con `!` falla o el script establece un valor que un campo no acepta. El evento no se descarta y continúa a través del resto de la canalización sin las actualizaciones de este procesador. Para otras restricciones sobre lo que puede hacer un script, consulte la sección [Limitaciones](#limitations).

### Acceso a los campos de evento {#access-event-fields}

El script ve el evento como un objeto en `.`. Para acceder a un campo de evento, use `.` seguido de su ruta, como `.title`, `.custom.region`, `.message` o `.tags`.

Puede leer cualquier campo disponible. Para obtener la lista de campos de evento que puede actualizar, consulte la sección [Actualizar campos de evento](#update-event-fields).

### Actualizar campos de evento {#update-event-fields}

Puede actualizar un evento estableciendo un nuevo valor para un campo existente, agregando atributos personalizados o eliminando ciertos campos o atributos.

La siguiente tabla enumera los campos que puede actualizar. Los campos que no están en la tabla no se pueden actualizar.

Para cada campo, la tabla muestra:

- **Categoría de evento**: si el campo se aplica a eventos de alerta, eventos de cambio o a todos los eventos.
- **Operaciones permitidas**: si puede escribir en el campo, eliminarlo o ambas cosas.
- **Valores aceptados**: el tipo o los valores que puede establecer para el campo. Cuando actualiza un campo, el valor que asigne debe coincidir con los valores aceptados del campo. Por ejemplo, `priority` acepta una cadena, por lo que `.priority = 1` no está permitido.

| Campo | Categoría de evento | Operaciones permitidas | Valores aceptados |
|-------|----------------|--------------------|-----------------|
| `message` | Todos | Escritura | Cadena |
| `tags` | Todos | Escritura | Arreglo de `key:value` cadenas |
| `title` | Todos | Escritura | Cadena |
| `service` | Todos | Escritura | Cadena |
| `aggregation_key` | Todos | Escritura | Cadena |
| `custom` | Alerta | Escritura, eliminación | Objeto que contiene sus atributos personalizados para eventos de alerta. Use `change_metadata` para crear atributos personalizados para eventos de cambio. |
| `status` | Alerta | Escritura | `ok`, `warn` o `error` |
| `priority` | Alerta | Escritura | `"1"`, `"2"`, `"3"`, `"4"` o `"5"` (como cadena) |
| `links` | Alerta | Escritura | Arreglo de objetos. Cada `category` debe ser `runbook`, `documentation`, `dashboard` o `resource`. |
| `change_metadata` | Cambio | Escritura, eliminación | Objeto que contiene sus atributos personalizados para eventos de cambio. Use `custom` para crear atributos personalizados para eventos de alerta. |
| `author` | Cambio | Escritura | Objeto. `type` debe ser `system`, `user`, `api` o `automation`. |
| `changed_resource` | Cambio | Escritura | Objeto. `type` debe ser un [tipo de recurso cambiado admitido][4]. |
| `impacted_resources` | Cambio | Escritura | Arreglo de objetos. Cada `type` debe ser un [tipo de recurso afectado admitido][4]. |
| `new_value`, `prev_value` | Cambio | Escritura | Objeto |

### Eliminar campos o atributos {#delete-fields-or-attributes}

Puede eliminar campos personalizados, atributos dentro de campos personalizados o elementos de un arreglo.

`.custom` y `.change_metadata` son los únicos campos que puede eliminar por completo. También puede eliminar cualquier atributo dentro de estos campos, como `del(.custom.raw_payload)`.

Puede eliminar claves o elementos de un arreglo en otros campos en los que se puede escribir, pero no puede eliminar el campo en sí. Por ejemplo, `del(.tags[0])` elimina la primera etiqueta.

### Filtrar eventos en el script {#filter-events-in-the-script}

De forma predeterminada, el script se ejecuta en cada evento que coincide con el [filtro de canalización][3]. El procesador VRL no tiene su propio filtro.

Para aplicar actualizaciones a un subconjunto de esos eventos, utilice condiciones VRL como bloques `if` en su script. Por ejemplo:

```text
if includes(array!(.tags), "env:prod") {
  .priority = "1"
}
```

### Ejemplos {#examples}

#### Enriquecer un evento de alerta {#enrich-an-alert-event}

El siguiente script marca las notificaciones de recuperación como OK, aumenta la prioridad para los eventos de producción y agrega un atributo personalizado y una etiqueta de servicio:

```text
# Mark recovery notifications as OK and raise the priority for production events
if contains(string(.message) ?? "", "recovered") {
  .status = "ok"
}
if includes(array!(.tags), "env:prod") {
  .priority = "1"
}

# Add a custom attribute and a tag based on the service
.custom.team = "payments"
if exists(.service) {
  .tags = push(array!(.tags), "owner_service:" + to_string!(.service))
}
```

#### Analizar un mensaje JSON y guardar el resultado en atributos personalizados {#parse-a-json-message-into-custom-attributes}

El siguiente script analiza un mensaje JSON y guarda el resultado en un atributo personalizado. Si el mensaje no es un JSON válido, el script no realiza ninguna actualización en lugar de fallar:

```text
if is_string(.message) {
  parsed = parse_json(string!(.message)) ?? null
  if is_object(parsed) {
    .custom.payload = object!(parsed)
  }
}
```

#### Agregar contexto a un evento de cambio {#add-context-to-a-change-event}

El siguiente script agrega un atributo personalizado a un evento de cambio y añade un prefijo a su título:

```text
.change_metadata.reviewed_by = "release-bot"
.title = "[Deploy] " + string!(.title)
```

## Probar el script {#test-the-script}

Antes de guardar el procesador, puede obtener una vista previa de lo que hace su script en un evento de muestra. La prueba valida el script de la misma manera que cuando guarda el procesador.

<div class="alert alert-warning">Un script que pasa la validación aún puede fallar cuando se ejecuta en la canalización. Por ejemplo, puede establecer un valor que no coincide con los valores aceptados de un campo, como <code>.priority = 1</code>. Cuando esto sucede, el procesador no aplica ninguna de las actualizaciones del script.</div>

Para probar el script:

1. Pegue un evento de muestra como JSON en el panel {{< ui >}}Input{{< /ui >}}. Para comenzar desde un evento de alerta de ejemplo, presione la tecla Tab.

    También puede usar el objeto JSON de la pestaña {{< ui >}}Event Attributes{{< /ui >}} del panel lateral del evento. Para obtener más información, consulte [Navegar por Explorer][5]. Si su script usa `message` o `tags`, agregue esos campos en el nivel superior del JSON. El JSON del panel lateral no los incluye.

1. Haga clic en {{< ui >}}Run{{< /ui >}}.
1. Revise el evento transformado en el panel {{< ui >}}Output{{< /ui >}}. Los mensajes de funciones de registro como `log` aparecen en la pestaña {{< ui >}}Console{{< /ui >}}. Los errores de validación o de la ejecución del script en el evento de muestra aparecen en la pestaña {{< ui >}}Errors{{< /ui >}} y en el editor de scripts.

{{< img src="events/pipelines/vrl_processor_test_sample.png" alt="Prueba de un script VRL con un evento de alerta de muestra, con el evento transformado en la pestaña Output" style="width:80%;" >}}

## Limitaciones {#limitations}

Los scripts para procesadores VRL tienen las siguientes limitaciones:

- Los scripts pueden tener hasta 10 000 bytes. Para scripts que solo usan ASCII, esto es aproximadamente 10 000 caracteres. Los caracteres que no son ASCII usan más de un byte cada uno, lo que reduce el conteo máximo de caracteres.
- Las funciones falibles deben manejar sus errores, por ejemplo con `!` (como `parse_json!`), `??` o `result, err = ...`. Los scripts con errores no controlados no se compilan.
- Las siguientes funciones no están disponibles: `dns_lookup`, `encode_proto`, `get_env_var`, `get_hostname`, `get_secret`, `http_request`, `parse_proto`, `remove_secret`, `reverse_dns`, `set_secret`, `set_semantic_meaning` y `validate_json_schema`.
- Los campos que pertenecen a otra categoría de evento no están disponibles para el script. Por ejemplo, `.status` no está disponible en eventos de cambio. Las escrituras en estos campos se omiten y el resto del script sigue aplicándose.
- Los metadatos escritos con la ruta `%` no se guardan en el evento.
- Los valores de marca de tiempo no se pueden almacenar en el evento. Por ejemplo, `.custom.processed_at = now()` provoca un error de tiempo de ejecución, lo que significa que cualquier cambio de este procesador no se aplica. Primero convierta las marcas de tiempo a cadenas, como `format_timestamp!(now(), "%+")`.
- Los resultados anidados a más de 19 niveles de profundidad no se aplican.
- Los atributos cuyos nombres comienzan con un guion bajo (`_`) están reservados para Datadog y no están disponibles para el script.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://vector.dev/docs/reference/vrl/
[2]: https://app.datadoghq.com/event/settings/pipelines
[3]: /es/events/pipelines_and_processors/#create-a-pipeline
[4]: /es/api/latest/events/post-an-event/
[5]: /es/events/explorer/navigate/