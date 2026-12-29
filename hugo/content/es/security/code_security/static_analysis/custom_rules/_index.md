---
algolia:
  tags:
  - static analysis
  - datadog static analysis
  - code quality
  - SAST
  - custom rule
description: Escriba reglas personalizadas de análisis estático para verificar la
  seguridad y la calidad de su código.
is_beta: false
title: Reglas personalizadas de Static Code Analysis (SAST)
---
{{% site-region region="gov,gov2" %}}
<div class="alert alert-warning">
    Code Security no está disponible para el {{< region-param key="dd_site_name" >}} sitio.
</div>
{{% /site-region %}}




[Datadog Static Code Analysis][1] le permite definir reglas de análisis estático como reglas personalizadas. Puede compartir estas reglas personalizadas dentro de su organización.

## Organización de reglas {#rule-organization}

Las reglas SAST se organizan dentro de conjuntos de reglas. Un conjunto de reglas es una colección de reglas. No existen restricciones
sobre cómo se organizan las reglas dentro de un conjunto de reglas. Por ejemplo, algunos usuarios podrían querer tener conjuntos de reglas para un lenguaje específico y otros para una categoría.

Un conjunto de reglas debe tener un nombre único que solo contenga letras, números y guiones (`-`). Ejemplos de nombres válidos
de conjuntos de reglas son `python-security`, `cobra-team-checks` o `my-company-security-checks`.

## Escriba reglas con la extensión de VS Code {#write-rules-with-the-vs-code-extension}

La [Datadog VS Code Extension][6] incluye DDSA Rule Editor para escribir y probar reglas personalizadas de forma interactiva.

{{< img src="security/code_security/static_analysis/rule-editor-vscode.mp4" alt="DDSA Rule Editor en VS Code" video=true style="width:100%;" >}}

### Requisitos previos {#prerequisites}

Instale la [Datadog VS Code Extension][6] desde el marketplace de VS Code y manténgala actualizada.

### Abra el editor {#open-the-editor}

**Para crear una nueva regla**, abra la paleta de comandos ({{< ui >}}Cmd+Shift+P{{< /ui >}} / {{< ui >}}Ctrl+Shift+P{{< /ui >}}) y ejecute:

```
Datadog: New DDSA Rule
```

**Para editar una regla existente**, haga clic derecho en cualquier archivo de regla `.yaml` en el explorador y seleccione {{< ui >}}Datadog Code Security{{< /ui >}} > {{< ui >}}Open in DDSA Rule Editor{{< /ui >}}.

El [repositorio de plantillas](#manage-rules-with-the-template-repository) incluye un archivo `.ddsainclude` que abre automáticamente los archivos YAML de reglas coincidentes en el editor.

### Paneles del editor {#editor-panels}

El editor tiene cuatro paneles:

| Panel | Descripción |
|-------|-------------|
| Superior izquierda | Consulta de Tree-sitter |
| Superior derecha | Muestra de código y resultados del escaneo |
| Inferior izquierda | Lógica de la regla de JavaScript |
| Inferior derecha | Visor de AST y salida de consola |

### Pruebe su regla {#test-your-rule}

A medida que escribe, las infracciones aparecen como subrayados ondulados en el panel de muestra de código en tiempo real. Para ejecutar su regla en un directorio completo, cambie a la pestaña {{< ui >}}Scan results{{< /ui >}} en el panel superior derecho.

### Metadatos de la regla {#rule-metadata}

La barra lateral plegable le permite establecer metadatos de la regla como nombre, descripción, categoría, gravedad y lenguaje antes de exportar.

### Guarde su regla {#save-your-rule}

- **Cmd/Ctrl+S**: Guardar en el archivo actual
- **Shift+Cmd/Ctrl+S**: Guardar como un archivo nuevo
- **Botón de exportar**: Valida los campos obligatorios y guarda como un archivo YAML

## Administre reglas con el repositorio de plantillas {#manage-rules-with-the-template-repository}

Como alternativa a la gestión de reglas personalizadas en Datadog, el repositorio de GitHub [datadog-custom-rules-template][5] proporciona un flujo de trabajo basado en Git para gestionar reglas personalizadas como código. Funciona junto con la [extensión de VS Code](#write-rules-with-the-vs-code-extension): escriba y pruebe reglas en la extensión, luego haga push a `main` para sincronizarlas con Datadog automáticamente.

### Comience {#get-started}

1. Haga clic en **Use this template** en el repositorio [datadog-custom-rules-template][5] para crear su propia copia.
2. Agregue sus credenciales de Datadog como secretos de GitHub. Consulte [Autenticación](#authentication).
3. Cambie el nombre de `rulesets/my-custom-rules/` o agregue nuevos directorios de conjuntos de reglas en `rulesets/`.
4. Haga push a `main`. La acción de GitHub carga sus reglas automáticamente.

### Autenticación {#authentication}

1. En su repositorio de GitHub, vaya a {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Secrets and variables{{< /ui >}} > {{< ui >}}Actions{{< /ui >}}.
2. Agregue tres secretos:
   - `DD_API_KEY` — su clave de API de Datadog
   - `DD_APP_KEY` — su clave de aplicación de Datadog
   - `DD_SITE` — el nombre de servidor de su [sitio de Datadog][7] (por ejemplo, `datadoghq.com`, `datadoghq.eu` o `us3.datadoghq.com`)

### Cómo funciona la sincronización {#how-sync-works}

En cada push a `main`, la acción de GitHub ejecuta `upload.py`, que:
- **Crea** conjuntos de reglas y reglas que son nuevos en el repositorio
- **Actualiza** conjuntos de reglas y reglas cuyo contenido ha cambiado
- **Elimina** conjuntos de reglas y reglas que se han eliminado del repositorio

Solo las reglas modificadas activan llamadas a la API; las reglas sin cambios se omiten.

Para ejecutar una sincronización manualmente, en su repositorio de GitHub, vaya a la pestaña {{< ui >}}Actions{{< /ui >}}, seleccione {{< ui >}}Upload Custom Rules{{< /ui >}} y haga clic en {{< ui >}}Run workflow{{< /ui >}}.

### Formato de archivo de reglas {#rule-file-format}

Cada directorio de conjunto de reglas contiene un `ruleset.yaml` y un archivo `.yaml` separado para cada regla.

**`ruleset.yaml`**

```yaml
name: my-org-custom-rules
short_description: One-line summary
description: Longer description of what this ruleset covers.
```

**Archivo de reglas**

```yaml
name: your-rule-name
short_description: One-line summary
description: Detailed description.
category: BEST_PRACTICES     # SECURITY | BEST_PRACTICES | CODE_STYLE | ERROR_PRONE | PERFORMANCE
severity: ERROR              # ERROR | WARNING | NOTICE | INFO
language: JAVASCRIPT
tree_sitter_query: <TREE_SITTER_QUERY>    # See Anatomy of a custom rule
code: |-                                  # See Anatomy of a custom rule
  function visit(node, filename, code) { <RULE_LOGIC> }
tests: []
is_published: false          # Set to true when the rule is ready for scans
```

## Anatomía de una regla personalizada {#anatomy-of-a-custom-rule}

Una regla personalizada se compone de tres componentes principales:
 - Una **consulta de tree-sitter** que captura qué elementos del AST verificar.
 - **Código JavaScript** que procesa los elementos del AST e informa las infracciones.
 - **Código de prueba** para probar la regla.

### Consulta de Tree-sitter {#tree-sitter-query}

Las reglas personalizadas utilizan [consultas de tree-sitter][3] para consultar el árbol de sintaxis abstracta (AST) del código y recuperar elementos para analizar. Los elementos del AST son capturados por la consulta utilizando el operador `@`.

Todos los nodos capturados de la consulta de tree-sitter se inyectan en el código JavaScript y se procesan posteriormente para
producir infracciones.

### Código JavaScript {#javascript-code}

El código JavaScript se define en una función `visit`. Esta función se activa en cada coincidencia de la consulta de tree-sitter.
Si una consulta de tree-sitter captura una llamada de función y el código analizado contiene 10 llamadas de función, la función `visit` se llama 10 veces y cada invocación tiene la captura de cada ocurrencia.

La función `visit` tiene la firma `visit(node, path, code)`:
 - `node` es el contexto de tree-sitter que se está comparando.
 - `path` es la ruta bajo análisis (útil para filtrar infracciones según la ruta o el nombre del archivo).
 - `code` es el código bajo análisis.

Para obtener un nodo capturado, utilice el atributo `captures` del primer argumento de la función `visit`. Por ejemplo, el código a continuación recupera el `functionName` de una consulta de tree-sitter. Cada elemento contiene los siguientes atributos:

 - `cstType`: el tipo de tree-sitter del nodo.
 - `start`: posición inicial del nodo. La posición contiene los atributos `line` y `col`.
 - `end`: posición final del nodo. La posición contiene los atributos `line` y `col`.
 - `text`: el contenido del nodo.

<div class="alert alert-danger"><code>line</code> y <code>col</code> los atributos comienzan en 1. Cualquier resultado con <code>line</code> o <code>col</code> establecido en 0 se ignora.</div>

```javascript
function visit(node, filename, code) {
  const functionNameNode = node.captures["functionName"];
  console.log("cst type");
  console.log(functionNameNode.cstType);
  console.log("start line");
  console.log(functionNameNode.start.line);
}
```

El analizador incluye algunas funciones auxiliares para ayudarle a escribir reglas:
 - `buildError(startLine, startCol, endLine, endCol, message)` genera un error.
 - `addError(error)` reporta un error.
 - `ddsa.getParent(node)` devuelve el padre del nodo dado, o `undefined` si el nodo es el nodo raíz.
 - `ddsa.getChildren(node)` devuelve una matriz de los hijos del nodo dado, o una matriz vacía si el nodo es un nodo hoja.

### Ejemplos de reglas {#rule-examples}

Todas las reglas predeterminadas de Datadog están disponibles en [Code Security][4]. Puede analizarlas y copiarlas fácilmente para crear sus propias reglas personalizadas.


[1]: https://app.datadoghq.com/ci/code-analysis
[2]: https://tree-sitter.github.io/
[3]: https://tree-sitter.github.io/tree-sitter/using-parsers/queries/index.html
[4]: https://app.datadoghq.com/ci/code-analysis/static-analysis/default-rulesets
[5]: https://github.com/DataDog/datadog-custom-rules-template
[6]: https://marketplace.visualstudio.com/items?itemName=Datadog.datadog-vscode
[7]: /es/getting_started/site/