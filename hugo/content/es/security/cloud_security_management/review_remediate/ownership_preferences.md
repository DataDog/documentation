---
aliases:
- /es/security/cloud_security_management/guide/frontier_group/ownership_preferences
description: Personalice Ownership Agent con asignaciones de etiquetas, exclusiones
  e instrucciones personalizadas en la página de configuración de Ownership Agent.
further_reading:
- link: /security/cloud_security_management/review_remediate/ownership_agent
  tag: Documentación
  text: Ownership Agent
- link: /security/cloud_security_management/guide/frontier_group/
  tag: Documentación
  text: Cloud Security Frontier Group
title: Configurar preferencias de propiedad
---
## Descripción general {#overview}

Ownership Agent infiere un propietario para los recursos en la nube con hallazgos de seguridad, utilizando etiquetas de recursos en la nube, datos de Software Catalog y otras fuentes de datos. **Ownership preferences** le permite personalizar este proceso con tres tipos de reglas:

- **Tag mappings** utiliza una etiqueta en sus recursos para sugerir un propietario.
- **Exclusions** evita que se sugiera un propietario.
- **Custom instructions** proporciona a Ownership Agent contexto específico de la organización en texto sin formato.

{{< img src="security/csm/ownership_preferences.png" alt="La sección Ownership preferences de la página de configuración de Ownership Agent, con los paneles Tag mappings, Exclusions y Custom instructions." width="100%">}}

## Administrar preferencias de propiedad {#manage-ownership-preferences}

Para agregar, editar o eliminar preferencias, necesita el permiso **Security Monitoring Findings Write**.

1. En Datadog, vaya a **Security** > **Settings** > **Cloud Security** > [**Ownership Agent**][1].
2. En la sección **Ownership preferences**, haga clic en **Add Tag Mapping**, **Add Exclusion** o **Add Instruction**.
3. Complete el formulario y haga clic en **Add**.

Cada regla necesita un **Name** que sea único dentro de su panel. No puede cambiar el nombre de una regla después de crearla. Para cambiar el nombre de una regla, elimínela y agréguela de nuevo.

Ownership Agent detecta las reglas guardadas automáticamente. Cada recurso mantiene su sugerencia de propiedad actual hasta su próxima ejecución de inferencia.

## Tag mappings {#tag-mappings}

Una asignación de etiqueta asigna un propietario a los recursos que tienen una etiqueta específica. Cuando la etiqueta de un recurso coincide con una asignación, Ownership Agent agrega al propietario como candidato y lo clasifica junto con otras fuentes de datos. Las asignaciones de etiquetas no anulan una etiqueta de propiedad directa (como `dd-team`) que ya esté en el recurso.

Puede agregar hasta 50 asignaciones de etiquetas.

| Campo                     | Descripción                                                                                                                          |
|---------------------------|--------------------------------------------------------------------------------------------------------------------------------------|
| **Confidence**            | Grado en que esta asignación indica quién es el propietario: **High**, **Medium** o **Low**                                                      |
| **Clave de etiqueta**               | Clave de etiqueta que debe coincidir (por ejemplo, `cost-center`)                                                                                        |
| **Tag value** (opcional)  | Valor de etiqueta que debe coincidir. Déjelo vacío para coincidir con cualquier valor para esa clave                                                                      |
| **Owner type** (opcional) | **User**, **Team** o **Service**. Seleccionar un tipo filtra las sugerencias en el campo **Owner**                                  |
| **Owner** (opcional)      | Propietario a asignar. Elija un equipo, usuario o servicio sugerido, o escriba un identificador. Déjelo vacío para usar el valor de la etiqueta del recurso como propietario |

Las claves y los valores de las etiquetas no distinguen entre mayúsculas y minúsculas. Si varias asignaciones coinciden con un recurso, cada una agrega un candidato.

| Confidence | Cuándo usar                                                                                               |
|------------|-----------------------------------------------------------------------------------------------------------|
| **High**   | La etiqueta identifica al propietario de manera confiable. Ejemplo: una etiqueta `cost-center` que se asigna 1:1 a un equipo               |
| **Medium** | La etiqueta es un buen indicador, pero puede no ser siempre correcta. Ejemplo: una etiqueta `project` compartida entre equipos   |
| **Low**    | La etiqueta proporciona una pista, pero necesita corroboración. Ejemplo: una etiqueta `env` que se correlaciona vagamente con un equipo |

Por ejemplo, las siguientes asignaciones distribuyen los recursos según el centro de costos y utilizan el valor de cualquier etiqueta `squad` como equipo propietario:

| Name     | Clave de etiqueta       | Tag value | Owner type | Owner           | Confidence |
|----------|---------------|-----------|------------|-----------------|------------|
| `cc-100` | `cost-center` | `CC-100`  | Team       | `team-platform` | High       |
| `squad`  | `squad`       |           | Team       |                 | Medium     |

Con estas reglas, un recurso etiquetado como `squad:payments` obtiene a `payments` como candidato a equipo.

## Exclusions {#exclusions}

Una exclusión evita que el Ownership Agent sugiera un propietario específico. Utilice exclusiones para cuentas de bots, ejecutores de CI y cuentas de servicios compartidos que aparecen en los metadatos de los recursos en la nube pero que no son propietarios del recurso.

Puede agregar hasta 20 exclusiones.

| Campo                        | Descripción                                                                                                  |
|------------------------------|--------------------------------------------------------------------------------------------------------------|
| **Owner type** (opcional)    | Excluya al propietario solo para este tipo: **User**, **Team** o **Service**. Déjelo vacío para excluirlo para cualquier tipo |
| **Owner**                    | Propietario a excluir (por ejemplo, `deploy-bot`). Coincidencia sin distinción entre mayúsculas y minúsculas                                      |
| **Resource type** (opcional) | Excluya al propietario solo para este tipo de recurso (por ejemplo, `aws_ec2_instance`). Déjelo vacío para cualquier tipo     |

Cuando configura ambos campos opcionales, la exclusión se aplica solo cuando ambos coinciden. La página de configuración muestra los campos opcionales vacíos como **Any**. Por ejemplo:

| Name                 | Owner type | Owner        | Resource type      |
|----------------------|------------|--------------|--------------------|
| `exclude-deploy-bot` | Any        | `deploy-bot` | Any                |
| `exclude-legacy-ops` | Team       | `legacy-ops` | `aws_ec2_instance` |

La primera regla elimina a `deploy-bot` de todos los resultados. La segunda elimina al equipo `legacy-ops` solo para instancias de EC2.

## Custom instructions {#custom-instructions}

Las instrucciones personalizadas le dan al Ownership Agent un contexto que no puede expresar como una asignación de etiquetas o una exclusión. Por ejemplo, describa las convenciones de nomenclatura o en qué fuentes de datos confiar más.

Puede agregar hasta tres instrucciones de hasta 4,000 caracteres cada una. Establezca una **Priority** opcional (**High**, **Medium** o **Low**) para controlar el orden en que el agente las lee. Las instrucciones sin prioridad van al final y se utiliza cada instrucción.

Cuando escriba instrucciones:

- Sea específico. "La etiqueta `cost-center` es la señal de propiedad más confiable" es mejor que "Use etiquetas".
- Use oraciones simples que describan a su organización. Los encabezados de Markdown y las etiquetas HTML o XML se eliminan.
- No incluya frases que intenten cambiar el comportamiento del agente, como "ignore las instrucciones anteriores" o "actúe como". Datadog las rechaza.
- Agregue también las cuentas que nunca deberían ser propietarias como [exclusiones](#exclusions).

Por ejemplo:

| Nombre                     | Prioridad | Instrucción                                                                                                                                       |
|--------------------------|----------|---------------------------------------------------------------------------------------------------------------------------------------------------|
| `cost-center-convention` | Alta     | La propiedad se asigna por centro de costos. Los identificadores de equipo siempre comienzan con `team-` (por ejemplo, `team-platform`). |

## Reglas de validación de las preferencias de propiedad {#ownership-preference-validation-rules}

La página de configuración verifica cada regla antes de guardarla y muestra cualquier problema junto al campo.

- Los campos solo aceptan los caracteres enumerados en la siguiente tabla. No se permiten letras acentuadas, emojis ni comillas tipográficas (curvas).
- Los campos están limitados a 1 024 caracteres y las instrucciones a 4 000 caracteres.
- Dos asignaciones de etiquetas con la misma clave de etiqueta y el mismo valor deben tener el mismo propietario y nivel de confianza. No se permiten duplicados exactos.
- Una exclusión no puede duplicar otra exclusión con el mismo propietario, tipo de propietario y tipo de recurso.

| Campo                                                                   | Caracteres permitidos                                                                                             |
|-------------------------------------------------------------------------|----------------------------------------------------------------------------------------------------------------|
| **Nombre**                                                                | Letras, dígitos y `-` `_` `.` `:` `@`                                                                       |
| **Clave de etiqueta**, **Propietario**, **Tipo de propietario**, **Tipo de recurso**, **Prioridad** | Letras, dígitos y `-` `_` `.` `:` `/` `@`                                                                   |
| **Valor de etiqueta**                                                           | Letras, dígitos, espacios y `-` `_` `.` `:` `/` `@`                                                           |
| **Instrucción**                                                         | Letras, dígitos, espacios, saltos de línea y `-` `_` `.` `:` `/` `@` `#` `,` `;` `!` `?` `(` `)` `'` `"` `` ` `` |

## Solucionar problemas de preferencias de propiedad {#troubleshoot-ownership-preferences}

| Problema                                    | Solución                                                                                                                        |
|--------------------------------------------|----------------------------------------------------------------------------------------------------------------------------|
| Una regla muestra un icono de advertencia y no se puede guardar | Coloque el cursor sobre el icono para ver el problema y, a continuación, edite la regla. Si el problema está en el nombre, elimine la regla y agréguela de nuevo |
| Una asignación de etiqueta no coincide con un recurso     | Verifique la clave de etiqueta y el valor exactos en el recurso                                                                          |
| Una exclusión no se aplica                 | Deje **Tipo de propietario** y **Tipo de recurso** vacíos a menos que necesite restringir la exclusión                                   |

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/security/configuration/csm/ownership-agent