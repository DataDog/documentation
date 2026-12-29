---
description: Analice buckets de Amazon S3 en busca de datos confidenciales con Data
  Security, utilizando escáneres Agentless implementados en su cuenta de AWS.
disable_toc: false
further_reading:
- link: /security/cloud_security_management/setup/agentless_scanning/enable/
  tag: Documentación
  text: Habilitar Agentless Scanning
- link: /remote_configuration/
  tag: Documentación
  text: Remote Configuration
- link: /security/data_security/findings/
  tag: Documentación
  text: Investigue los hallazgos de Data Security
title: Configure Data Security para Amazon S3
---
{{< callout url="https://www.datadoghq.com/product-preview/dspm/" btn_hidden="false" header="¡Únase a la vista previa!">}}
Data Security está en versión preliminar. Para solicitar acceso, complete el formulario.
{{< /callout >}}

## Descripción general {#overview}

Data Security analiza buckets de Amazon S3 con escáneres Agentless, instancias de EC2 que usted implementa en su cuenta de AWS. Los escáneres leen hasta 1.000 archivos por bucket y envían solo los metadatos de coincidencia a Datadog. Los datos analizados no salen de su cuenta de AWS. Data Security analiza cada bucket como máximo una vez cada 7 días.

Data Security analiza archivos CSV, JSON, Parquet, texto sin formato, Microsoft Office (como DOCX, XLSX y PPTX), OpenDocument (como ODT) y ZIP. Omite imágenes, archivos binarios y otros formatos.

## Requisitos previos {#prerequisites}

- Su rol de Datadog tiene el permiso Data Scanner Write.
- Los escáneres tienen los siguientes permisos en los buckets que se van a analizar: `s3:GetObject`, `s3:ListBucket`, `kms:Decrypt` y `kms:GenerateDataKey`. Las plantillas de CloudFormation y el módulo de Terraform que proporciona Datadog los incluyen.
- [Remote Configuration][1] está habilitada para su organización, y la clave de API que usan los escáneres tiene habilitada Remote Configuration.

## Costos {#costs}

Los escáneres se ejecutan en su cuenta de AWS, por lo que sus costos de cómputo y red aparecen en su factura de AWS. Para estimarlos, comuníquese con su [Datadog Customer Success Manager][5].

## Agregar una cuenta de AWS {#add-an-aws-account}

Si la cuenta de AWS ya ejecuta Agentless Scanning para Cloud Security, no necesita agregarla. En la pestaña {{< ui >}}AWS{{< /ui >}} de la [página de configuración de Data Security][2], edite la cuenta. En {{< ui >}}Enable Sensitive Data Scanner{{< /ui >}}, active el interruptor {{< ui >}}Enabled{{< /ui >}}.

Para agregar una cuenta de AWS:

1. Vaya a la [página de configuración de Data Security][2] y haga clic en la pestaña {{< ui >}}AWS{{< /ui >}}.
1. Agregue una cuenta de AWS. Elija uno de los siguientes métodos:
   - {{< ui >}}CloudFormation{{< /ui >}}, para una sola cuenta.
   - {{< ui >}}Manual setup{{< /ui >}}, con el [módulo de Terraform para escáneres Agentless][3].
   - {{< ui >}}Multiple accounts{{< /ui >}}, con un StackSet de CloudFormation.
1. Siga los pasos en el cuadro de diálogo. Para obtener detalles sobre cada método, consulte [Habilitar Agentless Scanning][4].

## Elija los buckets que desea escanear {#choose-the-buckets-to-scan}

En la pestaña {{< ui >}}AWS{{< /ui >}}, los grupos de escaneo definen qué buckets escanea Data Security. En un grupo de escaneo, utilice los filtros {{< ui >}}Define resources to scan{{< /ui >}}, incluidos los tags de AWS, para seleccionar los buckets. La vista previa enumera los buckets que coinciden con los filtros.

## Deshabilitar el escaneo {#disable-scanning}

1. Vaya a la [página de configuración de Data Security][2] y haga clic en la pestaña {{< ui >}}AWS{{< /ui >}}.
1. Edite la cuenta de AWS. En {{< ui >}}Enable Sensitive Data Scanner{{< /ui >}}, desactive el interruptor {{< ui >}}Enabled{{< /ui >}}.

Para eliminar los escáneres de su cuenta de AWS, elimine el stack de CloudFormation o los recursos de Terraform que los crearon.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/remote_configuration/
[2]: https://app.datadoghq.com/sensitive-data-scanner/configuration/data-security/aws
[3]: https://github.com/DataDog/terraform-module-datadog-agentless-scanner
[4]: /es/security/cloud_security_management/setup/agentless_scanning/enable/
[5]: mailto:success@datadoghq.com