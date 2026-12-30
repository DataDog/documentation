---
aliases:
- /es/agent/guide/datadog-disaster-recovery/
further_reading:
- link: https://www.datadoghq.com/blog/ddr-mitigates-cloud-provider-outages/
  tag: Blog
  text: Datadog Disaster Recovery mitiga las interrupciones del proveedor de la nube
site_support_id: datadog_disaster_recovery
title: Datadog Disaster Recovery
---
{{< callout header="Disponibilidad limitada" url="#" btn_hidden="true" >}}
Datadog Disaster Recovery se ofrece actualmente de forma limitada. Comuníquese con su equipo de cuenta de Datadog para verificar la disponibilidad para su organización.
{{< /callout >}}

Datadog Disaster Recovery (DDR) mantiene su observabilidad en funcionamiento cuando una región de proveedor de nube o los servicios de Datadog dentro de ella sufren interrupciones. Con DDR, usted configura una organización de Datadog secundaria en una región diferente con antelación y replica sus recursos en ella. Cuando realiza una conmutación por error, el sitio secundario ya cuenta con los dashboards, monitores y usuarios que su equipo necesita.

DDR utiliza un modelo activo-pasivo: su sitio secundario permanece sincronizado pero pasivo hasta que usted decida realizar la conmutación por error hacia él. La conmutación por error nunca es automática; usted elige cuándo realizar el cambio.

DDR también le permite realizar simulacros periódicos de recuperación ante desastres para probar su capacidad de recuperación ante interrupciones y ayudar a cumplir con sus necesidades comerciales y de cumplimiento normativo.

## Cómo funciona DDR {#how-ddr-works}

DDR tiene dos partes independientes. Ambas son necesarias para la conmutación por error:

* **Sincronización de la organización**: Datadog replica periódicamente paneles, monitores, usuarios, notebooks y otros recursos desde su organización principal a una organización secundaria en otra región. Usted es responsable de la configuración inicial, lo que incluye crear la organización secundaria, configurar SSO y configurar las integraciones de nube.
* **Conmutación por error de tráfico**: Cuando su región principal no está disponible, sus Agents y otras fuentes de telemetría deben enviar datos a la región secundaria. Datadog recomienda la conmutación por error de DNS iniciada por el cliente para redirigir este tráfico. Para otras opciones de conmutación por error, comuníquese con su equipo de cuenta de Datadog.

## Lo que admite DDR {#what-ddr-supports}

| Categoría | Admitido | No admitido |
|----------|-----------|---------------|
| Telemetría | Trazas de APM, registros, métricas, procesos, profiling y Synthetic Monitoring | Otros tipos de telemetría (como RUM) |
| Activos y configuraciones | Usuarios, roles, paneles, monitores, configuraciones de registros y otros recursos [admitidos por Datadog Sync CLI][6] | Reglas de detección de Cloud SIEM y configuración de señales; configuraciones de Observability Pipelines (canalizaciones, procesadores, destinos) |
| Integrations | Integraciones de Agent y de nube (AWS, Azure, Google Cloud) | Sincronización automática de configuraciones de integración y credenciales entre organizaciones. |

**Configuración de integración**: Debe configurar manualmente las integraciones y las credenciales en su organización secundaria. Consulte [Configurar las integraciones en la nube](#set-up-cloud-integrations).

## Requisitos previos {#prerequisites}

La versión mínima del Datadog Agent que necesita depende de los productos que utilice:

|Telemetría admitida |Productos admitidos          |Versión de Agent requerida | 
|--------------------|----------------------------|-----------------------|
|Logs                |Logs                        | v7.54+                |
|Métricas             |Infrastructure Monitoring   | v7.54+                |
|Traces              |APM                         | v7.68+                |

Para cada fuente de telemetría sin Agent admitida que utilice, valide su comportamiento de almacenamiento en caché de DNS y reutilización de conexiones. Consulte [Recommended Settings for DNS Failover][14] para obtener orientación sobre la configuración.

**Requisitos para la conmutación por error de DNS iniciada por el cliente**: La telemetría solo se admite si su tipo, fuente y ruta de ingesta aparecen como admitidos en esta documentación. La fuente debe enviar telemetría al dominio delegado de Datadog y volver a resolver el DNS para detectar cambios en el destino. No se admiten las fuentes que nunca vuelven a resolver el DNS o que almacenan el DNS en caché indefinidamente.

## Configuración {#setup}

Siga estos pasos para habilitar Datadog Disaster Recovery. Si tiene preguntas sobre cualquiera de los pasos, comuníquese con su [Customer Success Manager][8] o con el [Datadog Support][9].

### 1. Cree y vincule su organización secundaria {#1-create-and-link-your-secondary-organization}

{{% collapse-content title="1\. Cree su organización secundaria" level="h4" %}}

[Regístrese][10] para crear una nueva organización de Datadog en un sitio de Datadog en una región y un centro de datos diferentes de los de su organización principal. Esto proporciona separación geográfica.

Esta organización debe ser independiente y no depender de ninguna otra organización. Consulte la [lista de sitios de Datadog][11] para ver los sitios disponibles. Trabaje con su equipo de cuenta de Datadog para determinar el sitio secundario adecuado para su organización.

{{% /collapse-content %}}

{{% collapse-content title="2\. Cree una cuenta de servicio dedicada para la sincronización" level="h4" id="syncing-data" %}}

Datadog administra la sincronización de recursos en su nombre utilizando la herramienta de código abierto [datadog-sync-cli][5]. Replica paneles, monitores, usuarios, notebooks y [otros tipos de recursos admitidos][6] desde su organización principal a su organización secundaria según un horario.

Cree una [cuenta de servicio][7] de Datadog en su organización secundaria para la sincronización administrada y comparta su UUID con su equipo de cuenta de Datadog.

Cuando es posible, los recursos sincronizados se aprovisionan bajo un usuario asociado a su propietario original. De lo contrario, se aprovisionan bajo la cuenta de servicio.

{{% /collapse-content %}}

{{% collapse-content title="3\. Comparta los detalles de la organización con Datadog" level="h4" %}}

Comparta el nombre y los detalles de su nueva organización con su equipo de cuenta de Datadog.

Datadog configura su nueva organización como su organización secundaria de conmutación por error e inicia el proceso de sincronización. Espere la confirmación de que la sincronización ha comenzado.

{{% /collapse-content %}}

{{% collapse-content title="4\. Recupere los ID de organización y vincule las organizaciones" level="h4" %}}

<div class="alert alert-info">Por razones de seguridad, Datadog no puede vincular organizaciones en su nombre.</div>

Después de que su equipo de cuenta de Datadog confirme que la sincronización ha comenzado:

1. Agregue el [`disaster_recovery_status_write` contexto][12] a su [clave de aplicación][13] en la organización principal.

1. Utilice el punto de conexión [List your managed organizations][1] para recuperar los ID públicos de sus organizaciones principal y secundaria.

1. Ejecute los siguientes comandos, reemplazando los marcadores de posición con los valores correspondientes:

    ```shell
    export PRIMARY_DD_API_KEY=<PRIMARY_ORG_API_KEY>
    export PRIMARY_DD_APP_KEY=<PRIMARY_ORG_APP_KEY>
    export PRIMARY_DD_API_URL=<PRIMARY_ORG_API_SITE>

    export DDR_ORG_ID=<DDR_ORG_PUBLIC_ID>
    export PRIMARY_ORG_ID=<PRIMARY_ORG_PUBLIC_ID>
    export USER_EMAIL=<USER_EMAIL>
    export CONNECTION='{"data":{"id":"'${PRIMARY_ORG_ID}'","type":"hamr_org_connections","attributes":{"TargetOrgUuid":"'${DDR_ORG_ID}'","HamrStatus":1,"ModifiedBy":"'${USER_EMAIL}'", "IsPrimary":true}}}'

    curl -v -H "Content-Type: application/json" -H \
    "dd-api-key:${PRIMARY_DD_API_KEY}" -H \
    "dd-application-key:${PRIMARY_DD_APP_KEY}" --data "${CONNECTION}" --request POST ${PRIMARY_DD_API_URL}/api/v2/hamr
    ```

Después de vincular sus organizaciones, solo su organización secundaria muestra el banner de DDR.

{{% /collapse-content %}}

### 2. Configure el acceso, las integraciones y la sincronización {#2-configure-access-integrations-and-sync}

{{% collapse-content title="1\. Configure el inicio de sesión único (SSO) para su organización secundaria" level="h4" %}}

Datadog recomienda utilizar SSO para que todos sus usuarios puedan iniciar sesión en su organización secundaria durante una interrupción. Vaya a [Organization Settings][2] en su organización secundaria para configurar [SAML][3] o Google Login para sus usuarios.

La sincronización administrada replica las cuentas de usuario de su organización principal a su organización secundaria. Datadog recomienda configurar [Just-in-Time provisioning con SAML][4] para que los usuarios puedan acceder a su organización secundaria durante una conmutación por error sin necesidad de restablecer sus contraseñas.

{{% /collapse-content %}}

{{% collapse-content title="2\. Configure las integraciones en la nube" level="h4" id="set-up-cloud-integrations" %}}

Las integraciones en la nube, como AWS y Google Cloud, recopilan datos a través de las API de su proveedor de nube. Su conmutación por error es independiente de la conmutación por error de DNS.

Configure cada integración admitida, incluidos sus ajustes y credenciales, tanto en su organización principal como en la secundaria antes de que ocurra un incidente. Durante el funcionamiento normal, Datadog recopila datos solo a través de las integraciones de la organización principal.

<div class="alert alert-danger">La conmutación por error de las integraciones en la nube a su organización secundaria detiene toda la recopilación de datos de estas integraciones en su organización principal mientras se mantenga esa conmutación por error. Realice la conmutación por error de las integraciones en la nube solo como parte de una conmutación por error real.</div>

{{% /collapse-content %}}

{{% collapse-content title="3\. Verifique el acceso y los recursos sincronizados" level="h4" %}}

Una vez que la sincronización esté lista, confirme que:

- Puede acceder a su organización secundaria.
- Sus usuarios, roles, paneles, monitores y configuraciones de registros se han copiado desde su organización principal.

{{% /collapse-content %}}

### 3. Configure la conmutación por error basada en DNS {#3-set-up-dns-based-failover}

{{% collapse-content title="1\. Configure la conmutación por error de DNS iniciada por el cliente" level="h4" id="set-up-customer-initiated-dns-failover" %}}

La conmutación por error de DNS iniciada por el cliente le brinda control directo sobre cuándo y dónde ocurre la conmutación por error, utilizando un registro DNS de su propiedad. Esta es la ruta recomendada para activar una conmutación por error de DDR, ya que no requiere coordinación con Datadog en el momento de la conmutación por error. Si la conmutación por error de DNS iniciada por el cliente no es adecuada para su organización, comuníquese con su equipo de cuenta de Datadog para conocer otras alternativas.

La conmutación por error de DNS iniciada por el cliente funciona mediante una delegación de DNS de dos pasos:

- Delegación de Datadog a su dominio: `<CUSTOMER>.mrf.datadoghq.com` → `CNAME` → `datadog.<YOUR_DOMAIN>`
- Registro de su dominio, que apunta al centro de datos activo: `datadog.<YOUR_DOMAIN>` → `CNAME` → `mrf.<DATA_CENTER>.datadoghq.com`

Para configurar la delegación de DNS de dos pasos:

1. Cree un registro `CNAME` (por ejemplo, `datadog.<YOUR_DOMAIN>`) con su proveedor de DNS.
1. Apunte este registro al punto de conexión del centro de datos principal de Datadog. El equipo de su cuenta de Datadog le proporciona la lista de puntos de conexión de centros de datos disponibles para su organización.
1. Comparta el dominio elegido con el equipo de su cuenta de Datadog para que Datadog pueda configurar la delegación `CNAME` inicial por su parte.

{{% /collapse-content %}}

{{% collapse-content title="2\. Configure los Agents y otras fuentes de telemetría" level="h4" id="optimize-dns-configurations" %}}

La velocidad de conmutación por error depende del tiempo de vida (TTL) de su registro DNS y de la rapidez con la que los Agents y otras fuentes de telemetría detecten los cambios de DNS. Configure de forma conjunta el almacenamiento en caché de DNS y la reutilización de conexiones para ayudar a cumplir con su objetivo de tiempo de recuperación (RTO).

1. Configure sus Agents y otras fuentes de telemetría para usar el dominio delegado por Datadog (`<CUSTOMER>.mrf.datadoghq.com`) como punto de conexión de entrada en lugar de una [URL del sitio][11] estándar de Datadog.
1. Aplique la [Configuración recomendada para la conmutación por error de DNS][14] para configurar el almacenamiento en caché de DNS y la reutilización de conexiones.
1. Valide la cadena DNS de extremo a extremo con su equipo de cuenta de Datadog antes de depender de ella durante una conmutación por error real.

{{% /collapse-content %}}

{{% collapse-content title="3\. Pruebe la conmutación por error de DNS" level="h4" %}}

Datadog recomienda validar su configuración de conmutación por error de DNS con un simulacro programado antes de necesitarla durante un incidente real. No realice la conmutación por error de las integraciones en la nube durante este simulacro.

1. Actualice su registro `CNAME` para que apunte al punto de conexión del centro de datos secundario de Datadog (por ejemplo, de `mrf.us5.datadoghq.com` a `mrf.us3.datadoghq.com`). No se requiere coordinación con Datadog para iniciar la conmutación por error de DNS.
1. Confirme que la nueva telemetría aparezca en su organización secundaria.
1. Restaure el valor original de su registro `CNAME` para revertir los cambios.
1. Confirme que la nueva telemetría se reanude en su organización principal.

Datadog recomienda realizar este simulacro al menos una vez al año y después de cualquier cambio importante en su proveedor de DNS o canalización de telemetría.

{{% /collapse-content %}}

## Realice la conmutación por error durante un incidente {#fail-over-during-an-incident}

Después de completar y probar su configuración de conmutación por error de DNS, puede realizar la conmutación por error durante un incidente. Para realizar la conmutación por error:

1. Actualice su registro `CNAME` para que apunte al punto de conexión del centro de datos secundario de Datadog (por ejemplo, de `mrf.us5.datadoghq.com` a `mrf.us3.datadoghq.com`). No se requiere coordinación con Datadog para iniciar la conmutación por error de DNS.
1. Si utiliza integraciones en la nube compatibles, vaya a {{< ui >}}Disaster Recovery{{< /ui >}} en su organización secundaria y haga clic en {{< ui >}}Fail over your integrations{{< /ui >}}. Datadog deja de recopilar datos de integración en la organización principal y comienza a recopilarlos en la organización secundaria.
1. Confirme que la nueva telemetría aparezca en su organización secundaria.

Cuando la región principal esté disponible y esté listo para regresar, restaure el valor original de su registro `CNAME`. Confirme que la nueva telemetría se reanude en su organización principal.

Si realizó la conmutación por error de las integraciones en la nube, regrese a {{< ui >}}Disaster Recovery{{< /ui >}} en su organización secundaria y utilice el mismo botón para cambiar la recopilación de datos de integración de vuelta a la organización principal. Datadog reanuda la recopilación en la organización principal y la detiene en la organización secundaria. Confirme que los nuevos datos de integración aparezcan en su organización principal.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/api/latest/organizations/list-your-managed-organizations/
[2]: https://app.datadoghq.com/organization-settings/users
[3]: /es/account_management/saml/
[4]: /es/account_management/saml/#just-in-time-jit-provisioning
[5]: https://github.com/DataDog/datadog-sync-cli
[6]: https://github.com/DataDog/datadog-sync-cli#supported-resources
[7]: /es/account_management/org_settings/service_accounts/
[8]: mailto:success@datadoghq.com
[9]: https://www.datadoghq.com/support/
[10]: https://app.datadoghq.com/signup
[11]: /es/getting_started/site#access-the-datadog-site
[12]: /es/account_management/guide/secure-configuration/#audit-and-compliance
[13]: /es/account_management/api-app-keys#application-keys
[14]: /es/disaster_recovery/recommended_settings