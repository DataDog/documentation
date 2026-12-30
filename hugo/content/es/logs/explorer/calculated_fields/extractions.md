---
description: Extraiga valores de sus registros al momento de la consulta usando patrones
  Grok o regex en Log Explorer.
further_reading:
- link: /logs/explorer/calculated_fields/
  tag: Documentación
  text: Obtenga más información sobre Calculated Fields
title: Extractions
---
## Descripción general {#overview}

Calculated Fields Extractions le permite aplicar reglas de parseo al momento de la consulta en Log Explorer. Esto le permite extraer valores de mensajes o atributos de registro sin procesar sin modificar las canalizaciones ni volver a ingerir datos. Puede generar reglas de extracción automáticamente con [Tap to Parse](#tap-to-parse) o definir manualmente sus propios patrones Grok o regex para satisfacer sus necesidades específicas. Puede escribir un patrón de extracción como una [expresión Grok](#grok) o como una [expresión regular (regex)](#regex) con grupos de captura con nombre.

Las extracciones se ejecutan antes que las fórmulas, por lo que una fórmula de campo calculado puede hacer referencia a un campo que produce una extracción. Lo inverso no es posible: no puede extraer datos de un campo calculado.

Para crear un Calculated Field Extraction, consulte [Create a calculated field][1].

## Tap to Parse {#tap-to-parse}

{{< site-region region="gov,gov2" >}}<div class="alert alert-warning">Tap to Parse no está disponible para {{< region-param key="dd_site_name" >}}.</div>{{< /site-region >}}

Use Tap to Parse para generar una regla de extracción a partir de sus datos de registro automáticamente. Datadog analiza su mensaje de registro y genera una regla Grok o un patrón regex.

{{< img src="/logs/explorer/calculated_fields/extractions/calculated_fields_parse_ai.png" alt="Ejemplo de Tap to Parse en Calculated Fields de Datadog" style="width:100%;" >}}

Hay dos formas de acceder a Tap to Parse desde el panel lateral del registro:

1. Haga clic en {{< ui >}}Tap{{< /ui >}} junto al botón de copiar.
2. Resalte una parte específica del mensaje de registro y haga clic en {{< ui >}}Tap{{< /ui >}} en el menú emergente.

Cuando hace clic en {{< ui >}}Tap{{< /ui >}}, Datadog completa automáticamente el formulario Calculated Field:

1. {{< ui >}}Extract from{{< /ui >}}: De forma predeterminada, el mensaje de registro completo. Puede cambiar el menú desplegable para analizar atributos individuales en su lugar.
2. {{< ui >}}Log sample{{< /ui >}}: Se completa automáticamente con el registro seleccionado.
3. {{< ui >}}Parsing rule{{< /ui >}}: Se genera automáticamente a partir de la muestra de registro.

Revise y modifique la regla generada según sea necesario. Puede editarla manualmente o hacer clic en {{< ui >}}Generate a new rule{{< /ui >}} para que Datadog lo intente de nuevo. También puede modificar, insertar o reemplazar el registro de muestra para probar su regla con diferentes formatos de registro.

<div class="alert alert-tip">Utilice los botones de pulgar hacia arriba o hacia abajo para proporcionar comentarios integrados y ayudar a mejorar la función.</div>

## Tipos de patrón {#pattern-types}

Escriba un patrón de extracción en Grok o en regex.

### Grok {#grok}

Los campos de extracción utilizan patrones Grok para identificar y capturar valores de un atributo de registro. Un patrón Grok se compone de uno o más tokens en la forma:

```
%{PATTERN_NAME:field_name}
```
- `PATTERN_NAME`: Una coincidencia Grok.
- `field_name`: El nombre del Calculated Field extraído.

Puede encadenar varios patrones para el parseo de mensajes de registro complejos.

<div class="alert alert-warning">El parseo Grok en tiempo de consulta en el <a href="/logs/explorer/calculated_fields/">Log Explorer</a> admite un conjunto limitado de funciones. Admite los matchers <strong>data</strong>, <strong>integer</strong>, <strong>notSpace</strong>, <strong>number</strong> y <strong>word</strong>, así como los filtros <strong>number</strong> y <strong>integer</strong>. Para necesidades de parseo a largo plazo, defina una canalización de registros.</div>

El parseo Grok en tiempo de consulta en el Log Explorer admite un subconjunto limitado de coincidencias y filtros. Cada coincidencia o filtro se utiliza en un patrón Grok con el formato:

```
%{MATCHER:field_name}
```

#### Matchers {#matchers}

| Coincidencia | Ejemplo de patrón Grok |
| ------- | -------------------- |
| `data`<br>_Cualquier secuencia de caracteres (no codiciosa)_ | `status=%{data:status}` |
| `word`<br>_Caracteres alfanuméricos_ | `country=%{word:country}` |
| `number`<br>_Números de punto flotante_ | `value=%{number:float_val}` |
| `integer`<br>_Valores enteros_ | `count=%{integer:count}` |
| `notSpace`<br>_Caracteres que no son espacios en blanco_ | `path=%{notSpace:request_path}` |

#### Filtros {#filters}
Aplique filtros para convertir los valores extraídos en tipos numéricos. Los filtros utilizan la misma sintaxis de patrón que las coincidencias.

| Filtro | Ejemplo de patrón Grok |
| ------ | -------------------- |
| `number`<br>_Analiza cadenas numéricas como números_ | `latency=%{number:lat}` |
| `integer`<br>_Analiza cadenas numéricas como enteros_ | `users=%{integer:user_count}` |

#### Ejemplo {#example}

**Línea de registro**:

```
country=Brazil duration=123ms path=/index.html status=200 OK
```

**Regla grok de extracción**:

```
country=%{word:country} duration=%{integer:duration} path=%{notSpace:request_path} status=%{data:status}
```
**Resulting Calculated Fields**:
- `#country = Brazil`
- `#duration = 123`
- `#request_path = /index.html`
- `#status = 200 OK`

### Regex {#regex}

Los valores extraídos siempre son cadenas. A diferencia de una regla Grok como `%{integer:status}`, la extracción mediante regex no convierte los tipos. Para usar un valor extraído como número, haga referencia a él en una fórmula aritmética.

#### Sintaxis admitida {#supported-syntax}

| Característica | Ejemplo | Descripción |
|---|---|---|
| Texto literal | `error` | Los caracteres literales |
| Cualquier carácter | `.` | Cualquier carácter excepto un salto de línea |
| Clases de caracteres | `[a-z0-9]`, `[^abc]` | Cualquier carácter del conjunto o cualquier carácter que no esté en el conjunto |
| Clases abreviadas | `\d`, `\w`, `\s`, `\D`, `\W`, `\S` | Un dígito, un carácter de palabra o un carácter de espacio en blanco y sus negaciones |
| Clases de propiedades Unicode | `\p{L}+` | Caracteres por propiedad Unicode, como cualquier letra |
| Alternancia | `error\|timeout` | Cualquiera de las alternativas |
| Grupos | `(error\|timeout)`, `(?:error\|timeout)` | Agrupan parte de un patrón. `(?:…)` grupos sin captura |
| Grupos de captura con nombre | `(?<status>\d+)` | Captura la coincidencia bajo un nombre. Necesarios para la extracción |
| Cuantificadores | `a*`, `a+`, `a?`, `a{2,4}` | Repetición. `*` coincide con cero o más, `+` coincide con al menos uno, `?` hace que el elemento sea opcional y `{m,n}` establece un rango. Coincide con la mayor cantidad posible |
| Cuantificadores perezosos | `.*?end` | La misma repetición, pero coincidiendo con la menor cantidad posible |
| Anclas | `^ERROR`, `timeout$` | De forma predeterminada, el inicio o el final de todo el valor |
| Límites de palabra | `\berror\b` | Una posición entre un carácter de palabra y uno que no lo es, por lo que `error` coincide pero `errors` no |
| Escapes de caracteres | `\n`, `\r`, `\t` | Salto de línea, retorno de carro, tabulación |
| Escapes de metacaracteres | `\.`, `\*`, `\(` | El carácter en sí mismo, en lugar de su significado especial |

Solo se admiten las construcciones enumeradas aquí. Un patrón que utilice cualquier otra construcción podría ejecutarse, pero su comportamiento no está garantizado.

Un valor puede contener varias líneas, como una traza de pila. Para hacer coincidir un salto de línea con `.`, agregue `(?s)` al inicio del patrón. Para hacer coincidir `^` y `$` con el inicio y el final de cada línea, agregue `(?m)` al inicio del patrón.

Escriba los patrones con una sola barra invertida, como se muestra. En las [funciones regex de fórmulas][2], un patrón es un argumento de cadena entre comillas y cada barra invertida debe duplicarse.

#### Reglas de grupos de captura {#capture-group-rules}

Un patrón debe seguir estas reglas:

- Debe contener al menos un grupo de captura.
- Cada grupo de captura debe tener un nombre.
  - Use `(?<name>…)`, no `(…)`.
  - Use `(?:…)` para agrupar sin crear un campo.
- Cada nombre debe ser único. El nombre se convierte en el nombre del campo extraído.
- Cada nombre debe comenzar con una letra y contener solo letras y dígitos (`[A-Za-z][A-Za-z0-9]*`). Nombres como `client_ip`, `http.status` o `client-ip` no son nombres de grupo de captura válidos.

#### Ejemplo {#example-1}

**Línea de registro**:

```plaintext
10.0.0.14 GET /api/v1/orders 503
```

**Patrón de expresión regular**:

```plaintext
(?<ip>\S+) (?<method>\S+) /api/(?:v\d+)/(?<resource>\S+) (?<status>\d+)
```

Este patrón sigue las reglas de los grupos de captura:

- Cuatro grupos tienen un nombre: `ip`, `method`, `resource` y `status`.
- Cada nombre es único.
- Cada nombre utiliza solo letras y dígitos.
- El grupo `(?:v\d+)` no tiene nombre. Agrupa el segmento de versión, pero no crea un campo.

**Resulting Calculated Fields**:

- `#ip = 10.0.0.14`
- `#method = GET`
- `#resource = orders`
- `#status = 503`

Puede filtrar, agrupar y ordenar por los campos extraídos. Los registros en los que el patrón no coincide no tienen ningún valor en esos campos.

#### Patrones no válidos {#invalid-patterns}

Cada patrón a continuación infringe una regla de grupo de captura.

| Patrón | Problema |
|---|---|
| `(?:\S+) (?:\S+) (?:\S+) (?:\S+)` | No hay grupo con nombre. Un patrón necesita al menos uno. |
| `(?<ip>\S+) (?<ip>\S+)` | El nombre `ip` se utiliza dos veces. Cada nombre debe ser único. |
| `(?<client_ip>\S+)` | El nombre tiene un guion bajo. Un nombre solo puede tener letras y dígitos. |
| `(?<1status>\d+)` | El nombre comienza con un dígito. Un nombre debe comenzar con una letra. |

#### Rendimiento del patrón {#pattern-performance}

Datadog encuentra una coincidencia para un patrón con mayor rapidez cuando puede determinar dónde debe comenzar esa coincidencia. Un patrón que comienza con `^` o con texto literal le proporciona ese punto de partida. Un patrón que comienza con `.*` no lo hace, por lo que se intenta en cada posición del valor.

Para un valor corto, la diferencia es insignificante. En un valor grande, como una traza de pila, un patrón sin anclaje puede ralentizar la consulta. También puede hacer que la consulta falle con un error en lugar de no devolver ninguna coincidencia. Ancle el patrón con `^` donde el valor tenga un inicio predecible y evite envolver un literal en `.*` por ambos lados.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/logs/explorer/calculated_fields/#create-a-calculated-field
[2]: /es/logs/explorer/calculated_fields/formulas/#regex