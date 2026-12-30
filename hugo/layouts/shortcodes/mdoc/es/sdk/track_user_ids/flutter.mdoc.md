{% img src="real_user_monitoring/browser/advanced_configuration/user-api.png" alt="API de usuario en la IU de RUM" style="width:90%" /%}

## Establecer información de usuario {% #set-user-information %}

| Atributo   | Tipo   | Descripción                                                                     |
| ----------- | ------ | ------------------------------------------------------------------------------- |
| `usr.id`    | Cadena | (Obligatorio) Identificador de usuario único.                                              |
| `usr.name`  | Cadena | (Opcional) Nombre descriptivo del usuario, que se muestra de forma predeterminada en la IU de RUM.              |
| `usr.email` | Cadena | (Opcional) Correo electrónico del usuario, mostrado en la IU de RUM si el nombre de usuario no está presente. |

Para identificar sesiones de usuario, utilice `DatadogSdk.setUserInfo`.

Por ejemplo:

```dart
DatadogSdk.instance.setUserInfo("1234", "John Doe", "john@doe.com");
```

## Agregar propiedades de usuario {% #add-user-properties %}

Puede agregar atributos personalizados a su sesión de usuario. Esta información adicional se aplica automáticamente a registros, trazas y eventos de RUM.

Para eliminar un atributo existente, establézcalo en `null`.

Por ejemplo:

```dart
DatadogSdk.instance.addUserExtraInfo({
 'attribute_1': 'foo',
 'attribute_2': null,
});
```

## Borrar información de usuario {% #clear-user-information %}

Para borrar la información del usuario (por ejemplo, cuando el usuario cierra sesión), utilice la API `clearUserInfo` (requiere Flutter SDK v2.12.0 o posterior):

```dart
DatadogSdk.instance.clearUserInfo();
```

## Establecer información de cuenta {% #set-account-information %}

Si su aplicación es utilizada por organizaciones, espacios de trabajo o tenants, agregue información de cuenta a sus sesiones de RUM para:

* Analizar el rendimiento y los errores por cuenta
* Saber qué cuentas son las más afectadas por un problema
* Priorizar las correcciones según el valor de la cuenta

Agregue información de cuenta además de la información de usuario. No reemplaza la información del usuario.

El SDK reporta estos atributos:

| Atributo      | Tipo   | Descripción                                                 |
| -------------- | ------ | ----------------------------------------------------------- |
| `account.id`   | Cadena | (Obligatorio) Identificador único de cuenta.                       |
| `account.name` | Cadena | (Opcional) Nombre descriptivo de la cuenta, que se muestra en la IU de RUM.  |

Para identificar cuentas, utilice `DatadogSdk.setAccountInfo`.

Por ejemplo:

```dart
DatadogSdk.instance.setAccountInfo(
  id: 'acct-1234',
  name: 'Acme Corp',
  extraInfo: {'tier': 'enterprise'},
);
```

Las claves pasadas en `extraInfo` se añaden al atributo `account`, por lo que `tier` se reporta como `account.tier`.

Para añadir atributos a la cuenta que ya configuró, utilice `addAccountExtraInfo`. Llame a `setAccountInfo` primero. Añadir información adicional antes de que exista una cuenta no tiene efecto. Para eliminar un atributo existente, establézcalo en `null`.

```dart
DatadogSdk.instance.addAccountExtraInfo({
  'seats': 42,
});
```

La información de la cuenta se adjunta a los eventos de RUM, los registros y las trazas.

## Borrar información de la cuenta {% #clear-account-information %}

Para borrar la información de la cuenta (por ejemplo, cuando el usuario cierra sesión), utilice `clearAccountInfo`.

```dart
DatadogSdk.instance.clearAccountInfo();
```

{% alert level="info" %}
Al borrar la información de la cuenta se vacía el atributo `account` en la sesión activa y en la vista activa. Para conservar la cuenta en los datos ya recopilados, detenga la sesión con `DatadogRum.stopSession` o la vista con `DatadogRum.stopView` antes de borrar la información de la cuenta.
{% /alert %}
