{% img src="real_user_monitoring/browser/advanced_configuration/user-api.png" alt="API de usuario en la IU de RUM" style="width:90%" /%}

## Establecer información de usuario {% #set-user-information %}

| Atributo   | Tipo   | Descripción                                                                     |
| ----------- | ------ | ------------------------------------------------------------------------------- |
| `usr.id`    | String | (Requerido) Identificador de usuario único.                                              |
| `usr.name`  | String | (Opcional) Nombre descriptivo del usuario, que se muestra de forma predeterminada en la IU de RUM.              |
| `usr.email` | String | (Opcional) Correo electrónico del usuario, que se muestra en la IU de RUM si no se proporciona el nombre de usuario. |

Para identificar sesiones de usuario, use `SetUserInfo`. Por ejemplo:

```csharp
DatadogSdk.Instance.SetUserInfo("1234", "John Doe", "john@doe.com");
```

## Agregar propiedades de usuario {% #add-user-properties %}

Para agregar atributos personalizados al usuario actual, use `AddUserExtraInfo`. Esta información adicional se aplica automáticamente a registros, trazas y eventos de RUM. Para eliminar un atributo existente, establézcalo en `null`.

```csharp
DatadogSdk.Instance.AddUserExtraInfo(new ()
{
 { "attribute_1", "foo" },
 { "attribute_2", null },
});
```

## Borrar información de usuario {% #clear-user-information %}

El SDK de Unity no documenta una API dedicada para borrar la información del usuario. Para eliminar propiedades de usuario individuales, establézcalas en `null` con `AddUserExtraInfo`.
