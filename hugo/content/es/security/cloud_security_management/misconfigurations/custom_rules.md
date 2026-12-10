---
aliases:
- /es/security/cspm/custom_rules
- /es/security/misconfigurations/custom_rules
cascade:
  algolia:
    rank: 30
    subcategory: Cloud Security Posture Management
further_reading:
- link: security/cloud_security_management/guide/writing_rego_rules
  tag: Guía
  text: Empiece a escribir sus propias reglas de Rego
- link: security/default_rules
  tag: Documentación
  text: Explore las reglas de cumplimiento de configuración en la nube para las Cloud
    Security Misconfigurations predeterminadas
- link: security/cloud_security_management/misconfigurations/frameworks_and_benchmarks
  tag: Documentación
  text: Obtenga información sobre marcos de trabajo y estándares de referencia del
    sector
is_beta: true
title: Crear reglas personalizadas
---
## Descripción general {#overview}

Para ampliar las reglas que se aplican a su entorno para evaluar su postura de seguridad, puede clonar reglas de cumplimiento y editar las copias, y puede crear sus propias reglas desde cero.
Para ver la lista de los tipos de recursos disponibles para sus reglas personalizadas, consulte [Esquema de recursos en la nube][6].

## Clonación de reglas {#cloning-rules}

Para clonar una regla:

1. Busque la regla que desea copiar haciendo una de las siguientes acciones:
   - Vaya a la página [Misconfigurations Rules][1]. Seleccione una regla que desee copiar para abrir su página de detalles.
   - Vaya a [Misconfigurations explorer][2]. Seleccione una configuración incorrecta para abrir sus detalles, luego seleccione {{< ui >}}Edit Rule{{< /ui >}}.
2. Realice los cambios que desee para su nueva regla.
3. Desplácese hasta la parte inferior de la página de detalles y haga clic en {{< ui >}}Clone Rule{{< /ui >}}.

## Creación de reglas {#creating-rules}

Para crear una regla desde cero:

1. Vaya a la página [Misconfigurations Rules][1].
2. Haga clic en {{< ui >}}New Rule{{< /ui >}} en la parte superior derecha.
3. Seleccione {{< ui >}}Cloud Configuration{{< /ui >}} como el tipo de regla.
4. Especifique los tipos de recursos en la nube para los que está escribiendo la regla.
5. Escriba la lógica de la regla utilizando [Rego][3], un lenguaje de políticas como código, ya sea desde cero o utilizando la plantilla de Datadog. Lea [Cómo escribir reglas personalizadas con Rego][4] para obtener más información. Tenga en cuenta que puede marcar un recurso como "pass", "fail" o "skip". Si no marca un recurso, se interpretará como "skip".

   {{< img src="security/cspm/custom_rules/custom_rules_first_half.png" alt="Pasos para reglas personalizadas" width="100%">}}

6. Excluya la actividad benigna especificando consultas para incluir ciertos recursos en las configuraciones incorrectas o excluirlos de ellas.
7. Valide la lógica de su regla seleccionando recursos y haciendo clic en {{< ui >}}Test Rule{{< /ui >}}. Vea qué recursos aprobaron y fallaron, junto con las etiquetas de recursos correspondientes.
8. Especifique una gravedad (`Critical`, `High`, `Medium`, `Low` o `Info`) para la regla.
9. En {{< ui >}}Say what's happening{{< /ui >}}, escriba una descripción e instrucciones para investigar y remediar el Finding.
10. Especifique las etiquetas que se aplicarán a las configuraciones incorrectas resultantes. Lea [Etiquetado de configuraciones incorrectas](#tagging-misconfigurations) para obtener más información.
11. Haga clic en {{< ui >}}Save Rule{{< /ui >}}.

    {{< img src="security/cspm/custom_rules/custom_rules_second_half.png" alt="Pasos para reglas personalizadas" width="100%">}}

## Formato de la descripción del hallazgo {#formatting-the-finding-description}

El texto que ingrese en {{< ui >}}Say what's happening{{< /ui >}} se muestra en el panel lateral del hallazgo. Cuando lo escribe como Markdown utilizando los siguientes encabezados de sección, cada sección se muestra en un área dedicada del hallazgo:

| Encabezado        | Dónde aparece en el hallazgo |
|---------------|---------------------------------|
| `Description` | **What Happened**               |
| `Remediation` | **Sección Remediation**         |

Por ejemplo:

```markdown
## Description
Explain what the misconfiguration is.

## Remediation
Describe how to remediate it.
```

Tenga en cuenta lo siguiente:

- Todas las secciones son opcionales y pueden aparecer en cualquier orden. Un mensaje típico utiliza solo `## Description` y `## Remediation`.
- También puede incluir una sección `## Rationale`. Su contenido aparece dentro de **What Happened**, después de la descripción.
- Utilice encabezados de nivel 2 (`##`) para cada sección. Los encabezados más profundos (por ejemplo, `###`) se tratan como subpuntos dentro de una sección, no como secciones nuevas.
- La coincidencia de encabezados no distingue entre mayúsculas y minúsculas, pero los nombres de las secciones deben coincidir exactamente (por ejemplo, `Remediation`, no `Fix`).
- Proporcione contenido a cada sección. Un encabezado seguido inmediatamente por otro encabezado puede no mostrarse como se espera.
- Si ninguno de estos encabezados está presente, todo el mensaje se muestra como la descripción.

Este formato también se aplica a las reglas creadas con el recurso de Terraform [`datadog_cloud_configuration_rule`][7], donde el mismo contenido se establece a través del atributo `message` del recurso.

## Etiquetado de configuraciones incorrectas {#tagging-misconfigurations}

Cuando crea, clona o modifica reglas de cumplimiento de configuraciones incorrectas de Cloud Security, puede especificar etiquetas para aplicar a las configuraciones incorrectas de modo que pueda agrupar, filtrar y buscar configuraciones incorrectas mediante esas etiquetas. Cuando clona una regla, algunas etiquetas se transfieren a la nueva regla y otras no (consulte la tabla a continuación).

Puede asignar casi cualquier par clave-valor como etiqueta. La siguiente tabla muestra las etiquetas que son útiles en escenarios de seguridad comunes.

| Clave              | Valores válidos                                                                                                             | Descripción                                                                                                                                          |
|------------------|--------------------------------------------------------------------------------------------------------------------------|------------------------------------------------------------------------------------------------------------------------------------------------------|
| `scored`         | `true`, `false`                                                                                                          | Indica si se debe incluir la regla al calcular la puntuación de postura general de la organización. Se agrega automáticamente a las reglas clonadas.                    |
| `security`       | `compliance`                                                                                                             | Categoriza las configuraciones incorrectas en la [página de Security Signals][5]. No se puede eliminar.                                                                   |
| `requirement`    | Cadena                                                                                                                   | No permitida para reglas personalizadas. Indica un requisito relacionado con un marco de cumplimiento. No añada esto a reglas que no formen parte de un marco de cumplimiento. |
| `cloud_provider` | `aws`, `gcp`, `azure`                                                                                                    | No se puede eliminar. Se establece automáticamente según el tipo de recurso.                                                                                      |
| `control`        | Cadena                                                                                                                   | No permitida para reglas personalizadas. Indica un control relacionado con un marco de cumplimiento. No añada esto a reglas que no formen parte de un marco de cumplimiento.     |
| `source`         | Cadena de un conjunto definido proporcionado por los proveedores de nube, como se indica en la [faceta Source de Misconfigurations explorer][2]. | No se puede eliminar. Se agrega automáticamente a las reglas clonadas. Facilita la agrupación de reglas por proveedor de nube.                                                |
| `framework`      | Cadena                                                                                                                   | No permitida para reglas personalizadas. Indica el marco de cumplimiento al que pertenece la regla. No se agrega automáticamente a las reglas clonadas.                       |

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/security/configuration/compliance/rules
[2]: https://app.datadoghq.com/security/compliance
[3]: https://www.openpolicyagent.org/docs/latest/
[4]: /es/security/cloud_security_management/guide/writing_rego_rules/
[5]: https://app.datadoghq.com/security/
[6]: /es/infrastructure/resource_catalog/schema/
[7]: https://registry.terraform.io/providers/DataDog/datadog/latest/docs/resources/cloud_configuration_rule