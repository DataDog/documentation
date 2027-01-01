---
aliases:
- /es/security/cloud_siem/threat_intelligence
disable_toc: false
further_reading:
- link: security/cloud_siem/detection_rules
  tag: Documentación
  text: Crear reglas de detección personalizadas
- link: /security/cloud_siem/triage_and_investigate/ioc_explorer/
  tag: documentación
  text: IOC Explorer
- link: /security/cloud_siem/guide/ingest-stix-threat-intelligence/
  tag: Documentación
  text: Ingiera inteligencia de amenazas STIX
- link: https://www.datadoghq.com/blog/recorded-future-content-pack/
  tag: Blog
  text: Integre la inteligencia de amenazas de Recorded Future con Datadog Cloud SIEM
site_support_id: byoti
title: Traiga su propia inteligencia de amenazas
---
## Descripción general {#overview}

Datadog proporciona [inteligencia de amenazas][1] integrada para los registros de Cloud SIEM. Este artículo explica cómo ampliar esa funcionalidad enriqueciendo los registros con sus propios feeds de inteligencia de amenazas personalizados.

Cloud SIEM admite el enriquecimiento y la búsqueda de registros mediante indicadores de compromiso (IOC) de inteligencia de amenazas almacenados en tablas de referencia de Datadog. [Reference Tables][7] le permite combinar metadatos con información que ya está en Datadog.

<div class="alert alert-info">También puede enviar indicadores mediante programación como paquetes STIX 2.1 en lugar de cargar archivos CSV. Consulte <a href="/security/cloud_siem/guide/ingest-stix-threat-intelligence/">Ingiera inteligencia de amenazas STIX</a>.</div>

### Cómo funciona traer su propia inteligencia de amenazas {#how-bring-your-own-threat-intelligence-works}

Cuando Cloud SIEM procesa un registro, los atributos de IP, dominio, hash, ID de cuenta de AWS, contenedor, SSH y agent de usuario del registro se evalúan con las tablas de referencia que ha habilitado para Cloud SIEM. El proceso es el siguiente:

1. Para cada registro, Datadog extrae los atributos relevantes:
    - **IPs**: direcciones IPv4 e IPv6 encontradas en cualquier parte del registro.
    - **Dominios y nombres de host**: los valores en los siguientes atributos (cuando están presentes):
      - `DNS_QUESTION_NAME`
      - `DNS_ANSWER_NAME`
      - `HTTP_URL`
      - `HTTP_URL_DETAILS_DOMAIN`
      - `HOSTNAME`
    - **Hashes de archivo**: Hashes SHA1, SHA256 y ssdeep encontrados en atributos de registro relacionados con archivos y procesos.
    - **ID de cuentas de AWS**: Valores de atributos de registro relacionados con AWS (por ejemplo, `userIdentity.accountId`).
    - **Nombres de imágenes de contenedor**: Valores de los registros del tiempo de ejecución del contenedor.
    - **Nombres de cuentas de registro de contenedor**: Valores de los registros del registro de contenedor.
    - **Claves públicas SSH**: Valores de los registros de autenticación SSH.
    - **Agentes de usuario**: Valores de los atributos de encabezado de solicitud HTTP.
2. Evaluar los valores extraídos con respecto a las tablas de referencia.
    - Los valores extraídos se comparan con la clave principal en las tablas de referencia correspondientes. Cada tipo de indicador tiene su propia tabla de referencia con una clave principal específica (por ejemplo, `ip_address` para IP, `sha256` para hashes SHA256).
3. Enriquecer al encontrar una coincidencia.
    - Si se encuentra una coincidencia, Datadog enriquece el registro con los metadatos de inteligencia de amenazas de la tabla (por ejemplo, `category`, `source`, `first_seen`, `last_seen`, `confidence`). Los campos enriquecidos están disponibles para búsquedas, análisis y reglas de detección.

**Notas**:
- Cloud SIEM evalúa los registros en tiempo real y utiliza tanto la [inteligencia de amenazas seleccionada por Datadog][10] como sus propias tablas de referencia.
- Las tablas de referencia son el mecanismo para almacenar y unir sus IoC personalizados con registros y detecciones.

### Almacenar indicadores de compromiso en tablas de referencia {#store-indicators-of-compromise-in-reference-tables}

La inteligencia de amenazas es compatible con el formato CSV. Requiere una tabla para cada tipo de indicador (por ejemplo, dirección IP, dominio, hash SHA256, ID de cuenta de AWS, nombre de imagen de contenedor) y requiere las siguientes columnas:

#### Estructura CSV para direcciones IP {#csv-structure-for-ip-addresses}

| Campo           | Datos | Descripción                                                                              | Obligatorio | Ejemplo                                                                   |
|-----------------|------|------------------------------------------------------------------------------------------|----------|---------------------------------------------------------------------------|
| ip_address      | text | La clave principal para la tabla de referencia en el formato de notación decimal de IPv4.                 | true     | 192.0.2.1                                                                 |
| additional_data | json | Datos adicionales para enriquecer los registros.                                                      | false    | `{"ref":"hxxp://example.org"}`                                            |
| category        | text | La [categoría][8] de inteligencia de amenazas. Esto es utilizado por algunas reglas de detección predeterminadas.     | true     | Malware                                                                   |
| intention       | text | La [intención][9] de inteligencia de amenazas. Esto es utilizado por algunas reglas de detección predeterminadas.       | true     | malicioso                                                                 |
| source          | text | El nombre de la fuente y el enlace a su sitio, como su equipo y la wiki de su equipo. | true     | `{"name":"internal_security_team", "url":"https://teamwiki.example.org"}` |

<div class="alert alert-info">JSON en un CSV requiere comillas dobles. El siguiente es un ejemplo de CSV:

```
ip_address,additional_data,category,intention,source
192.0.2.1,"{""ref"":""hxxp://example.org""}",scanner,suspicious,"{""name"":""internal_security_team"", ""url"":""https://teamwiki.example.org""}"
192.0.2.2,"{""ref"":""hxxp://example.org""}",scanner,suspicious,"{""name"":""internal_security_team"", ""url"":""https://teamwiki.example.org""}"
192.0.2.3,"{""ref"":""hxxp://example.org""}",scanner,suspicious,"{""name"":""internal_security_team"", ""url"":""https://teamwiki.example.org""}"
```
</div>

#### Estructura CSV para dominios {#csv-structure-for-domains}

| Campo           | Datos | Descripción                                                                              | Obligatorio | Ejemplo                                                                   |
|-----------------|------|------------------------------------------------------------------------------------------|----------|---------------------------------------------------------------------------|
| domain          | text | La clave principal para la tabla de referencia.                                                 | true     | mal-domain.com                                                            |
| additional_data | json | Datos adicionales para enriquecer los registros.                                                      | false    | `{"ref":"hxxp://example.org"}`                                            |
| category        | text | La [categoría][8] de inteligencia de amenazas. Esto es utilizado por algunas reglas de detección predeterminadas.     | true     | Phishing                                                                  |
| intention       | text | La [intención][9] de inteligencia de amenazas. Esto es utilizado por algunas reglas de detección predeterminadas.       | true     | malicioso                                                                 |
| source          | text | El nombre de la fuente y el enlace a su sitio, como su equipo y la wiki de su equipo. | true     | `{"name":"internal_security_team", "url":"https://teamwiki.example.org"}` |

#### Estructura CSV para hashes de archivo {#csv-structure-for-file-hashes}

Los indicadores de hash de archivo requieren una tabla de referencia separada para cada tipo de hash: SHA1, SHA256 o ssdeep. El nombre de la columna de clave principal varía según el tipo de hash.

| Campo                    | Datos | Descripción                                                                              | Obligatorio | Ejemplo                                                                   |
|--------------------------|------|------------------------------------------------------------------------------------------|----------|---------------------------------------------------------------------------|
| `sha1`/`sha256`/`ssdeep` | text | La clave principal para la tabla de referencia.                                                 | true     | `5f7afeeee13aaee6874a59a510b75767156f75d14db0cd4e1725ee619730ccc8`        |
| `additional_data`        | json | Datos adicionales para enriquecer los registros.                                                      | false    | `{"ref":"hxxp://example.org"}`                                            |
| `category`               | text | La inteligencia de amenazas [categoría][8]. Esto es utilizado por algunas reglas de detección predeterminadas.     | true     | `malware`                                                                 |
| `intention`              | text | La inteligencia de amenazas [intención][9]. Esto es utilizado por algunas reglas de detección predeterminadas.       | true     | `malicious`                                                               |
| `source`                 | json | El nombre de la fuente y el enlace a su sitio, como su equipo y la wiki de su equipo. | true     | `{"name":"internal_security_team", "url":"https://teamwiki.example.org"}` |

<div class="alert alert-info">JSON en un CSV requiere comillas dobles. Los siguientes son ejemplos de archivos CSV para cada tipo de hash:
{{< tabs >}}
{{% tab "SHA256" %}}

```
sha256,additional_data,category,intention,source
5f7afeeee13aaee6874a59a510b75767156f75d14db0cd4e1725ee619730ccc8,"{""ref"":""hxxp://example.org""}",malware,malicious,"{""name"":""internal_security_team"", ""url"":""https://teamwiki.example.org""}"
e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855,"{""ref"":""hxxp://example.org""}",malware,malicious,"{""name"":""internal_security_team"", ""url"":""https://teamwiki.example.org""}"
2c26b46b68ffc68ff99b453c1d30413413422d706483bfa0f98a5e886266e7ae,"{""ref"":""hxxp://example.org""}",malware,malicious,"{""name"":""internal_security_team"", ""url"":""https://teamwiki.example.org""}"
```
{{% /tab %}}
{{% tab "SHA1" %}}

```
sha1,additional_data,category,intention,source
a1b2c3d4e5f6789012345678901234567890abcd,"{""ref"":""hxxp://example.org""}",malware,malicious,"{""name"":""internal_security_team"", ""url"":""https://teamwiki.example.org""}"
5e884898da28047151d0e56f8dc6292773603d0d,"{""ref"":""hxxp://example.org""}",malware,malicious,"{""name"":""internal_security_team"", ""url"":""https://teamwiki.example.org""}"
```
{{% /tab %}}
{{% tab "ssdeep" %}}

```
ssdeep,additional_data,category,intention,source
3:AXGBicFlgVNhBGcL6wCrFQEv:AXGHsNhxLsr2C,"{""ref"":""hxxp://example.org""}",malware,malicious,"{""name"":""internal_security_team"", ""url"":""https://teamwiki.example.org""}"
96:C7Q4LPmPWJwF7qLQd6C8vjF8ULQd6vhLQd6C8vjF:C7Q4LSjKdD8eKdhD8e,"{""ref"":""hxxp://example.org""}",malware,malicious,"{""name"":""internal_security_team"", ""url"":""https://teamwiki.example.org""}"
192:4gHHP2ZJwF0gHHrFqxXgHH8RZJwF:4gHtZy0gHMsxQH,"{""ref"":""hxxp://example.org""}",malware,malicious,"{""name"":""internal_security_team"", ""url"":""https://teamwiki.example.org""}"
```
{{% /tab %}}
{{< /tabs >}}
</div>

#### Estructura CSV para IDs de cuenta de AWS {#csv-structure-for-aws-account-ids}

Las fuentes de ID de cuenta de AWS son útiles para rastrear cuentas de AWS comprometidas o sospechosas.

| Campo             | Datos | Descripción                                                                              | Requerido | Ejemplo                                                                   |
|-------------------|------|------------------------------------------------------------------------------------------|----------|---------------------------------------------------------------------------|
| `aws_account_id`  | text | La clave principal para la tabla de referencia en formato de ID de cuenta de AWS (número de 12 dígitos).      | true     | `123456789012`                                                            |
| `additional_data` | json | Datos adicionales para enriquecer los registros.                                                      | false    | `{"ref":"hxxp://example.org"}`                                            |
| `category`        | text | La [categoría][8] de inteligencia de amenazas. Esto es utilizado por algunas reglas de detección predeterminadas.     | true     | `scanner`                                                                 |
| `intention`       | text | La [intención][9] de inteligencia de amenazas. Esto es utilizado por algunas reglas de detección predeterminadas.       | true     | `suspicious`                                                              |
| `source`          | json | El nombre de la fuente y el enlace a su sitio, como su equipo y la wiki de su equipo. | true     | `{"name":"internal_security_team", "url":"https://teamwiki.example.org"}` |

<div class="alert alert-info">JSON en un CSV requiere comillas dobles. El siguiente es un ejemplo de CSV:

```
aws_account_id,additional_data,category,intention,source
123456789012,"{""ref"":""hxxp://example.org""}",scanner,suspicious,"{""name"":""internal_security_team"", ""url"":""https://teamwiki.example.org""}"
987654321098,"{""ref"":""hxxp://example.org""}",scanner,suspicious,"{""name"":""internal_security_team"", ""url"":""https://teamwiki.example.org""}"
555666777888,"{""ref"":""hxxp://example.org""}",scanner,suspicious,"{""name"":""internal_security_team"", ""url"":""https://teamwiki.example.org""}"
```
</div>

#### Estructura CSV para nombres de imágenes de contenedor {#csv-structure-for-container-image-names}

Las fuentes de imágenes de contenedor son útiles para rastrear imágenes de contenedor maliciosas conocidas.

| Campo                  | Datos | Descripción                                                                              | Requerido | Ejemplo                                                                   |
|------------------------|------|------------------------------------------------------------------------------------------|----------|---------------------------------------------------------------------------|
| `container_image_name` | texto | La clave principal para la tabla de referencia. Puede incluir registro, repositorio y etiqueta.      | true     | `malicious-registry.com/suspicious/image:latest`                          |
| `additional_data`      | json | Datos adicionales para enriquecer los registros.                                                      | false    | `{"ref":"hxxp://example.org"}`                                            |
| `category`             | text | La [categoría][8] de inteligencia de amenazas. Esto es utilizado por algunas reglas de detección predeterminadas.     | true     | `malware`                                                                 |
| `intention`            | text | La [intención][9] de inteligencia de amenazas. Esto es utilizado por algunas reglas de detección predeterminadas.       | true     | `malicious`                                                               |
| `source`               | json | El nombre de la fuente y el enlace a su sitio, como su equipo y la wiki de su equipo. | true     | `{"name":"internal_security_team", "url":"https://teamwiki.example.org"}` |

<div class="alert alert-info">JSON en un CSV requiere comillas dobles. El siguiente es un ejemplo de CSV:

```
container_image_name,additional_data,category,intention,source
malicious-registry.com/suspicious/image:latest,"{""ref"":""hxxp://example.org""}",malware,malicious,"{""name"":""internal_security_team"", ""url"":""https://teamwiki.example.org""}"
bad-repo.io/malware/cryptominer:v2,"{""ref"":""hxxp://example.org""}",malware,malicious,"{""name"":""internal_security_team"", ""url"":""https://teamwiki.example.org""}"
suspicious-hub.com/backdoor/payload:1.0,"{""ref"":""hxxp://example.org""}",malware,malicious,"{""name"":""internal_security_team"", ""url"":""https://teamwiki.example.org""}"
```
</div>

#### Estructura CSV para nombres de cuentas de registro de contenedores {#csv-structure-for-container-registry-account-names}

Los feeds de nombres de cuentas de registro de contenedores son útiles para identificar cuentas de registro de contenedores comprometidas o maliciosas.

| Campo                             | Datos | Descripción                                                                                        | Requerido | Ejemplo                                                                   |
|-----------------------------------|------|----------------------------------------------------------------------------------------------------|----------|---------------------------------------------------------------------------|
| `container_registry_account_name` | texto | La clave principal para la tabla de referencia. El nombre de la cuenta u organización en un registro de contenedores. | true     | `suspicious-publisher`                                                    |
| `additional_data`                 | json | Datos adicionales para enriquecer los registros.                                                                | false    | `{"ref":"hxxp://example.org"}`                                            |
| `category`                        | text | La [categoría][8] de inteligencia de amenazas. Esto es utilizado por algunas reglas de detección predeterminadas.               | true     | `malware`                                                                 |
| `intention`                       | text | La [intención][9] de inteligencia de amenazas. Esto es utilizado por algunas reglas de detección predeterminadas.                 | true     | `malicious`                                                               |
| `source`                          | json | El nombre de la fuente y el enlace a su sitio, como su equipo y la wiki de su equipo.           | true     | `{"name":"internal_security_team", "url":"https://teamwiki.example.org"}` |

<div class="alert alert-info">JSON en un CSV requiere comillas dobles. El siguiente es un ejemplo de CSV:

```
container_registry_account_name,additional_data,category,intention,source
suspicious-publisher,"{""ref"":""hxxp://example.org""}",malware,malicious,"{""name"":""internal_security_team"", ""url"":""https://teamwiki.example.org""}"
compromised-org,"{""ref"":""hxxp://example.org""}",malware,malicious,"{""name"":""internal_security_team"", ""url"":""https://teamwiki.example.org""}"
malicious-vendor,"{""ref"":""hxxp://example.org""}",malware,malicious,"{""name"":""internal_security_team"", ""url"":""https://teamwiki.example.org""}"
```
</div>

#### Estructura CSV para claves públicas SSH {#csv-structure-for-ssh-public-keys}

Los feeds de claves públicas SSH son útiles para rastrear claves SSH no autorizadas o comprometidas.

| Campo             | Datos | Descripción                                                                                                        | Requerido | Ejemplo                                                                   |
|-------------------|------|--------------------------------------------------------------------------------------------------------------------|----------|---------------------------------------------------------------------------|
| `ssh_public_key`  | texto | La clave principal para la tabla de referencia. Clave pública SSH en formato estándar (típicamente ssh-rsa, ssh-ed25519, etc.). | true     | `ssh-rsa AAAAB3NzaC1yc2EAAAADAQABAAABAQC...`                              |
| `additional_data` | json | Datos adicionales para enriquecer los registros.                                                                                | false    | `{"ref":"hxxp://example.org"}`                                            |
| `category`        | text | La [categoría][8] de inteligencia de amenazas. Esto es utilizado por algunas reglas de detección predeterminadas.                               | true     | `scanner`                                                                 |
| `intention`       | text | La [intención][9] de inteligencia de amenazas. Esto es utilizado por algunas reglas de detección predeterminadas.                                 | true     | `suspicious`                                                              |
| `source`          | json | El nombre de la fuente y el enlace a su sitio, como su equipo y la wiki de su equipo.                           | true     | `{"name":"internal_security_team", "url":"https://teamwiki.example.org"}` |

<div class="alert alert-info">JSON en un CSV requiere comillas dobles. Elimine los saltos de línea de las claves multilínea antes de agregarlas al CSV. El siguiente es un ejemplo de CSV:

```
ssh_public_key,additional_data,category,intention,source
ssh-rsa AAAAB3NzaC1yc2EAAAADAQABAAABAQC3F6tyPEFEzV0LX3X8BsXdMsQ,"{""ref"":""hxxp://example.org""}",scanner,suspicious,"{""name"":""internal_security_team"", ""url"":""https://teamwiki.example.org""}"
ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIOMqqnkVzrm0SdG6UOoqKLsabgH5C9okWi0dh2l9GKJl,"{""ref"":""hxxp://example.org""}",scanner,suspicious,"{""name"":""internal_security_team"", ""url"":""https://teamwiki.example.org""}"
ssh-rsa AAAAB3NzaC1yc2EAAAADAQABAAACAQDGZfNyAXqPdvZ0qqIWFVxH5z2k,"{""ref"":""hxxp://example.org""}",scanner,suspicious,"{""name"":""internal_security_team"", ""url"":""https://teamwiki.example.org""}"
```
</div>

#### Estructura CSV para agentes de usuario {#csv-structure-for-user-agents}

Los feeds de agentes de usuario son útiles para identificar bots y escáneres maliciosos.

| Campo             | Datos | Descripción                                                                              | Requerido | Ejemplo                                                                   |
|-------------------|------|------------------------------------------------------------------------------------------|----------|---------------------------------------------------------------------------|
| `user_agent`      | texto | La clave principal para la tabla de referencia. Cadena de User-Agent HTTP.                         | true     | `Mozilla/5.0 (compatible; MaliciousBot/1.0)`                              |
| `additional_data` | json | Datos adicionales para enriquecer los registros.                                                      | false    | `{"ref":"hxxp://example.org"}`                                            |
| `category`        | text | La [categoría][8] de inteligencia de amenazas. Esto es utilizado por algunas reglas de detección predeterminadas.     | true     | `scanner`                                                                 |
| `intention`       | text | La [intención][9] de inteligencia de amenazas. Esto es utilizado por algunas reglas de detección predeterminadas.       | true     | `suspicious`                                                              |
| `source`          | json | El nombre de la fuente y el enlace a su sitio, como su equipo y la wiki de su equipo. | true     | `{"name":"internal_security_team", "url":"https://teamwiki.example.org"}` |

<div class="alert alert-info">JSON en un CSV requiere comillas dobles. El siguiente es un ejemplo de CSV:

```
user_agent,additional_data,category,intention,source
Mozilla/5.0 (compatible; MaliciousBot/1.0),"{""ref"":""hxxp://example.org""}",scanner,suspicious,"{""name"":""internal_security_team"", ""url"":""https://teamwiki.example.org""}"
BadCrawler/2.0,"{""ref"":""hxxp://example.org""}",scanner,suspicious,"{""name"":""internal_security_team"", ""url"":""https://teamwiki.example.org""}"
SuspiciousScanner/3.5,"{""ref"":""hxxp://example.org""}",scanner,suspicious,"{""name"":""internal_security_team"", ""url"":""https://teamwiki.example.org""}"
```
</div>

### Cargue y habilite su propia inteligencia de amenazas {#upload-and-enable-your-own-threat-intelligence}

Datadog admite la creación de tablas de referencia mediante una carga manual o recuperando periódicamente los datos de Amazon S3, Azure storage o Google Cloud storage.

**Notas**:
- Puede tomar de 10 a 30 minutos comenzar a enriquecer los Logs después de crear una tabla.
- Si una clave principal está duplicada, se omite y se muestra un mensaje de error sobre la clave.

En una página nueva de [tabla de referencia][2]:

1. Asigne un nombre a la tabla. El nombre de la tabla se referencia en la configuración de Threat Intelligence.
1. Cargue un CSV local o importe un CSV desde un bucket de almacenamiento en la nube. El archivo se normaliza y valida.
1. Obtenga una vista previa del esquema de la tabla y elija la columna de IOC adecuada como clave principal (por ejemplo, `ip_address` para indicadores de IP, `sha256` para indicadores de hash SHA256).
1. Guarde la tabla.
1. En [Threat Intel][3], localice la nueva tabla y actívela para habilitarla.

#### Uso de almacenamiento en la nube {#using-cloud-storage}

Cuando la tabla de referencia se crea a partir de almacenamiento en la nube, se actualiza periódicamente. Se reemplaza toda la tabla. Los datos no se combinan.

Consulte la documentación de la tabla de referencia relacionada para:

- [Amazon S3][4]
- [Almacenamiento de Azure][5]
- [Almacenamiento de Google Cloud][6]

#### Solución de problemas de importaciones en la nube {#troubleshooting-cloud-imports}

Si una tabla de referencia no se actualiza, abra el menú de configuración de la tabla de referencia y seleccione {{< ui >}}View Change Events{{< /ui >}}.

{{< ui >}}View Change Events{{< /ui >}} abre una página en {{< ui >}}Event Management{{< /ui >}} que muestra posibles eventos de error para la ingesta. También puede filtrar en {{< ui >}}Event Management{{< /ui >}} usando el nombre de la tabla de referencia.

En Datadog Event Management, puede parecer que los datos se han obtenido de la nube, pero pueden pasar unos minutos adicionales para que esos cambios se propaguen a Threat Intelligence. Otros detalles útiles sobre la importación en la nube que debe recordar:

- La latencia esperada antes de que los enriquecimientos actualizados estén disponibles cuando se carga o actualiza una fuente es de 10 a 30 minutos.
- Cómo saber cuándo se aplican las actualizaciones: Los cambios son visibles en la tabla de referencia o en los registros. Seleccione el enlace {{< ui >}}View Change Events{{< /ui >}} desde la configuración en la página de detalles de la tabla de referencia para ver los eventos relacionados.
- La actualización reemplaza toda la tabla con los nuevos datos.
En caso de una clave principal duplicada, las filas con la clave duplicada no se escriben y se muestra un error en la página de detalles de la tabla de referencia.

## Visualizar datos de inteligencia de amenazas en Datadog {#view-threat-intelligence-data-in-datadog}

Para habilitar los datos de inteligencia de amenazas de Cloud SIEM para tablas de referencia:
1. Navegue a [Threat Intelligence][3].
1. Para la tabla en la que desea ver los datos de inteligencia de amenazas de Cloud SIEM, haga clic en el menú desplegable en la columna {{< ui >}}Enabled{{< /ui >}} y seleccione {{< ui >}}Cloud SIEM{{< /ui >}}.

Después de aplicar una tabla de referencia a Cloud SIEM, todos los registros entrantes se evalúan con la tabla utilizando una clave específica de Indicador de Compromiso (IoC), como una dirección IP o un dominio. Si se encuentra una coincidencia, el registro se enriquece con los atributos relevantes de Inteligencia de Amenazas (TI) de la tabla, lo que mejora la detección, la investigación y la respuesta. Una tabla de referencia de inteligencia de amenazas se puede compartir entre varios productos de seguridad.

Puede visualizar sus datos de inteligencia de amenazas en el [IOC Explorer][11].

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/security/threat_intelligence/#threat-intelligence-sources
[2]: https://app.datadoghq.com/reference-tables/create
[3]: https://app.datadoghq.com/security/configuration/threat-intel
[4]: /es/reference_tables/?tab=amazons3#create-a-reference-table
[5]: /es/reference_tables/?tab=azurestorage#create-a-reference-table
[6]: /es/reference_tables/?tab=googlecloudstorage#create-a-reference-table
[7]: /es/reference_tables/
[8]: /es/security/threat_intelligence/#threat-intelligence-categories
[9]: /es/security/threat_intelligence/#threat-intelligence-intents
[10]: /es/security/threat_intelligence#threat-intelligence-sources
[11]: /es/security/cloud_siem/triage_and_investigate/ioc_explorer/