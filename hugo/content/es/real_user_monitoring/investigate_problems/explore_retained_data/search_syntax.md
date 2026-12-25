---
aliases:
- /es/real_user_monitoring/explorer/search_syntax/
description: Aprenda la sintaxis de búsqueda de RUM Explorer, incluidos los términos,
  operadores y la lógica booleana, para crear consultas complejas que filtren eventos.
further_reading:
- link: /getting_started/search/
  tag: Documentación
  text: Introducción a la búsqueda en Datadog
- link: /real_user_monitoring/investigate_problems/explore_retained_data/search/
  tag: Documentación
  text: Busque sus eventos
title: Sintaxis de búsqueda
---
## Descripción general {#overview}

Una consulta se compone de términos y operadores.

Existen dos tipos de términos:

* Un **término único** es una sola palabra como `test` o `hello`.

* Una **secuencia** es un grupo de palabras entre comillas dobles, como `"hello dolly"`.

Para combinar varios términos en una consulta compleja, puede usar cualquiera de los siguientes operadores booleanos:

| **Operador** | **Descripción**                                                                                       |
|--------------|-------------------------------------------------------------------------------------------------------|
| `AND`        | **Intersección**: Ambos términos están en las vistas seleccionadas (si no se agrega nada, se usa AND de forma predeterminada). |
| `OR`         | **Unión**: Cualquiera de los términos está contenido en las vistas seleccionadas.                                             |
| `-`          | **Exclusión**: El siguiente término no está en la vista.                                                  |

## Autocompletado {#autocomplete}

Utilice la funcionalidad de autocompletado de la barra de búsqueda para completar sus consultas con valores existentes.

{{< img src="real_user_monitoring/explorer/search/search_bar_autocomplete2.png" alt="Autocompletado de la barra de búsqueda" style="width:90%;" >}}

## Escapar caracteres especiales {#escape-special-characters}

Para buscar un valor de faceta que contiene caracteres especiales, es necesario escaparlos o usar comillas dobles. Los siguientes caracteres se consideran especiales: `?`, `>`, `<`, `:`, `=`,`"`, `~`, `/` y `\`; deben escaparse con el carácter `\`.

Se aplica la misma lógica a los espacios dentro de los nombres de facetas de las vistas. Las facetas de las vistas no deben contener espacios, pero si los contienen, los espacios deben escaparse. 

Por ejemplo, si una faceta se llama `user.first name`, realice una búsqueda por faceta escapando el espacio: `@user.first\ name:myvalue`.

## Comodines {#wildcards}

Para realizar una búsqueda con comodín de varios caracteres, utilice el símbolo `*`. Por ejemplo, `@http.url:https:\/\/*` coincide con cada vista que tenga una URL que comience con `https://`.

## Valores numéricos {#numerical-values}

Utilice `<`, `>`, `<=` o `>=` para realizar una búsqueda en atributos numéricos. Por ejemplo, recupere todas las sesiones con más de cinco errores: `@session.error.count:>5`.

Puede buscar un atributo numérico dentro de un rango específico. Por ejemplo, recupere todas las sesiones con un recuento de errores entre tres y diez: `@session.error.count:[3 TO 10]`.

## Ejemplos de búsqueda {#search-examples}

`@view.url_path:"/department/sofas"`
: Busca todas las vistas que contengan `/department/sofas` en el atributo `@view.path`.

`@view.url_path:\/department\/sofas\/*`
: Busca todas las vistas que contengan un valor en el atributo `view.path` que comience con `/department/sofas/`.

`@view.loading_time:[1s TO 3s] @view.url_path:\/department\/sofas\/*`
: Busca todas las vistas cuyo `loading_time` esté entre uno y tres segundos y cuyo atributo `@view.url_path` tenga un valor que comience con `/department/sofas/`.

## Búsquedas guardadas {#saved-searches}

[Saved Views][1] contienen su consulta de búsqueda, columnas, orden de clasificación, rango de tiempo y facetas.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/real_user_monitoring/investigate_problems/explore_retained_data/saved_views