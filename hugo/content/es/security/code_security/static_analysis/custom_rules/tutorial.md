---
description: Aprenda a definir una regla personalizada dentro de Datadog.
title: Tutorial para crear una regla personalizada de análisis de código estático
---
Este tutorial muestra cómo escribir una regla personalizada para verificar código. El tutorial usa una regla muy sencilla que verifica si hay una llamada a una función de Python llamada `foo` con un argumento llamado `bar`.

Aquí está el código de muestra que queremos detectar:

```python
foo(bar)
```


## Paso 1: Cree un conjunto de reglas {#step-1-create-a-ruleset}

Vaya a [conjuntos de reglas personalizados][1] y cree un nuevo conjunto de reglas llamado `tutorial`.

{{< img src="/security/code_security/custom_rule_tutorial_ruleset.png" alt="Conjunto de reglas creado" style="width:100%;" >}}

## Paso 2: Cree una regla {#step-2-create-a-rule}

Cree una regla llamada `tutorial-rule`. Asegúrese de seleccionar el lenguaje `Python`.

### Paso 2.1: Pruebe la regla con un ejemplo {#step-21-test-the-rule-with-an-example}

Agregue un ejemplo de código para probar la regla. En cada modificación o actualización de la regla (captura de tree-sitter
o código de prueba), Datadog ejecutará la regla en el código y proporcionará comentarios.

Ingrese el nombre de archivo `test.py` y agregue el código a continuación.

```python
foo(bar)
foo(baz)
```

### Paso 2.2: Escriba una consulta de tree-sitter {#step-22-write-a-tree-sitter-query}

Escriba una [consulta de tree-sitter][2] que defina los nodos a capturar en el código. En el ejemplo actual,
el objetivo es capturar una llamada a función cuyo nombre sea `foo` y en la que alguno de sus argumentos sea `bar`.

La consulta de tree-sitter se muestra a continuación. Tiene tres capturas:
 - `funcName` captura el nombre de la función y ejecuta un predicado para verificar su nombre.
 - `arg` captura el nombre de los argumentos.
 - `func` captura la llamada a la función con todos los argumentos. Esto se utiliza para reportar la infracción en el código.

```
(call
    function: (identifier) @funcName
    arguments: (argument_list
        (identifier) @arg
    )
    (#eq? @funcName "foo")
    (#eq? @arg "bar")
)@func
```

### Paso 2.3: Escriba el código de la regla en JavaScript {#step-23-write-javascript-rule-code}

Escriba el código de JavaScript para reportar la infracción. El código primero obtiene las capturas (`func` y `funcName`), luego verifica si el nombre de la función es diferente de `foo` y, de ser así, termina su ejecución. Por último, reporta una infracción.

La infracción utiliza la gravedad y la categoría establecidas en la regla, por lo que `buildError` no las toma como argumentos.

```javascript
function visit(query, filename, code) {
  // Get the func captures so that we can know the line/col where to put a violation
  const func = query.captures["func"];

  // Get the funcname to later get the name of the function
  const funcNameNode = query.captures["funcName"];

  // Check if the name of the function is not foo. This is already done in the tree-sitter query
  // and here only to show how to use getCodeForNode
  const funcNameFromCode = getCodeForNode(funcNameNode, code);
  if (funcNameFromCode !== "foo") {
    return;
  }

  // Report a violation
  addError(
    buildError(
      func.start.line, func.start.col,
      func.end.line, func.end.col,
      "do not use bar as argument"
    )
  )
}
```


{{< img src="/security/code_security/custom_rule_tutorial_rule_created.png" alt="Regla creada" style="width:100%;" >}}


## Paso 3: Use la regla {#step-3-use-the-rule}

Para usar la regla, realice una de las siguientes acciones:
 - Cree un archivo `code-security.datadog.yaml` en la raíz de su repositorio con el conjunto de reglas.
 - Agregue la regla en [su configuración][3], ya sea a nivel de toda la organización o del repositorio.


Una configuración válida para usar este conjunto de reglas (y ningún otro conjunto de reglas) es la siguiente. Esta configuración deshabilita intencionalmente todos los conjuntos de reglas predeterminados, incluidos los conjuntos de reglas SAST nativos de IA:

```yaml
schema-version: v1.0
sast:
  use-default-rulesets: false
  use-rulesets:
    - tutorial
```

{{< img src="/security/code_security/custom_rule_tutorial_configuration2.png" alt="Configuración con regla personalizada" style="width:100%;" >}}

[1]: https://app.datadoghq.com/ci/code-analysis/static-analysis/custom-rulesets
[2]: https://tree-sitter.github.io/tree-sitter/using-parsers/queries/index.html
[3]: https://app.datadoghq.com/security/configuration/code-security/settings