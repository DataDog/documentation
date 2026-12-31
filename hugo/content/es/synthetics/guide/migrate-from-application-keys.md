---
algolia:
  tags:
  - synthetics application key
  - synthetics access token
  - access_token_required
  - service access token
  - personal access token
description: Reemplace las claves de aplicación con Service Access Tokens, Personal
  Access Tokens o Workload Identity Federation para crear, editar y ejecutar pruebas
  Synthetic con la API, Terraform y datadog-ci.
further_reading:
- link: /account_management/service-access-tokens/
  tag: Documentación
  text: Tokens de acceso de servicio
- link: /account_management/personal-access-tokens/
  tag: Documentación
  text: Tokens de acceso personal
- link: /account_management/org_settings/service_accounts/
  tag: Documentación
  text: Cuentas de servicio
- link: /account_management/workload_identity_federation/
  tag: Documentación
  text: Federación de identidad de carga de trabajo
- link: /continuous_testing/cicd_integrations/configuration
  tag: Documentación
  text: Continuous Testing y configuración de CI/CD
title: Migrar de claves de aplicación a tokens de acceso
---
## Descripción general {#overview}

<div class="alert alert-warning">A partir del <strong>18 de enero de 2027</strong>, Datadog solo acepta tokens de acceso o Workload Identity Federation (WIF) para crear, editar o ejecutar pruebas Synthetic y conjuntos de pruebas con la API. Las solicitudes que utilizan claves de aplicación para estas operaciones fallan con un <code>403 access_token_required</code> error.</div>

Esto se aplica a [Terraform](#terraform), [`datadog-ci`](#datadog-ci) (`synthetics run-tests`, `synthetics deploy-tests`) y otros clientes de API. El inicio de sesión interactivo en la aplicación web de Datadog y los clientes basados en OAuth no se ven afectados por este cambio.

Los tokens de acceso funcionan con todas las operaciones de la API de Synthetics, por lo que puede migrar antes de la fecha de aplicación. Para elegir un reemplazo, consulte [Elija una credencial](#choose-a-credential).

### ¿Se ve afectado? {#are-you-affected}

Este cambio le afecta si utiliza claves de aplicación para crear, modificar o ejecutar pruebas Synthetic o conjuntos de pruebas mediante automatización, incluidos los siguientes casos:

- Terraform (el recurso `datadog_synthetics_test`)
- `datadog-ci` y las integraciones de CI creadas sobre él, como la [GitHub Action][5] y la [extensión de Azure DevOps][6]
- [Clientes de Datadog API][7]
- Scripts personalizados que llaman a la [API de Synthetics][8]

### Por qué este cambio {#why-this-change}

Las claves de aplicación tienen una larga duración de forma predeterminada y no requieren contextos de autorización, lo que las convierte en objetivos atractivos para los atacantes. Debido a que las pruebas Synthetic pueden hacer referencia a credenciales confidenciales, Datadog requiere tokens de acceso con contextos de permisos explícitos para crearlas, modificarlas y ejecutarlas. Esto refuerza el principio de menor privilegio y reduce el riesgo de acceso no autorizado a información confidencial.

## Elija una credencial {#choose-a-credential}

| Caso de uso | Credencial recomendada | Por qué |
|---|---|---|
| Canalizaciones de CI/CD en una plataforma compatible con WIF, como GitHub Actions o AWS | [Workload Identity Federation][1] | No hay secretos almacenados que deban rotarse ni que puedan filtrarse |
| Canalizaciones de CI/CD, Terraform, trabajos programados | [Service Access Token][2] | Propiedad de una [cuenta de servicio][9], no vinculada a un usuario individual; expiración opcional |
| Scripts personales y llamadas puntuales a la API | [Personal Access Token][3] | Vinculado a su usuario; requiere una expiración de entre 24 horas y un año |
| Uso interactivo de línea de comandos | [Datadog Pup CLI][4] | Utiliza OAuth a través de un inicio de sesión en el navegador; no es adecuado para la automatización sin supervisión |

Datadog recomienda cuentas de servicio para la automatización. Un PAT deja de funcionar si su propietario cambia de rol o deja la organización.

Los Service Access Tokens y los Personal Access Tokens son credenciales independientes y no necesitan una clave de API.

## Migrar a un Service Access Token {#migrate-to-a-service-access-token}

1. En [**Organization Settings** > **Service Accounts**][10], seleccione la cuenta de servicio que utiliza su automatización. Si no tiene una, [cree una cuenta de servicio][11].
2. [Crear un Service Access Token][12] con los contextos de Synthetics que requiere su automatización, como `synthetics_read` y `synthetics_write`. Si su automatización también administra variables globales o ubicaciones privadas, agregue los contextos correspondientes, como `synthetics_global_variable_write` o `synthetics_private_location_write`.
3. Reemplace la clave de aplicación por el nuevo token dondequiera que esté configurada la clave, como en la variable de entorno `DD_APP_KEY` o en su almacén de secretos de CI. Consulte [Actualice sus herramientas](#update-your-tools) para obtener configuraciones específicas de la herramienta.
4. Después de verificar que su automatización funciona con el nuevo token, [revoque la clave de aplicación][13] si no se utiliza en otra parte de su organización de Datadog. Si una clave de API estaba vinculada a la clave de aplicación, también puede [revocar la clave de API][14] si ningún otro flujo de trabajo la requiere.

Para usar un Personal Access Token en su lugar, cree uno desde [**Personal Settings** > **Access Tokens**][15] y siga los mismos pasos. Para obtener más detalles, consulte [Create a Personal Access Token][16].

## Actualice sus herramientas {#update-your-tools}

### Terraform {#terraform}

Los tokens de acceso funcionan con todas las versiones del [proveedor de Terraform de Datadog][17]: establezca el token en lugar de la clave de aplicación, en el argumento `app_key` o en la variable de entorno `DD_APP_KEY`.

A partir de la versión 4.11.0, el proveedor también admite la autenticación nativa con token Bearer a través del argumento `bearer_token` o la variable de entorno `DD_BEARER_TOKEN`:

```hcl
provider "datadog" {
  bearer_token = var.datadog_access_token
}
```

Para ejecutar Terraform sin una credencial almacenada, consulte [Workload Identity Federation][18].

### datadog-ci {#datadog-ci}

Los tokens de acceso funcionan con todas las versiones de [`datadog-ci`][19]: establezca el token en lugar de la clave de aplicación (`DD_APP_KEY` o `DATADOG_APP_KEY`).

A partir de la versión 5.29.0, también puede establecer el token con la variable de entorno `DD_ACCESS_TOKEN` o la opción `--accessToken`. Con esta opción, `datadog-ci` no requiere una clave de API ni una clave de aplicación:

```shell
export DD_ACCESS_TOKEN="<ACCESS_TOKEN>"
datadog-ci synthetics run-tests --public-id abc-def-ghi
```

Para integraciones de CI que envuelven `datadog-ci`, como [GitHub Action][5] y la [extensión de Azure DevOps][6], establezca el token de acceso en lugar de la clave de aplicación.

### API y clientes de API {#api-and-api-clients}

Pase el token de acceso como un token Bearer en el encabezado `Authorization`. Este método no requiere una clave de API:

```shell
curl -X POST "https://api.{{< region-param key="dd_site" >}}/api/v1/synthetics/tests/trigger/ci" \
  -H "Authorization: Bearer <ACCESS_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{"tests": [{"public_id": "abc-def-ghi"}]}'
```

Si sus scripts o clientes de API ya envían el encabezado `DD-APPLICATION-KEY`, puede pasar el token de acceso en ese encabezado en su lugar. Cuando un token de acceso válido se encuentra en el encabezado `DD-APPLICATION-KEY`, Datadog se autentica solo con el token y no evalúa el encabezado `DD-API-KEY`.

## Solución de problemas {#troubleshooting}

`403 access_token_required`
: La solicitud se autenticó con una clave de aplicación. Reemplace la clave de aplicación con un token de acceso, como se describe en [Migrar a un Service Access Token](#migrate-to-a-service-access-token).

`403 Forbidden` con un token de acceso
: Al token le falta un contexto requerido por la operación. Edite el token para agregar los contextos de Synthetics faltantes. Puede actualizar los contextos de un token existente sin crear uno nuevo.

Para obtener ayuda con esta migración, comuníquese con [Datadog Support][20].

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/account_management/workload_identity_federation/
[2]: /es/account_management/service-access-tokens/
[3]: /es/account_management/personal-access-tokens/
[4]: https://github.com/DataDog/pup
[5]: /es/continuous_testing/cicd_integrations/github_actions
[6]: /es/continuous_testing/cicd_integrations/azure_devops_extension
[7]: /es/extend/community/libraries/#api-and-dogstatsd-client-libraries
[8]: /es/api/latest/synthetics/
[9]: /es/account_management/org_settings/service_accounts/
[10]: https://app.datadoghq.com/organization-settings/service-accounts
[11]: /es/account_management/org_settings/service_accounts/#create-service-account
[12]: /es/account_management/service-access-tokens/#create-a-service-access-token
[13]: /es/account_management/api-app-keys/#remove-application-keys
[14]: /es/account_management/api-app-keys/#revoke-api-keys-or-remove-client-tokens
[15]: https://app.datadoghq.com/personal-settings/access-tokens
[16]: /es/account_management/personal-access-tokens/#create-a-personal-access-token
[17]: https://registry.terraform.io/providers/DataDog/datadog/latest/docs
[18]: /es/account_management/workload_identity_federation/#run-the-datadog-terraform-provider-from-github-actions
[19]: https://github.com/DataDog/datadog-ci/tree/master/packages/plugin-synthetics
[20]: /es/help/