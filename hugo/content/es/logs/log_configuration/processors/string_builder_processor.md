---
description: Agregue un nuevo atributo con el resultado de una plantilla proporcionada
further_reading:
- link: /logs/log_configuration/pipelines
  tag: Documentación
  text: Descubra Datadog Pipelines
processor_type: string-builder-processor
title: Procesador de generador de cadenas
---
## Descripción general {#overview}

Utilice el string builder processor para agregar un nuevo atributo (sin espacios ni caracteres especiales) a un registro con el resultado de la plantilla proporcionada. Esto permite la agregación de diferentes atributos o cadenas sin procesar en un solo atributo.

La plantilla se define tanto por texto sin procesar como por bloques con la sintaxis `%{attribute_path}`.

**Notas**:

* Este procesador solo acepta atributos con valores o una matriz de valores en el bloque (vea ejemplos en la sección de UI a continuación).
* Si un atributo no se puede utilizar (objeto o matriz de objetos), se reemplaza por una cadena vacía o se omite toda la operación, dependiendo de su selección.
* Si un atributo de destino ya existe, se sobrescribe con el resultado de la plantilla.
* Los resultados de una plantilla no pueden exceder los 1024 caracteres.

## Casos de uso {#use-cases}
- Muestre un mensaje que incluya el usuario y la acción, como en los registros de GSuite, donde String Builder construye un atributo que contiene `Actor %{usr.email} performed an event %{evt.name}`.
- Reconstruya una URL, facilitando la navegación a una aplicación externa.


## Configuración {#setup}

Defina el string builder processor en la [página {{< ui >}}Pipelines{{< /ui >}}][1]:

{{< img src="logs/log_configuration/processor/stringbuilder_processor.png" alt="String builder processor" style="width:80%;">}}

Con el siguiente registro, utilice la plantilla `Request %{http.method} %{http.url} was answered with response %{http.status_code}` para devolver un resultado. Por ejemplo:


```json
{
  "http": {
    "method": "GET",
    "status_code": 200,
    "url": "https://app.datadoghq.com/users"
  },
  "array_ids": [123, 456, 789],
  "array_users": [
    {"first_name": "John", "last_name": "Doe"},
    {"first_name": "Jack", "last_name": "London"}
  ]
}
```

Devuelve lo siguiente:

```text
Request GET https://app.datadoghq.com/users was answered with response 200
```

**Nota**: `http` es un objeto y no se puede utilizar en un bloque (`%{http}` falla), mientras que `%{http.method}`, `%{http.status_code}` o `%{http.url}` devuelven el valor correspondiente. Los bloques se pueden utilizar en matrices de valores o en un atributo específico dentro de una matriz.

* Por ejemplo, agregar el bloque `%{array_ids}` devuelve:

   ```text
   123,456,789
   ```

* `%{array_users}` no devuelve nada porque es una lista de objetos. Sin embargo, `%{array_users.first_name}` devuelve una lista de los `first_name` que contiene la matriz:

  ```text
  John,Jack
  ```

## Estado de los registros antes y después {#before-and-after-state-of-logs}

{{% collapse-content title="Ejemplo: construcción de un mensaje legible con String Builder Processor" level="h3" %}}

**Antes:**

```json
{
  "usr": {
    "email": "alice@example.com"
  },
  "evt": {
    "name": "file_deleted"
  },
  "file": {
    "id": "abc123"
  }
}
```

**String Builder Processor**

Cree un String Builder Processor para generar un mensaje de resumen más legible.


**Después del procesamiento:**

```json
{
  "usr": {
    "email": "alice@example.com"
  },
  "evt": {
    "name": "file_deleted"
  },
  "file": {
    "id": "abc123"
  },
  "summary": "Actor alice@example.com performed event file_deleted on file abc123"
}
```

Esto facilita mucho el filtrado, la búsqueda y la visualización de mensajes de auditoría orientados al usuario en paneles o flujos de trabajo.

{{% /collapse-content %}}


## API {#api}

Utilice el [punto de conexión de la Datadog Log Pipeline API][2] con la siguiente carga útil JSON del string builder processor:

```json
{
  "type": "string-builder-processor",
  "name": "<PROCESSOR_NAME>",
  "is_enabled": true,
  "template": "<STRING_BUILDER_TEMPLATE>",
  "target": "<TARGET_ATTRIBUTE>",
  "is_replace_missing": true
}
```

| Parámetro            | Tipo    | Requerido | Descripción                                                                                                                                       |
|----------------------|---------|----------|---------------------------------------------------------------------------------------------------------------------------------------------------|
| `type`               | Cadena  | Sí      | Tipo del procesador.                                                                                                                            |
| `name`               | Cadena  | No       | Nombre del procesador.                                                                                                                            |
| `is_enabled`         | Booleano | No       | Si el procesador está habilitado o no, el valor predeterminado es `false`.                                                                                          |
| `template`           | Cadena  | Sí      | Una fórmula con uno o más atributos y texto sin procesar.                                                                                               |
| `target`             | Cadena  | Sí      | El nombre del atributo que contiene el resultado de la plantilla.                                                                               |
| `is_replace_missing` | Booleano | No       | Si `true`, reemplaza todos los atributos faltantes de `template` con una cadena vacía. Si `false`, omite la operación para los atributos faltantes. Predeterminado: `false`. |


## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/logs/pipelines
[2]: /es/api/v1/logs-pipelines/