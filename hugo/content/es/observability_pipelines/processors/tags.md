---
aliases:
- /es/observability_pipelines/processors/tag_control/logs/
description: Aprenda a usar el procesador de etiquetas para excluir o incluir etiquetas
  específicas en la matriz de etiquetas de Datadog para registros del Datadog Agent.
disable_toc: false
products:
- icon: logs
  name: Registros
  url: /observability_pipelines/configuration/?tab=logs#pipeline-types
title: Procesador de etiquetas
---
{{< product-availability >}}

## Descripción general {#overview}

Para registros provenientes del Datadog Agent, use este procesador para excluir o incluir etiquetas específicas en la matriz de etiquetas (`ddtags`) de Datadog. Las etiquetas que se excluyen o no se incluyen se descartan y pueden reducir su volumen de registros salientes.

El procesador busca coincidencias entre etiquetas solo por su clave. Cuando excluye o incluye una clave de etiqueta, todas las etiquetas con esa clave se descartan o se conservan, independientemente de sus valores. Por ejemplo, excluir la clave de etiqueta `env` descarta `env:prod`, `env:staging` y `env` de la matriz `ddtags`.

La coincidencia de claves de etiqueta es exacta y distingue entre mayúsculas y minúsculas. Por ejemplo, la clave de etiqueta `env` no coincide con `Env:prod`. Si una etiqueta contiene varios signos de dos puntos, la clave de etiqueta es todo lo que está antes del primer signo de dos puntos. Por ejemplo, la clave de etiqueta para `a:b:c` es `a`.

**Nota**: Este procesador solo conserva o descarta etiquetas que ya existen en la matriz `ddtags`. No agrega nuevas etiquetas ni atributos a un registro. Para agregar un nuevo atributo a un registro, use el procesador [Edit Fields][2].

## Configuración {#setup}

Para configurar el procesador:

1. Defina un {{< ui >}}filter query{{< /ui >}}. Consulte [Logs Search Syntax][1] para obtener más información.
   - Solo se procesan los registros que coinciden con el filtro.
   - Todos los registros, independientemente de si coinciden con la consulta de filtro, se envían al siguiente paso de la canalización.
1. (Opcional) Pegue una matriz de etiquetas de Datadog de muestra en el campo {{< ui >}}Input Datadog Tags array{{< /ui >}}, como `["env:prod", "service:web", "team"]`. El procesador extrae las claves de etiqueta de la matriz (`env`, `service` y `team` en este ejemplo) y las enumera para que pueda seleccionarlas en el siguiente paso. Los valores de etiqueta en la matriz no se utilizan y la matriz no filtra etiquetas por pares `key:value` específicos.
1. En la sección {{< ui >}}Configure tags{{< /ui >}}, elija si desea {{< ui >}}Exclude tags{{< /ui >}} o {{< ui >}}Include tags{{< /ui >}}. Luego, seleccione las claves de etiqueta que desea configurar de la lista o agregue claves de etiqueta manualmente. **Nota**: Puede seleccionar hasta 100 claves de etiqueta.

## Solución de problemas {#troubleshooting}

### Las etiquetas no se filtran y el Worker registra un error {#tags-are-not-filtered-and-the-worker-logs-an-error}

El procesador solo filtra `ddtags` cuando su valor es una matriz de cadenas, como `["env:prod", "team"]`. Si `ddtags` es de cualquier otro tipo de datos o es una matriz que contiene un elemento que no es una cadena, el procesador deja todo el valor `ddtags` sin cambios. El registro aún se envía al siguiente paso en la canalización. El Worker registra el siguiente error:

```
Failed to apply datadog tags processing, leaving value as is.
```

El error incluye la razón `Value at source must be an array of strings.` e incrementa la métrica `component_errors_total` con la etiqueta `error_code:did_not_apply_datadog_tags_processing`.

Para resolver este problema, verifique si un procesador anterior en la canalización, como [Edit Fields][2] o [Custom Processor][3], modifica el campo `ddtags`.

### Algunos registros pasan sin cambios y sin generar un error {#some-logs-pass-through-unchanged-without-an-error}

Si un registro no tiene un campo `ddtags`, el procesador omite el registro sin registrar un error. Los registros que no provienen del Datadog Agent normalmente no tienen un campo `ddtags`. Los registros que no coinciden con la consulta de filtro del procesador también se envían al siguiente paso sin cambios.

### Se eliminan todas las etiquetas de un registro {#all-tags-are-removed-from-a-log}

Si selecciona {{< ui >}}Include tags{{< /ui >}} y un registro no tiene ninguna de las claves de etiqueta seleccionadas, el procesador elimina todas las etiquetas del registro. El campo `ddtags` del registro se convierte en una matriz vacía (`[]`). El registro aún se envía al siguiente paso en la canalización. Verifique que las claves de etiqueta seleccionadas coincidan exactamente con las claves de etiqueta en sus registros, incluyendo mayúsculas y minúsculas.

### No puede agregar una clave de etiqueta manualmente {#you-cant-add-a-tag-key-manually}

Si no puede agregar una clave de etiqueta en la sección {{< ui >}}Configure tags{{< /ui >}}, la clave contiene caracteres no válidos. Las claves de etiqueta solo pueden contener letras ASCII, números, guiones bajos (`_`), guiones (`-`), puntos (`.`) y barras diagonales (`/`). Las claves de etiqueta no pueden estar vacías ni contener dos puntos o espacios. Por ejemplo, ingrese `env` en lugar de `env:prod`.

[1]: /es/observability_pipelines/search_syntax/logs/
[2]: /es/observability_pipelines/processors/edit_fields/
[3]: /es/observability_pipelines/processors/custom_processor/