---
aliases:
- /es/sensitive_data_scanner/library_rules/
- /es/sensitive_data_scanner/scanning_rules/library_rules
description: Explore la biblioteca de reglas predefinidas de Sensitive Data Scanner
  para detectar direcciones de correo electrónico, números de tarjetas de crédito,
  claves de API, credenciales, direcciones IP y otros patrones confidenciales en registros,
  APM, RUM y almacenamiento en la nube.
further_reading:
- link: /security/sensitive_data_scanner/
  tag: Documentación
  text: Configure Sensitive Data Scanner
title: Reglas de la biblioteca de Sensitive Data Scanner
---
## Descripción general {#overview}
La Biblioteca de reglas de escaneo es una colección de reglas predefinidas para detectar patrones comunes como direcciones de correo electrónico, números de tarjetas de crédito, claves de API, tokens de autorización y más. Las palabras clave recomendadas se utilizan de forma predeterminada cuando se crean reglas de biblioteca.

Estas reglas también se pueden ver en Datadog:

1. Navegue a [Sensitive Data Scanner][1].
1. Haga clic en {{< ui >}}Scanning Rules Library{{< /ui >}} en la parte superior derecha de la página.
1. Para agregar reglas de la biblioteca a un grupo de escaneo:<br />
   1. Seleccione las reglas que desea agregar.<br />
   1. Haga clic en {{< ui >}}Add Rules to Scanning Group{{< /ui >}}.<br />
   1. Siga los pasos en [Set Up Sensitive Data Scanner][2] para finalizar la configuración.

<div class="alert alert-info">La mayoría de las reglas de la biblioteca están disponibles para todas las fuentes de datos (Logs, APM, RUM, Agent Observability, Observability Pipelines, Secret Scanning y Cloud Storage). Verifique la columna <b>Available For</b> para ver qué fuentes de datos admite cada regla.</div>

{{< multifilter-search resource="sds_rules" >}}

## Haga referencia a las reglas de biblioteca por ID {#reference-library-rules-by-id}

Cada regla de biblioteca tiene un **Rule ID** (también llamado ID de patrón estándar), que se muestra en la tabla de reglas de biblioteca. Datadog puede cambiar el nombre de una regla de biblioteca para corregirla o aclararla, pero el ID de la regla nunca cambia. Cuando administre reglas de escaneo con Terraform o la API, haga referencia a las reglas de biblioteca por ID de regla en lugar de por nombre para que un cambio de nombre no interrumpa su configuración.

### Terraform {#terraform}

En la fuente de datos [`datadog_sensitive_data_scanner_standard_pattern`][3], establezca `standard_pattern_id` en lugar de `filter`. Esto requiere la versión 4.5.0 o posterior del proveedor de Datadog para Terraform.

```terraform
data "datadog_sensitive_data_scanner_standard_pattern" "aws_access_key" {
  # AWS Access Key ID Scanner
  standard_pattern_id = "OfGqX8R9TRqAcorxenl2fQ"
}

resource "datadog_sensitive_data_scanner_rule" "aws_access_key" {
  name                = data.datadog_sensitive_data_scanner_standard_pattern.aws_access_key.name
  group_id            = datadog_sensitive_data_scanner_group.mygroup.id
  standard_pattern_id = data.datadog_sensitive_data_scanner_standard_pattern.aws_access_key.id
  
  is_enabled          = true
  tags                = datadog_sensitive_data_scanner_group.mygroup.tags
}
```

### API {#api}

Cuando [cree una regla de escaneo][4] a partir de una regla de biblioteca, establezca el ID de la regla en `relationships.standard_pattern.data.id`. Para enumerar todas las reglas de biblioteca y sus ID, utilice el punto de conexión [List standard patterns][5].


## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/organization-settings/sensitive-data-scanner/
[2]: /es/security/sensitive_data_scanner/?#add-scanning-rules
[3]: https://registry.terraform.io/providers/DataDog/datadog/latest/docs/data-sources/sensitive_data_scanner_standard_pattern
[4]: /es/api/latest/sensitive-data-scanner/#create-scanning-rule
[5]: /es/api/latest/sensitive-data-scanner/#list-standard-patterns