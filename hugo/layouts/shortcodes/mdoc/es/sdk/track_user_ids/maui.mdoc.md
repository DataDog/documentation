## Establecer información del usuario {% #set-user-information %}

| Atributo | Tipo | Descripción |
|---|---|---|
| `usr.id` | Cadena | (Obligatorio) Identificador único del usuario. |
| `usr.name` | Cadena | (Opcional) Nombre descriptivo del usuario, que se muestra de forma predeterminada en la interfaz de usuario de RUM. |
| `usr.email` | Cadena | (Opcional) Correo electrónico del usuario, que se muestra en la interfaz de usuario de RUM cuando el nombre de usuario no está presente. |

```csharp
// Set the user (id is required)
DdSdk.SetUserInfo("user-123", "Jane Doe", "jane@example.com",
    new Dictionary<string, object> { { "plan", "premium" } });
```

## Agregar propiedades del usuario {% #add-user-properties %}

Para añadir campos adicionales al usuario actual, utilice `AddUserExtraInfo`. Los campos se combinan con la información del usuario existente.

```csharp
DdSdk.AddUserExtraInfo(new Dictionary<string, object> { { "subscription", "annual" } });
```

## Borrar información del usuario {% #clear-user-information %}

Para borrar la información del usuario, por ejemplo, al cerrar sesión, utilice `ClearUserInfo`:

```csharp
DdSdk.ClearUserInfo();
```

## Establecer información de la cuenta {% #set-account-information %}

Para aplicaciones B2B, `DdSdk.SetAccountInfo` asocia una identidad de cuenta a cada evento. Úselo junto con la información del usuario, no en su lugar.

| Atributo      | Tipo   | Descripción                                                 |
| -------------- | ------ | ----------------------------------------------------------- |
| `account.id`   | Cadena | (Obligatorio) Identificador único de la cuenta.                       |
| `account.name` | Cadena | (Opcional) Nombre descriptivo para la cuenta, que se muestra en la interfaz de usuario de RUM.  |

```csharp
DdSdk.SetAccountInfo("acct-456", "Acme Corp",
    new Dictionary<string, object> { { "tier", "enterprise" } });

DdSdk.AddAccountExtraInfo(new Dictionary<string, object> { { "region", "us-east" } });
```

Las claves incluidas en el diccionario de información adicional se agregan al atributo `account`, por lo que `tier` se registra como `account.tier`. Llame a `SetAccountInfo` antes de `AddAccountExtraInfo`. Agregar información adicional antes de que exista una cuenta no tiene efecto.

## Borrar información de la cuenta {% #clear-account-information %}

Para eliminar la información de la cuenta, use `ClearAccountInfo`:

```csharp
DdSdk.ClearAccountInfo();
```
