## Establecer información del usuario {% #set-user-information %}

| Atributo | Tipo | Descripción |
| --- | --- | --- |
| `usr.id` | String | (Obligatorio) Identificador único de usuario. |
| `usr.name` | String | (Opcional) Nombre fácil de reconocer, que se muestra de forma predeterminada en la UI de Datadog. |
| `usr.email` | String | (Opcional) Correo electrónico del usuario, que se muestra en la UI cuando no se indica el nombre de usuario. |

Para identificar las sesiones de usuario, llame a `SetUserInfo` en el core:

{% tabs %}
{% tab label="C++" %}

```cpp
core->SetUserInfo("1234", "John Doe", "john@doe.com");
```

{% /tab %}
{% tab label="C" %}

```c
dd_core_set_user_info(core, "1234", "John Doe", "john@doe.com", NULL);
```

{% /tab %}
{% /tabs %}

## Agregar propiedades de usuario {% #add-user-properties %}

Para agregar propiedades adicionales al usuario actual sin reemplazar la información del usuario existente, llame a `AddUserExtraInfo` en el core.

## Borrar información del usuario {% #clear-user-information %}

Para eliminar toda la información del usuario, por ejemplo, cuando el usuario cierra sesión, llame a `ClearUserInfo` en el core.

## Establecer información de la cuenta {% #set-account-information %}

Para asociar una cuenta (como una organización, un workspace o un tenant) con la sesión actual, llame a `SetAccountInfo` en el core.

| Atributo | Tipo | Descripción |
| --- | --- | --- |
| `account.id` | String | (Obligatorio) Identificador único de cuenta. |
| `account.name` | String | (Opcional) Nombre de la cuenta, que se muestra en la UI de Datadog. |

{% tabs %}
{% tab label="C++" %}

```cpp
core->SetAccountInfo("org-456", "Acme Corp");
```

{% /tab %}
{% tab label="C" %}

```c
dd_core_set_account_info(core, "org-456", "Acme Corp", NULL);
```

{% /tab %}
{% /tabs %}

Para incorporar propiedades adicionales a la cuenta actual, llame a `AddAccountExtraInfo`.

## Borrar información de la cuenta {% #clear-account-information %}

Para eliminar toda la información de la cuenta, llame a `ClearAccountInfo` en el core.
