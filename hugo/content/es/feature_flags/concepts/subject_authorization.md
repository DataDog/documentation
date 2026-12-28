---
description: Controle qué sujetos pueden descargar asignaciones de marcadores para
  un entorno.
further_reading:
- link: /feature_flags/client/
  tag: Documentación
  text: SDK del lado del cliente
- link: /feature_flags/concepts/evaluation_context/
  tag: Documentación
  text: Contexto de evaluación
- link: /feature_flags/concepts/environments/
  tag: Documentación
  text: Entornos
title: Autorización de sujetos
---
## Descripción general {#overview}

La autorización de sujetos controla qué usuarios o cuentas pueden descargar asignaciones de marcadores para un entorno. Úsela para restringir las solicitudes de asignación a sujetos autenticados por su aplicación.

Esta configuración controla el acceso a las asignaciones de marcadores. Su backend sigue siendo responsable de verificar el acceso a las API y los datos de la aplicación.

<div class="alert alert-info">La autorización de sujetos está disponible bajo solicitud. Comuníquese con su representante de Datadog para solicitar acceso.</div>

## Cómo funciona {#how-it-works}

Su backend emite un JSON Web Token (JWT) firmado para un sujeto autenticado y un entorno. El SDK incluye este token con las solicitudes de asignación. Datadog valida el token y verifica que su sujeto y entorno coincidan con la solicitud antes de devolver nuevas asignaciones de marcadores al SDK.

El SDK envía el JWT junto con su token de cliente de Datadog existente. El token de cliente identifica a su organización de Datadog; el JWT autoriza las descargas de asignaciones para el sujeto y el entorno solicitados.

## Requisitos {#requirements}

- Acceso a la autorización de sujetos y proveedores OIDC personalizados en Workload Identity Federation (WIF).
- El permiso **Workload Identity Federation Write** para registrar un proveedor OIDC personalizado en WIF, y el permiso **Feature Flag Environment Write** para configurar el entorno. Consulte [Permisos y Access Control][7].
- Un backend que emite JWT firmados y publica sus claves públicas de firma en un punto de conexión JWKS.

### Clientes compatibles {#supported-clients}

| SDK | Versión mínima |
|-----|-----------------|
| [Android][12] (`dd-sdk-android-flags`) | `3.17.0` |
| [Browser][4] (`@datadog/openfeature-browser`) | `2.4.0` |
| [iOS][11] (`DatadogFlags`) | `3.23.0` |

Consulte [Client SDKs][1] para obtener instrucciones de instalación.

## Configure la autorización de sujetos {#set-up-subject-authorization}

Configure la autorización de sujetos en este orden:

1. [Prepare las claves de firma y publique un JWKS](#prepare-signing-keys-and-publish-a-jwks). Genere o seleccione claves de firma compatibles y publique las claves públicas en un punto de conexión HTTPS.
2. [Registre un proveedor OIDC](#register-an-oidc-provider). Registre su emisor y la URL de JWKS en Datadog y permita que pase el tiempo necesario para que las claves se propaguen.
3. [Emita tokens de sujeto](#issue-subject-tokens). Actualice su backend para emitir JWT para sujetos autenticados y el entorno previsto.
4. [Configure el cliente](#configure-the-client). Actualice su aplicación para obtener un JWT y suministrarlo a través del contexto de evaluación del SDK.
5. [Habilite la autorización a través de la API](#enable-authorization-through-the-api). Asocie el proveedor con el entorno y habilite la autorización en la misma actualización.
6. [Verifique la autorización](#verify-authorization). Confirme que las solicitudes válidas tengan éxito y que las solicitudes con tokens faltantes o no válidos sean rechazadas.

### Prepare las claves de firma y publique un JWKS {#prepare-signing-keys-and-publish-a-jwks}

Genere un par de claves de firma o seleccione un par existente que cumpla con los siguientes requisitos. Mantenga las claves privadas en su backend.

Publique sus claves de firma públicas en un punto de conexión de JSON Web Key Set (JWKS), con no más de tres claves de firma compatibles. Cada clave de firma debe usar RSA-2048 con exponente 65537 y un `kid` único de 1 a 128 bytes. Si está presente, `use` debe ser `sig`, y `key_ops` debe ser `["verify"]`.

Establezca `alg` en `PS256` o `RS256` en cada clave de firma. Todas las claves de firma compatibles en el JWKS de un proveedor deben declarar el mismo algoritmo. Se rechaza un JWKS que contenga claves de firma `PS256` y `RS256`. Las claves que no son RSA y las claves con un `alg` faltante o no admitido no se utilizan.

La URL de JWKS debe usar un nombre de servidor DNS público y HTTPS en el puerto 443, sin credenciales de URL, cadenas de consulta o fragmentos. El punto de conexión debe devolver las claves directamente, sin redirecciones.

### Registre un proveedor OIDC {#register-an-oidc-provider}

Registre un proveedor OIDC personalizado dedicado en la misma organización y sitio de Datadog que su entorno de Feature Flags. Los nombres de los proveedores y las URL de emisor deben ser únicos dentro de su organización.

Para registrar el proveedor en la interfaz de usuario:

1. Vaya a [**Organization Settings > Workload Identity Federation**][2] y haga clic en la pestaña **OIDC Providers**.
2. Haga clic en {{< ui >}}Add Provider{{< /ui >}} e ingrese esta configuración:

   - **Name:** Un nombre descriptivo para el proveedor, como `Feature Flags Subject Authorization - Staging`.
   - **Issuer URL:** El identificador exacto del emisor que su backend incluye en el claim `iss` del JWT, como `https://auth.example.com`.
   - **Key discovery:** Seleccione **Direct JWKS URL** (`direct_jwks`).
   - **JWKS URL:** El punto de conexión HTTPS que proporciona sus claves públicas de firma, como `https://auth.example.com/.well-known/jwks.json`.
   - **Org routing:** Seleccione **Org UUID in the token audience**.
   - **Audiences:** Un único valor, `datadog/<ORG_UUID>`. Encuentre el UUID de la organización en **Organization Settings > Workload Identity Federation**.
   - **Identity claim:** Use el claim `sub` predeterminado. No se admiten asignaciones personalizadas de claims de identidad.
   - **Required claims:** Agregue exactamente un comparador de claims:
     - **Claim name:** `feature_flags`
     - **Match:** **Exact**
     - **Value:** `true`

3. Haga clic en {{< ui >}}Create Provider{{< /ui >}}.

Para registrar el proveedor a través de la API, use la [API de creación de proveedor OIDC personalizado][9] con la misma configuración.

La URL del emisor debe usar un nombre de servidor DNS público y HTTPS en el puerto 443, sin credenciales de URL, cadenas de consulta ni fragmentos.

Use un emisor dedicado a su organización. No se admiten emisores compartidos que requieran claims adicionales para identificar a su organización.

Después de crear el proveedor, recupere y guarde su UUID:

- **Creado en la IU:** Use la [API de lista de proveedores][10], encuentre el proveedor que coincida con su URL de emisor y copie su `id`. Esta solicitud requiere el permiso **Workload Identity Federation Read**.
- **Creado a través de la API:** Copie `data.id` de la [respuesta de creación del proveedor][9].

Este flujo utiliza el registro del proveedor directamente; no requiere una asignación de identidad WIF, una asignación de entrada ni un intercambio de tokens.

Después de registrar el proveedor, espere al menos 15 minutos para que las claves de firma se propaguen antes de habilitar la autorización de sujetos.

La configuración del proveedor no se puede editar. Eliminar un proveedor utilizado por un entorno con la autorización habilitada puede hacer que las solicitudes de asignación devuelvan `503 ASSIGNMENT_AUTHORIZATION_UNAVAILABLE`. Para reemplazar un proveedor:

1. Deshabilite la autorización en los entornos afectados.
2. Elimine el proveedor.
3. Registre el proveedor de reemplazo y espere al menos 15 minutos para que se propaguen las claves.
4. Actualice la emisión de tokens de su backend y actualice los tokens de sujeto en las aplicaciones en ejecución.
5. Habilite la autorización con el nuevo UUID del proveedor.

### Emita tokens de sujeto {#issue-subject-tokens}

Recupere el UUID de su entorno de Feature Flags con la [API de Listar entornos][3]. Use este UUID en el claim `environment_id` del token.

Después de autenticar a un sujeto, emita un JWT desde su backend con una firma `PS256` o `RS256`. El encabezado JWT solo acepta estos campos:

- `alg`: Establezca en `PS256` o `RS256`, coincidiendo con el valor `alg` declarado por las claves de firma del proveedor.
- `kid`: El identificador de la clave de firma, entre 1 y 128 bytes.
- `typ`: Opcional. Si se incluye, establezca en `JWT`.

Se rechazan los campos de encabezado adicionales.

El token codificado completo debe tener 8.192 bytes o menos.

Por ejemplo, la carga útil del JWT decodificado contiene:

```json
{
  "iss": "https://auth.example.com",
  "aud": "datadog/<ORG_UUID>",
  "sub": "user-123",
  "environment_id": "<ENVIRONMENT_ID>",
  "feature_flags": true,
  "iat": 1800000000,
  "exp": 1800003600
}
```

Reemplace los valores de ejemplo de la siguiente manera:

- `iss` debe coincidir exactamente con la URL del emisor registrada.
- `aud` debe coincidir con la audiencia del proveedor.
- `sub` debe coincidir exactamente con `targetingKey` del SDK y no debe estar vacío.
- `environment_id` debe ser el UUID del entorno en minúsculas, con guiones, tal como lo devuelve la API de Listar entornos, no su nombre ni la configuración de entorno del SDK.
- `feature_flags` debe ser booleano `true`.
- `iat` y `exp` son marcas de tiempo UNIX obligatorias expresadas como números enteros en segundos. Establezca `iat` en la hora de emisión y `exp` en una hora de expiración posterior. Si está presente, `nbf` debe ser un número entero anterior a `exp`. Los tokens no deben estar expirados, y `iat` y `nbf` no deben estar en el futuro. Datadog permite una tolerancia de reloj de 30 segundos para estas verificaciones.

Devuelva el token firmado a la aplicación autenticada a través de su sesión existente o flujo de arranque. Mantenga la clave privada de firma en su backend. Un JWT está firmado, no cifrado. Omita secretos y datos personales innecesarios.

### Configure el cliente {#configure-the-client}

Actualice su aplicación para obtener un token de sujeto de su backend e inclúyalo en el atributo de contexto de evaluación reservado `dd_assignment_token`. Reemplácelo mediante una actualización completa del contexto antes de que caduque. Para la configuración del SDK, la actualización de tokens y los cambios de sujeto, consulte las guías vinculadas en [Clientes compatibles](#supported-clients).

### Habilite la autorización a través de la API {#enable-authorization-through-the-api}

Implemente la aplicación que reconoce tokens antes de habilitar la autorización en su entorno. Después de habilitar la autorización, se rechazan las solicitudes sin un token válido, incluidas las solicitudes de aplicaciones más antiguas que no proporcionan uno.

Utilice la [API de actualización de entorno][5] para asociar un proveedor OIDC registrado con el entorno y habilitar la autorización de sujeto en la misma actualización. Establezca estos atributos:

- `subject_authorization_state`: `enabled` o `disabled`. Los entornos tienen como valor predeterminado `disabled`.
- `subject_authorization_oidc_provider_id`: El UUID de su proveedor OIDC personalizado registrado. Obténgalo de la [respuesta de creación del proveedor][9] o de la [API de lista de proveedores][10]. Requerido cuando la autorización está habilitada.

1. Recupere la configuración actual del entorno con la [API de obtención de entorno][6], utilizando el UUID del entorno.

2. Actualice el mismo entorno con la [API de actualización de entorno][5]. Copie los valores actuales de `name`, `queries`, `is_production` y `require_feature_flag_approval` en el cuerpo de la solicitud y reemplace `<OIDC_PROVIDER_ID>` con el UUID de su proveedor. Este ejemplo habilita la autorización para un entorno de producción llamado `Production`:

   ```json
   {
     "data": {
       "type": "environments",
       "attributes": {
         "name": "Production",
         "queries": ["production"],
         "is_production": true,
         "require_feature_flag_approval": false,
         "subject_authorization_state": "enabled",
         "subject_authorization_oidc_provider_id": "<OIDC_PROVIDER_ID>"
       }
     }
   }
   ```

   Las actualizaciones requieren `name` y `queries`. Incluya los valores actuales de `is_production` y `require_feature_flag_approval` para conservarlos; si omite cualquiera de ellos, ese valor se restablece a `false`.

Configure la política del proveedor y del entorno por separado para cada sitio de Datadog. Utilice los UUID de organización y entorno de ese sitio en las notificaciones `aud` y `environment_id` del token.

Para deshabilitar la autorización, repita el proceso de lectura y actualización con `subject_authorization_state` establecido en `disabled`. La deshabilitación conserva la asociación del proveedor. Para borrar también la asociación, establezca `subject_authorization_oidc_provider_id` en `null` en esa actualización.

### Verificar autorización {#verify-authorization}

Después de habilitar la autorización, envíe nuevas solicitudes de asignación con el SDK configurado y verifique las respuestas para cada caso:

| Token proporcionado | Respuesta de asignación esperada |
|----------------|------------------------------|
| Un token válido para el sujeto y el entorno solicitados | La solicitud de asignación tiene éxito. |
| Sin token | `401 ASSIGNMENT_AUTHORIZATION_FAILED` |
| Un token emitido para un sujeto diferente | `401 ASSIGNMENT_AUTHORIZATION_FAILED` |

Las comprobaciones de rechazo confirman que la autorización se aplica. Inspeccione la respuesta de red de la solicitud de asignación en lugar de los valores de indicador evaluados, los cuales pueden provenir de asignaciones descargadas previamente. Guardar la política de entorno no verifica que las claves de firma se hayan propagado.

Si las solicitudes de asignación devuelven `503 ASSIGNMENT_AUTHORIZATION_UNAVAILABLE`, incluidas las solicitudes sin un token de sujeto, Datadog no puede acceder a claves de firma utilizables para el proveedor. Verifique la configuración del proveedor y el JWKS, y permita tiempo para la propagación de las claves.

Para errores de autorización, consulte [Solucionar problemas de descargas de asignaciones](#troubleshoot-assignment-downloads).

## Rotar claves de firma {#rotate-signing-keys}

Su JWKS puede contener hasta tres claves de firma compatibles, como las claves de firma anterior, actual y siguiente. Datadog utiliza todas las claves publicadas para validar los tokens.

1. Agregue la nueva clave pública a su JWKS, conservando las claves existentes. Utilice un `kid` nuevo y el mismo valor de `alg` que las claves existentes.
2. Espere al menos 15 minutos para que los cambios de clave se propaguen.
3. Verifique las descargas de asignaciones con un token firmado con la nueva clave, luego comience a emitir tokens de reemplazo con ella.
4. Mantenga las claves públicas antiguas publicadas hasta que expiren los tokens firmados con ellas. Elimine las claves después de que ya no sean necesarias.

Durante la rotación, una actualización de JWKS no válida puede dejar en uso claves publicadas anteriormente. Los tokens firmados con una clave nueva no publicada devuelven `401 ASSIGNMENT_AUTHORIZATION_FAILED`. Corrija el JWKS, espere el tiempo necesario para la propagación y verifique las descargas de asignaciones con la nueva clave.

Eliminar una clave no invalida inmediatamente en todas partes los tokens firmados con ella. Si Datadog no puede actualizar el JWKS, las claves publicadas anteriormente pueden seguir siendo utilizables. Comuníquese con su representante de Datadog si necesita ayuda para revocar una clave comprometida.

Cambiar los algoritmos de firma requiere reemplazar todas las claves de firma y puede interrumpir las descargas de asignaciones.

## Solucionar problemas con las descargas de asignaciones {#troubleshoot-assignment-downloads}

- **`401 ASSIGNMENT_AUTHORIZATION_FAILED`:** El token falta o no es válido. Verifique su firma, `alg`, `kid`, emisor, audiencia, sujeto, UUID de entorno, booleano `feature_flags` y marcas de tiempo. El `alg` del token debe coincidir con las claves de firma del proveedor.
- **`503 ASSIGNMENT_AUTHORIZATION_UNAVAILABLE`:** La configuración de verificación no está disponible. Verifique el proveedor seleccionado y la configuración admitida. Cada clave de firma debe declarar `alg` como `PS256` o `RS256`, y todas las claves compatibles deben usar el mismo algoritmo. Espere a que las claves se propaguen y comuníquese con su representante de Datadog si los errores persisten.
- **Errores de la API de entorno:** La API de entorno verifica que el proveedor esté registrado, no que sea compatible con la autorización del sujeto. Los ID de proveedor desconocidos o con formato incorrecto devuelven `400`. Si el registro de proveedores no está disponible, se devuelve `503`. La configuración de proveedor no admitida puede hacer que las solicitudes de asignación devuelvan `503 ASSIGNMENT_AUTHORIZATION_UNAVAILABLE`. Para `409`, verifique los detalles de la respuesta. Vuelva a cargar y reintente las solicitudes que presenten conflictos con la política de autorización, o resuelva los nombres o las consultas de entorno duplicados.

### Errores de autorización y recuperación {#authorization-failures-and-recovery}

La autorización controla las nuevas descargas; la expiración del token por sí sola no borra las asignaciones descargadas previamente. Después de una respuesta `401 ASSIGNMENT_AUTHORIZATION_FAILED`, o cualquier otra descarga fallida de una solicitud que incluyera un token, los SDK compatibles manejan las asignaciones almacenadas en caché de la siguiente manera:

| Asignaciones disponibles | Comportamiento del SDK |
|-----------------------|--------------|
| Asignaciones almacenadas en caché elegibles para la misma clave de segmentación | Continúa entregando esas asignaciones y entra en un estado obsoleto. |
| Asignaciones para una clave de segmentación diferente o ninguna asignación elegible almacenada en caché | Devuelve los valores predeterminados proporcionados por la aplicación y entra en un estado de error. |

Para recuperarse, obtenga un token válido para el sujeto y el entorno solicitados y proporciónelo a través de una actualización completa del contexto de evaluación. Una descarga exitosa restaura la evaluación normal sin recrear el cliente o proveedor del SDK.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/feature_flags/client/
[2]: https://app.datadoghq.com/organization-settings/workload-identity-federation
[3]: /es/api/latest/feature-flags/#list-environments
[4]: /es/feature_flags/client/javascript/#authorize-assignment-downloads
[5]: /es/api/latest/feature-flags/update-an-environment/
[6]: /es/api/latest/feature-flags/get-an-environment/
[7]: /es/feature_flags/concepts/permissions/
[9]: /es/api/latest/cloud-authentication/create-a-custom-oidc-provider/
[10]: /es/api/latest/cloud-authentication/list-all-custom-oidc-providers/
[11]: /es/feature_flags/client/ios/#authorize-assignment-downloads
[12]: /es/feature_flags/client/android/#authorize-assignment-downloads