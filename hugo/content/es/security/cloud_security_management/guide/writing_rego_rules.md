---
aliases:
- /es/security_platform/cloud_security_management/guide/writing_rego_rules/
further_reading:
- link: /security/default_rules
  tag: Documentación
  text: Explore las reglas de detección de configuración de nube predeterminadas de
    Posture Management
- link: /security/cloud_security_management/misconfigurations/frameworks_and_benchmarks
  tag: Guía
  text: Obtenga información sobre marcos de trabajo y puntos de referencia de la industria
is_beta: true
title: Escritura de reglas personalizadas con Rego
---
## Descripción general {#overview}

Open Policy Agent (OPA) proporciona [Rego][1], un lenguaje de políticas de código abierto con funciones versátiles de inspección de recursos para determinar la postura de seguridad en la nube. En Datadog, puede escribir reglas personalizadas con Rego para controlar la seguridad de su infraestructura. 

## El módulo de plantilla {#the-template-module}

La definición de una regla comienza con una [política][2] de Rego, definida dentro de un [módulo][3]. Cloud Security Misconfigurations utiliza una plantilla de módulo como la que se muestra a continuación para simplificar la escritura de reglas:

```rego
package datadog

import data.datadog.output as dd_output

import future.keywords.contains
import future.keywords.if
import future.keywords.in

eval(resource) = "skip" if {
    # Logic that evaluates to true if the resource should be skipped
} else = "pass" {
    # Logic that evaluates to true if the resource is compliant
} else = "fail" {
    # Logic that evaluates to true if the resource is not compliant
}

# This part remains unchanged for all rules
results contains result if {
	some resource in input.resources[input.main_resource_type]
	result := dd_output.format(resource, eval(resource))
}

```

Examine detenidamente cada parte de este módulo para comprender cómo funciona.

### Declaraciones de importación {#import-statements}

La primera línea contiene la declaración `package datadog`. Un [paquete][4] agrupa módulos de Rego en un solo espacio de nombres, lo que permite importar módulos de forma segura. Actualmente, importar módulos de usuario no es una función de las reglas personalizadas. Todas las reglas de gestión de postura se agrupan bajo el espacio de nombres `datadog`. Para que sus resultados se devuelvan correctamente, agrupe sus reglas bajo el espacio de nombres `package datadog`. 

```rego
import future.keywords.contains
import future.keywords.if
import future.keywords.in
```

Las siguientes tres declaraciones importan las palabras clave proporcionadas por OPA [`contains`][5], [`if`][6] y [`in`][7]. Estas palabras clave permiten definir reglas con una sintaxis más expresiva para mejorar la legibilidad. **Nota:** [No se recomienda][8] importar todas las palabras clave con `import future.keywords`.

```rego
import data.datadog.output as dd_output
```

La siguiente línea importa el método auxiliar de Datadog, que formatea sus resultados según las especificaciones del sistema de gestión de postura de Datadog. `datadog.output` es un módulo de Rego con un método de formato que espera su recurso como primer argumento y una cadena, `pass`, `fail` o `skip` como segundo argumento, que describe el resultado de la inspección de su recurso.

### Reglas {#rules}

Después de las declaraciones de importación viene la primera regla en el módulo de plantilla:

```rego
eval(resource) = "skip" if {
    resource.skip_me
} else = "pass" {
    resource.should_pass
} else = "fail" {
    true
}
```

La regla evalúa el recurso y proporciona el resultado como una cadena dependiendo del estado del recurso. Puede cambiar el orden de `pass`, `fail` y `skip` según sus necesidades. La regla anterior tiene `fail` como valor predeterminado, si `skip_me` y `should_pass` son falsos o inexistentes en su recurso. Alternativamente, puede hacer que `pass` sea el valor predeterminado: 

```rego
eval(resource) = "skip" if {
    resource.skip_me
} else = "fail" {
    resource.should_fail
} else = "pass" {
    true
}
```

### Resultados {#results}

La sección final del módulo de plantilla construye su conjunto de resultados:

```rego
# This part remains unchanged for all rules
results contains result if {
	some resource in input.resources[input.main_resource_type]
	result := dd_output.format(resource, eval(resource))
}
```

Esta sección recorre todos los recursos del tipo de recurso principal y los evalúa. Crea un arreglo de resultados para que el sistema de gestión de postura los procese. La palabra clave [some][9] declara la variable local `resource`, que proviene del arreglo de recursos principales. La regla `eval` se ejecuta en cada recurso, devolviendo un `pass`, `fail` o `skip`. La regla `dd_output.format` formatea el recurso y la evaluación correctamente para que sean procesados por la seguridad en la nube.

Esta sección de la política no necesita ser modificada. En su lugar, cuando selecciona su tipo de recurso principal en el menú desplegable {{< ui >}}Choose your main resource type{{< /ui >}} al clonar reglas, se inserta en esta sección de la política. También puede acceder al arreglo de sus recursos a través de `input.resources.some_resource_type`, reemplazando `some_resource_type` con el tipo de recurso principal que eligió, por ejemplo, `gcp_iam_policy`.

## Otras formas de escribir reglas {#other-ways-to-write-rules}

La plantilla le ayuda a comenzar a escribir reglas personalizadas. No es obligatorio que la siga. En su lugar, puede clonar una regla predeterminada existente o escribir su propia regla desde cero. Sin embargo, para que el sistema de gestión de postura interprete sus resultados, deben llamarse `results` en su módulo Rego y tener el siguiente formato:

```json
[
    {
        "result": "pass" OR "fail" OR "skip",
        "resource_id": "some_resource_id",
        "resource_type": "some_resource_type"
    }
]
```

## Reglas más complejas {#more-complex-rules}

El ejemplo de regla anterior evalúa indicadores básicos de verdadero o falso como `should_pass` en su recurso. Considere una regla que exprese una `OR` lógica, por ejemplo:

```rego
bad_port_range(resource) {
    resource.port >= 100
    resource.port <= 200
} else {
    resource.port >= 300
    resource.port <= 400
}
```

Esta regla se evalúa como verdadera si `port` está entre `100` y `200`, o entre `300` y `400`, inclusive. Para esto, puede definir su regla `eval` de la siguiente manera:

```rego
eval(resource) = "skip" if {
    not resource.port
} else = "fail" {
    bad_port_range(resource)
} else = "pass" {
    true
}
```

Esto omite el recurso si no tiene el atributo `port` y hace que no supere la evaluación si cae dentro de uno de los dos rangos "incorrectos". 

A veces desea examinar más de un tipo de recurso en su regla. Para hacer esto, puede seleccionar algunos tipos de recursos relacionados en el menú desplegable bajo {{< ui >}}Advanced Rule Options{{< /ui >}}. Luego puede acceder a los arreglos de recursos relacionados a través de `input.resources.related_resource_type`, reemplazando `related_resource_type` con cualquier recurso relacionado al que desee acceder.

Al escribir una política para más de un tipo de recurso, puede llevar mucho tiempo recorrer todas las instancias de un tipo de recurso relacionado para cada recurso principal. Consulte el siguiente ejemplo:

```rego
eval(iam_service_account) = "fail" if {
    some key in input.resources.gcp_iam_service_account_key
    key.parent == iam_service_account.resource_name
    key.key_type == "USER_MANAGED"
} else = "pass" {
    true
}

# This part remains unchanged for all rules
results contains result if {
	some resource in input.resources[input.main_resource_type]
	result := dd_output.format(resource, eval(resource))
}
```

Esta regla determina si existen instancias de `gcp_iam_service_account_key` que sean administradas por el usuario y coincidan con un `gcp_iam_service_account` (el recurso seleccionado como el tipo de recurso principal). Si la cuenta de servicio tiene una clave administrada por el usuario, produce un resultado `fail`. La regla `eval` se ejecuta en cada cuenta de servicio y recorre cada clave de cuenta de servicio para encontrar una que coincida con la cuenta, lo que resulta en una complejidad de `O(MxN)`, donde M es el número de cuentas de servicio y N es el número de claves de cuenta de servicio. 

Para mejorar significativamente la complejidad temporal, cree un [conjunto][10] de recursos principales de claves administradas por el usuario mediante una [comprensión de conjuntos][11]:

```rego
user_managed_keys_parents := {key_parent |
    some key in input.resources.gcp_iam_service_account_key
    key.key_type == "USER_MANAGED"
    key_parent = key.parent
}
```

Para averiguar si su cuenta de servicio tiene una clave administrada por el usuario, consulte el conjunto en tiempo `O(1)`:

```rego
eval(iam_service_account) = "fail" if {
    user_managed_keys_parents[iam_service_account.resource_name]
} else = "pass" {
    true
}
```

La nueva complejidad temporal es `O(M+N)`. Rego proporciona [comprensiones][12] de conjuntos, objetos y arreglos para ayudarle a crear [valores composite][13] para consultar.

## Más información {#find-out-more}

Lea la [documentación de Rego][2] para obtener más contexto sobre reglas, módulos, paquetes, comprensiones y para obtener orientación específica sobre cómo escribir reglas personalizadas.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://www.openpolicyagent.org/docs/latest/#rego
[2]: https://www.openpolicyagent.org/docs/latest/policy-language/
[3]: https://www.openpolicyagent.org/docs/latest/policy-language/#modules
[4]: https://www.openpolicyagent.org/docs/latest/policy-language/#packages
[5]: https://www.openpolicyagent.org/docs/latest/policy-language/#futurekeywordscontains
[6]: https://www.openpolicyagent.org/docs/latest/policy-language/#futurekeywordsif
[7]: https://www.openpolicyagent.org/docs/latest/policy-language/#futurekeywordsin
[8]: https://www.openpolicyagent.org/docs/latest/policy-language/#future-keywords
[9]: https://www.openpolicyagent.org/docs/latest/policy-language/#some-keyword
[10]: https://www.openpolicyagent.org/docs/latest/policy-language/#sets
[11]: https://www.openpolicyagent.org/docs/latest/policy-language/#set-comprehensions
[12]: https://www.openpolicyagent.org/docs/latest/policy-language/#comprehensions
[13]: https://www.openpolicyagent.org/docs/latest/policy-language/#composite-values