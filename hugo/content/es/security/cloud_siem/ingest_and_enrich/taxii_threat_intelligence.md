---
description: Conecte Cloud SIEM a servidores TAXII 2.1 para que Datadog consulte sus
  colecciones de inteligencia de amenazas según un horario y utilice sus indicadores
  para enriquecer sus registros.
disable_toc: false
further_reading:
- link: /security/cloud_siem/ingest_and_enrich/threat_intelligence/
  tag: Documentación
  text: Traiga su propia inteligencia de amenazas a Cloud SIEM
- link: /security/cloud_siem/ingest_and_enrich/stix_threat_intelligence/
  tag: Documentación
  text: Ingiera inteligencia de amenazas STIX
- link: /security/cloud_siem/triage_and_investigate/ioc_explorer/
  tag: Documentación
  text: Investigue indicadores con el explorador de IOC
title: Ingesta de inteligencia de amenazas TAXII
---
## Descripción general {#overview}

Si su proveedor de inteligencia de amenazas o su Plataforma de Inteligencia de Amenazas (TIP) publica indicadores a través de un servidor [TAXII 2.1][1], puede conectar Cloud SIEM a ese servidor directamente. Datadog consulta las colecciones que elija según un horario y utiliza sus indicadores para [enriquecer sus registros][2].

Los certificados de cliente (mTLS), los tokens de portador y OAuth no son compatibles; un servidor TAXII debe utilizar autenticación básica o ninguna autenticación.

Para enviar indicadores desde sus propios scripts o trabajos en su lugar, consulte [Ingesta de inteligencia de amenazas STIX][3].

## Cómo funciona {#how-it-works}

Un servidor TAXII aloja una o más colecciones, cada una de las cuales es una fuente de objetos STIX 2.1. Después de agregar un servidor y sus colecciones:

1. Datadog consulta cada colección que tenga habilitadas las consultas periódicas en el intervalo establecido para esa colección y obtiene objetos nuevos de forma incremental.
2. Datadog utiliza los indicadores de la colección para enriquecer los registros mientras estén habilitadas las consultas periódicas.

Una colección con un gran volumen de datos pendientes puede tardar varios ciclos de consultas periódicas en completar su primera sincronización. El enriquecimiento se aplica a los registros que Cloud SIEM recibe después de que los indicadores estén disponibles.

Cada organización puede tener hasta 20 colecciones con las consultas periódicas habilitadas al mismo tiempo. Aún puede agregar más colecciones más allá de ese límite, pero debe dejar deshabilitadas las consultas periódicas programadas para ellas. Habilitar las consultas periódicas en una colección después de alcanzar el límite devuelve un error, y las consultas periódicas de esa colección permanecen deshabilitadas hasta que las deshabilite en otra.

### Manejo de indicadores {#indicator-handling}

| Tipo de indicador | Objeto de patrón STIX |
|---|---|
| Dirección IP | `ipv4-addr`, `ipv6-addr` |
| Dominio | `domain-name` |
| Hash de archivo SHA-256 | `file:hashes.'SHA-256'` |

Datadog omite otros tipos de indicadores. Datadog extrae valores exactos de las comparaciones `=` y `IN` en el patrón STIX y también acepta expresiones `OR`; importa cada valor como un indicador independiente. `AND` entre expresiones entre corchetes, negación, rangos, coincidencia con comodines, coincidencia con expresiones regulares, relaciones de subred, verificaciones de existencia, calificadores temporales y `FOLLOWEDBY` no son compatibles. Datadog omite todos los indicadores con patrones que contienen expresiones no compatibles.

El campo opcional `valid_until` establece una caducidad para el indicador, y Datadog elimina el indicador después de ese tiempo. Un indicador publicado sin `valid_until` no caduca automáticamente.

Un indicador publicado con `"revoked": true` se elimina de la tabla de referencia.

## Requisitos previos {#prerequisites}

- Cloud SIEM está habilitado para su organización
- Uno o ambos de los siguientes [permisos][5]:
  - Integrations Read para ver servidores y colecciones TAXII
  - Integrations Manage para agregarlos, cambiarlos o eliminarlos
- De su TIP: la URL raíz de la API del servidor, las credenciales si el servidor las requiere y el UUID de cada colección que desea ingerir

## Agregar un servidor TAXII {#add-a-taxii-server}

<div class="alert alert-info">
<ul>
<li>Verifique el nombre del servidor, la URL raíz de la API y el método de autenticación antes de guardarlo. No puede cambiarlos después de guardar el servidor.</li>
<li>Las credenciales almacenadas no se pueden ver, pero puede reemplazarlas más tarde. Consulte <a href="#replace-credentials">Reemplazar credenciales</a>.</li>
<li>Datadog valida la URL raíz de la API y las credenciales cuando se sondea la primera colección habilitada, no cuando guarda el servidor.</li>
</ul>
</div>

1. En Datadog, vaya a {{< ui >}}Integrations{{< /ui >}} y abra el mosaico {{< ui >}}TAXII{{< /ui >}}.
1. Haga clic en {{< ui >}}Configure{{< /ui >}}, luego haga clic en {{< ui >}}New{{< /ui >}}.
1. Ingrese un {{< ui >}}Name{{< /ui >}} para el servidor; por ejemplo, `Production threat intelligence`.
1. Ingrese el {{< ui >}}TAXII API root URL{{< /ui >}}; por ejemplo, `https://taxii.example.com/api/taxii2/`. La URL debe usar HTTPS.
1. En {{< ui >}}Authentication{{< /ui >}}, seleccione {{< ui >}}Basic authentication{{< /ui >}} o {{< ui >}}None{{< /ui >}}. Para la autenticación básica, ingrese el {{< ui >}}Username or API token{{< /ui >}} y la {{< ui >}}Password{{< /ui >}} de su proveedor. Si su proveedor emite un único token de API, ingréselo en {{< ui >}}Password{{< /ui >}}.
1. Haga clic en {{< ui >}}Save{{< /ui >}}.

## Agregar una colección {#add-a-collection}

1. Vaya a {{< ui >}}Integrations{{< /ui >}} > {{< ui >}}TAXII{{< /ui >}} > {{< ui >}}Configure{{< /ui >}}, seleccione el servidor de la lista {{< ui >}}TAXII servers{{< /ui >}}, luego haga clic en {{< ui >}}Add Collection{{< /ui >}}.
1. Ingrese el {{< ui >}}Collection UUID{{< /ui >}} y un {{< ui >}}Display name{{< /ui >}}. Datadog no descubre las colecciones de un servidor automáticamente, así que obtenga el UUID de su proveedor.
1. Establezca el {{< ui >}}Initial lookback (days){{< /ui >}}. El valor predeterminado es 30 días. El periodo de retrospectiva se basa en cuándo se agregaron los objetos a la colección, y no puede cambiarlo más tarde.
1. Seleccione un {{< ui >}}Polling interval{{< /ui >}}: 30 minutos, 1 hora (predeterminado), 6 horas o 24 horas.
1. Deje {{< ui >}}Enable scheduled polling{{< /ui >}} seleccionado para comenzar la ingesta de inmediato.
1. Haga clic en {{< ui >}}Add Collection{{< /ui >}}.

## Estado de la colección {#collection-status}

Datadog muestra el estado de cada colección en la tabla {{< ui >}}Collections{{< /ui >}} en la página del servidor ({{< ui >}}Integrations{{< /ui >}} > {{< ui >}}TAXII{{< /ui >}} > {{< ui >}}Configure{{< /ui >}}, luego seleccione el servidor).

| Estado | Significado |
|---|---|
| {{< ui >}}Healthy{{< /ui >}} | El sondeo más reciente fue exitoso. |
| {{< ui >}}Pending{{< /ui >}} | El sondeo está habilitado, pero aún no se ha completado ningún sondeo. |
| {{< ui >}}Error{{< /ui >}} | El sondeo más reciente falló, o ningún sondeo ha tenido éxito dentro del doble del intervalo de sondeo. |
| {{< ui >}}Not polling{{< /ui >}} | El sondeo está deshabilitado. |
| {{< ui >}}Enabling{{< /ui >}}, {{< ui >}}Disabling{{< /ui >}} | Se está aplicando un cambio de sondeo. |
| {{< ui >}}Deleting{{< /ui >}} | La colección y sus indicadores se están eliminando. |
| {{< ui >}}Delete failed{{< /ui >}} | La eliminación no finalizó. Elimine la colección de nuevo para volver a intentarlo. |

Un servidor está {{< ui >}}Healthy{{< /ui >}} cuando al menos una de sus colecciones está en buen estado, {{< ui >}}Error{{< /ui >}} cuando ninguna está en buen estado y al menos una tiene un error, y {{< ui >}}Pending{{< /ui >}} en caso contrario.

## Deshabilitar o habilitar el sondeo {#disable-or-enable-polling}

En la página del servidor ({{< ui >}}Integrations{{< /ui >}} > {{< ui >}}TAXII{{< /ui >}} > {{< ui >}}Configure{{< /ui >}}), use el interruptor en la columna {{< ui >}}Poll{{< /ui >}} de la tabla {{< ui >}}Collections{{< /ui >}} para deshabilitar o habilitar el sondeo.
- Deshabilitar detiene el sondeo y retira los indicadores de la colección del enriquecimiento de Cloud SIEM, sin eliminarlos.
- Habilitar reanuda el sondeo y restaura el enriquecimiento. Las colecciones habilitadas cuentan para el límite de 20.

## Reemplazar credenciales {#replace-credentials}

Para servidores que usan autenticación básica:
1. Vaya a {{< ui >}}Integrations{{< /ui >}} > {{< ui >}}TAXII{{< /ui >}} > {{< ui >}}Configure{{< /ui >}}, seleccione el servidor y luego haga clic en {{< ui >}}Replace Credentials{{< /ui >}}.
1. Ingrese completos el nuevo nombre de usuario y la nueva contraseña.
1. Haga clic en {{< ui >}}Save{{< /ui >}}.

Las nuevas credenciales se aplican a partir del siguiente sondeo. Si no son válidas, las colecciones del servidor muestran {{< ui >}}Error{{< /ui >}}.

## Eliminar una colección o servidor {#delete-a-collection-or-server}

En la página del servidor ({{< ui >}}Integrations{{< /ui >}} > {{< ui >}}TAXII{{< /ui >}} > {{< ui >}}Configure{{< /ui >}}, luego seleccione el servidor), puede eliminar una colección o el servidor completo:

- {{< ui >}}Delete Collection{{< /ui >}}, debajo de la fila de la colección en la tabla {{< ui >}}Collections{{< /ui >}}, detiene el sondeo, elimina los indicadores de la colección y detiene el enriquecimiento. Las otras colecciones del servidor no se ven afectadas.
- {{< ui >}}Delete TAXII Server{{< /ui >}}, en la parte superior de la página, elimina todas las colecciones del servidor y sus indicadores, luego el servidor y sus credenciales.

Para detener el enriquecimiento pero conservar los indicadores, [deshabilite el sondeo](#disable-or-enable-polling) en su lugar.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://docs.oasis-open.org/cti/taxii/v2.1/taxii-v2.1.html
[2]: /es/security/cloud_siem/ingest_and_enrich/threat_intelligence/
[3]: /es/security/cloud_siem/ingest_and_enrich/stix_threat_intelligence/
[5]: /es/account_management/rbac/permissions/#integrations