{% img src="real_user_monitoring/browser/advanced_configuration/user-api.png" alt="API de usuario en la IU de RUM" /%}

## Establecer información del usuario {% #set-user-information %}

| Atributo   | Tipo   | Descripción                                                                     |
| ----------- | ------ | ------------------------------------------------------------------------------- |
| `usr.id`    | Cadena | (Obligatorio) Identificador único de usuario.                                              |
| `usr.name`  | Cadena | (Opcional) Nombre descriptivo del usuario, que se muestra de forma predeterminada en la IU de RUM.              |
| `usr.email` | Cadena | (Opcional) Correo electrónico del usuario, que se muestra en la IU de RUM si el nombre de usuario no está presente. |
| `usr.extraInfo` | Objeto | (Opcional) Incluya atributos personalizados como el tipo de suscripción o cualquier información específica del usuario que mejore el contexto del usuario en las sesiones de RUM. |

Para identificar las sesiones de usuario, utilice la API `setUserInfo`, por ejemplo:

```js
DdSdkReactNative.setUserInfo({
    id: '1337',
    name: 'John Smith',
    email: 'john@example.com',
    extraInfo: {
        type: 'premium'
    }
});
```

## Agregar propiedades de usuario {% #add-user-properties %}

Para agregar o actualizar la información del usuario, utilice `addUserExtraInfo` para modificar los detalles del usuario existente:

```js
DdSdkReactNative.addUserExtraInfo({
    hasPaid: 'true'
});
```

## Borrar información del usuario {% #clear-user-information %}

Para borrar la información del usuario (por ejemplo, cuando el usuario cierra sesión), llame a la API `clearUserInfo`:

```js
DdSdkReactNative.clearUserInfo();
```

## Establecer información de la cuenta {% #set-account-information %}

Si su aplicación es utilizada por organizaciones, espacios de trabajo o tenants, agregue información de la cuenta a sus sesiones de RUM para:

* Analizar el rendimiento y los errores por cuenta
* Conocer qué cuentas son las más afectadas por un problema
* Priorizar las correcciones según el valor de la cuenta

Agregue información de la cuenta además de la información del usuario. No reemplaza la información del usuario.

El SDK reporta estos atributos:

| Atributo      | Tipo   | Descripción                                                 |
| -------------- | ------ | ----------------------------------------------------------- |
| `account.id`   | Cadena | (Obligatorio) Identificador único de cuenta.                       |
| `account.name` | Cadena | (Opcional) Nombre descriptivo de la cuenta, que se muestra en la IU de RUM.  |

Para identificar cuentas, utilice la API `setAccountInfo`. Por ejemplo:

```js
DdSdkReactNative.setAccountInfo({
    id: 'acct-1234',
    name: 'Acme Corp',
    extraInfo: {
        tier: 'enterprise'
    }
});
```

Las claves pasadas en `extraInfo` se añaden al atributo `account`, por lo que `tier` se reporta como `account.tier`.

Para añadir atributos a la cuenta que ya configuró, utilice `addAccountExtraInfo`. Llame a `setAccountInfo` primero. Si no se configura ninguna cuenta, el SDK ignora la información adicional de la cuenta y registra una advertencia.

```js
DdSdkReactNative.addAccountExtraInfo({
    seats: 42
});
```

La información de la cuenta se adjunta a los eventos, registros y trazas de RUM.

## Borrar información de la cuenta {% #clear-account-information %}

Para borrar la información de la cuenta (por ejemplo, cuando el usuario cierra sesión), utilice `clearAccountInfo`:

```js
DdSdkReactNative.clearAccountInfo();
```

{% alert level="info" %}
Al borrar la cuenta se vacía el atributo `account` en la sesión activa y en la vista activa. Para conservar la cuenta en los datos ya recopilados, detenga la sesión o la vista antes de borrar.
{% /alert %}
