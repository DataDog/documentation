---
aliases:
- /es/tests/explorer/search_syntax/
description: Aprenda a buscar todas sus ejecuciones de prueba en Test Optimization
  Explorer.
further_reading:
- link: /getting_started/search/
  tag: Documentación
  text: Introducción a la búsqueda en Datadog
- link: /tests/explorer/facets
  tag: Documentación
  text: Obtenga más información sobre las facetas
title: Sintaxis de búsqueda de Test Optimization Explorer
---
## Descripción general {#overview}

Un filtro de consulta se compone de términos y operadores.

Existen dos tipos de términos:

* Un **término único** es una sola palabra como `test` o `hello`.

* Una **secuencia** es un grupo de palabras entre comillas dobles, como `"hello dolly"`.

Para combinar varios términos en una consulta compleja, puede usar cualquiera de los siguientes operadores booleanos que distinguen entre mayúsculas y minúsculas:

| **Operador** | **Descripción**                                                                                        | **Ejemplo**                  |
|--------------|--------------------------------------------------------------------------------------------------------|------------------------------|
| `AND`        | **Intersección**: ambos términos están en los eventos seleccionados (si no se agrega nada, se toma AND de forma predeterminada) | authentication AND failure   |
| `OR`         | **Unión**: cualquiera de los términos está contenido en los eventos seleccionados                                             | authentication OR password   |
| `-`          | **Exclusión**: el siguiente término NO está en el evento (se aplica a cada búsqueda de texto sin formato individual)                                                  | authentication AND -password |

## Buscar en atributos y etiquetas {#search-on-attributes-and-tags}

No es necesario definir una faceta para buscar en atributos y etiquetas. Para buscar en un atributo específico, agregue `@` para especificar que está buscando en un atributo. Las búsquedas de atributos distinguen entre mayúsculas y minúsculas. Utilice la búsqueda de texto libre para obtener resultados que no distingan entre mayúsculas y minúsculas. 

Por ejemplo, si le interesa el atributo `git.repository.name` y desea filtrar por el valor `Datadog/documentation`, utilice `@git.repository.id:"github.com/Datadog/documentation"`.

La búsqueda de un valor de atributo que contiene caracteres especiales requiere que se escape o el uso de comillas dobles. Por ejemplo, para un atributo `my_attribute` con el valor `hello:world`, busque usando: `@my_attribute:hello\:world` o `@my_attribute:"hello:world"`.

Para coincidir con un solo carácter especial o espacio, utilice el comodín `?`. Por ejemplo, para un atributo `my_attribute` con el valor `hello world`, realice la búsqueda utilizando: `@my_attribute:hello?world`.

Para obtener más información sobre las etiquetas, consulte [Uso de etiquetas][2].

## Comodines {#wildcards}

### Multi-character Wildcard {#multi-character-wildcard}

Para realizar una búsqueda Wildcard de varios caracteres, utilice el símbolo `*` de la siguiente manera:

* `service:web*` coincide con cada mensaje de registro que tiene un servicio que comienza con `web`.
* `web*` coincide con todos los mensajes de registro que comienzan con `web`.
* `*web` coincide con todos los mensajes de registro que terminan con `web`.

Las búsquedas con Wildcard funcionan dentro de tags y atributos (con faceta o sin ella) con esta sintaxis. Esta consulta devuelve todos los servicios que terminan con la cadena `mongo`:
<p> </p>
<p></p>

```
test.service:*mongo
```

### Wildcard de búsqueda {#search-wildcard}

Al buscar un valor de atributo o etiqueta que contenga caracteres especiales o que requiera secuencias de escape o comillas dobles, utilice el Wildcard `?` para coincidir con un solo carácter especial o espacio. Por ejemplo, para buscar un atributo `my_attribute` con el valor `hello world`: `@my_attribute:hello?world`.
<p> </p>

## Valores numéricos {#numerical-values}

Para buscar en un atributo numérico, primero [agréguelo como faceta][1]. Luego puede usar operadores numéricos (`<`, `>`, `<=` o `>=`) para realizar una búsqueda en facetas numéricas.

Por ejemplo, para recuperar todas las ejecuciones de prueba que tengan una duración de más de una semana, utilice: `@duration:>=7days`.

## Etiquetas {#tags}

Sus ejecuciones de prueba heredan etiquetas de [hosts][3] e [integraciones][4] que las generan. También se pueden usar en la búsqueda y como facetas:

* `test` está buscando la cadena "test".
* `env:(prod OR test)` coincide con todas las ejecuciones de prueba con la etiqueta `env:prod` o la etiqueta `env:test`.
* `(env:prod AND -version:beta)` coincide con todas las ejecuciones de prueba que contienen la etiqueta `env:prod` y que no contienen la etiqueta `version:beta`.

Si sus etiquetas no siguen las [mejores prácticas de etiquetas][5] y no utilizan la sintaxis `key:value`, utilice esta consulta de búsqueda: `tags:<MY_TAG>`.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/tests/explorer/facets
[2]: /es/getting_started/tagging/using_tags
[3]: /es/infrastructure
[4]: /es/integrations
[5]: /es/getting_started/tagging/#define-tags