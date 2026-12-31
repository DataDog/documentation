## Establecer información del usuario {% #set-user-information %}

{% img src="real_user_monitoring/browser/advanced_configuration/user-api.png" alt="API de usuario en la interfaz de usuario de RUM" /%}

| Atributo   | Tipo   | Descripción                                                                     |
| ----------- | ------ | ------------------------------------------------------------------------------- |
| `usr.id`    | String | (Obligatorio) Identificador único de usuario.                                              |
| `usr.name`  | String | (Opcional) Nombre descriptivo del usuario, que se muestra de forma predeterminada en la interfaz de usuario de RUM.              |
| `usr.email` | String | (Opcional) Correo electrónico del usuario, mostrado en la interfaz de usuario de RUM si el nombre de usuario no está presente. |

Para identificar sesiones de usuario, utilice la API `Datadog.setUserInfo(id:name:email:)`.

Por ejemplo:

{% tabs %}
{% tab label="Swift" %}

```swift
import DatadogCore

Datadog.setUserInfo(id: "1234", name: "John Doe", email: "john@doe.com")
```

{% /tab %}
{% tab label="Objective-C" %}

```objective-c
[DDDatadog setUserInfoWithUserId:@"1234" name:@"John Doe" email:@"john@doe.com" extraInfo:@{}];
```

{% /tab %}
{% /tabs %}

## Agregar propiedades de usuario {% #add-user-properties %}

Para añadir propiedades de usuario adicionales a las propiedades establecidas previamente, utilice la API `Datadog.addUserExtraInfo(_:)`.

```swift
import DatadogCore

Datadog.addUserExtraInfo(["company": "Foo"])
```

## Borrar información del usuario {% #clear-user-information %}

Para borrar la información del usuario (por ejemplo, cuando el usuario cierra sesión), utilice la API `Datadog.clearUserInfo()`.

```swift
import DatadogCore

Datadog.clearUserInfo()
```

## Establecer información de la cuenta {% #set-account-information %}

Si su aplicación es utilizada por organizaciones, espacios de trabajo o inquilinos, añada información de la cuenta a sus sesiones de RUM para:

* Analizar el rendimiento y los errores por cuenta
* Saber qué cuentas son las más afectadas por un problema
* Priorizar las correcciones según el valor de la cuenta

Añada información de la cuenta además de la información del usuario. No reemplaza la información del usuario.

El SDK reporta estos atributos:

| Atributo      | Tipo   | Descripción                                                 |
| -------------- | ------ | ----------------------------------------------------------- |
| `account.id`   | String | (Obligatorio) Identificador único de la cuenta.                       |
| `account.name` | String | (Opcional) Nombre descriptivo de la cuenta, que se muestra en la interfaz de usuario de RUM.  |

Para identificar cuentas, utilice la API `Datadog.setAccountInfo(id:name:extraInfo:)`.

Por ejemplo:

{% tabs %}
{% tab label="Swift" %}

```swift
import DatadogCore

Datadog.setAccountInfo(id: "acct-1234", name: "Acme Corp", extraInfo: ["tier": "enterprise"])
```

Para añadir atributos a la cuenta que ya configuró, utilice `Datadog.addAccountExtraInfo(_:)`. Llame a `Datadog.setAccountInfo(id:name:extraInfo:)` primero. Añadir información adicional antes de que exista una cuenta no tiene efecto.

```swift
Datadog.addAccountExtraInfo(["seats": 42])
```

{% /tab %}
{% tab label="Objective-C" %}

```objective-c
[DDDatadog setAccountInfoWithAccountId:@"acct-1234" name:@"Acme Corp" extraInfo:@{@"tier": @"enterprise"}];
```

Para añadir atributos a la cuenta que ya configuró, utilice `addAccountExtraInfo:`. Llame a `setAccountInfoWithAccountId:name:extraInfo:` primero. Añadir información adicional antes de que exista una cuenta no tiene efecto.

```objective-c
[DDDatadog addAccountExtraInfo:@{@"seats": @42}];
```

{% /tab %}
{% /tabs %}

Las claves proporcionadas en `extraInfo` se añaden al atributo `account`, por lo que `tier` se reporta como `account.tier`.

La información de la cuenta se adjunta a los eventos, registros, trazas e informes de fallos de RUM.

## Borrar información de la cuenta {% #clear-account-information %}

Para borrar la cuenta (por ejemplo, cuando el usuario cierra la sesión), utilice `Datadog.clearAccountInfo()`.

{% tabs %}
{% tab label="Swift" %}

```swift
Datadog.clearAccountInfo()
```

{% /tab %}
{% tab label="Objective-C" %}

```objective-c
[DDDatadog clearAccountInfo];
```

{% /tab %}
{% /tabs %}

{% alert level="info" %}
Al borrar la cuenta, se vacía el atributo `account` en la sesión activa y en la vista activa. Para conservar la cuenta en los datos ya recopilados, detenga la sesión con `RUMMonitor.shared().stopSession()` o la vista con `stopView(viewController:attributes:)` antes de borrarla.
{% /alert %}
