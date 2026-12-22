## Establecer información del usuario {% #set-user-information %}

{% img src="real_user_monitoring/browser/advanced_configuration/user-api.png" alt="Atributos de usuario de una sesión en la interfaz de usuario de RUM" /%}

| Atributo   | Tipo   | Descripción                                                                     |
| ----------- | ------ | ------------------------------------------------------------------------------- |
| `usr.id`    | Cadena | (Obligatorio) Identificador único de usuario.                                              |
| `usr.name`  | Cadena | (Opcional) Nombre descriptivo del usuario, que se muestra de forma predeterminada en la interfaz de usuario de RUM.              |
| `usr.email` | Cadena | (Opcional) Correo electrónico del usuario, mostrado en la interfaz de usuario de RUM si el nombre de usuario no está presente. |

Para identificar sesiones de usuario, utilice la API `setUserInfo`, por ejemplo:

```kotlin
Datadog.setUserInfo("1234", "John Doe", "john@doe.com")
```

## Agregar propiedades del usuario {% #add-user-properties %}

Para añadir propiedades adicionales a la información del usuario que ya estableció, utilice la API `addUserExtraInfo`:

```kotlin
Datadog.addUserExtraInfo(mapOf("plan" to "premium"))
```

## Borrar información del usuario {% #clear-user-information %}

Para borrar la información del usuario (por ejemplo, cuando el usuario cierra sesión), utilice la API `clearUserInfo` (requiere Kotlin Multiplatform SDK v1.3.0 o posterior):

```kotlin
Datadog.clearUserInfo()
```

## Establecer información de la cuenta {% #set-account-information %}

Si su aplicación es utilizada por organizaciones, espacios de trabajo o inquilinos, agregue información de la cuenta a sus sesiones de RUM para:

* Analizar el rendimiento y los errores por cuenta
* Saber qué cuentas son las más afectadas por un problema
* Priorizar las correcciones según el valor de la cuenta

Agregue información de la cuenta además de la información del usuario. No reemplaza la información del usuario.

El SDK reporta estos atributos:

| Atributo      | Tipo   | Descripción                                                 |
| -------------- | ------ | ----------------------------------------------------------- |
| `account.id`   | Cadena | (Obligatorio) Identificador único de cuenta.                       |
| `account.name` | Cadena | (Opcional) Nombre descriptivo para la cuenta, que se muestra en la interfaz de usuario de RUM.  |

Para identificar cuentas, utilice la API `setAccountInfo`. Por ejemplo:

```kotlin
Datadog.setAccountInfo("acct-1234", "Acme Corp", mapOf("tier" to "enterprise"))
```

Las claves que se pasan en `extraInfo` se agregan al atributo `account`, por lo que `tier` se reporta como `account.tier`.

Para añadir atributos a la cuenta que ya configuró, utilice `addAccountExtraInfo`. Llame a `setAccountInfo` primero. Agregar información adicional antes de que exista una cuenta no tiene efecto.

```kotlin
Datadog.addAccountExtraInfo(mapOf("seats" to 42))
```

La información de la cuenta se adjunta a los eventos y registros de RUM.

## Borrar información de la cuenta {% #clear-account-information %}

Para borrar la información de la cuenta (por ejemplo, cuando el usuario cierra sesión), utilice `clearAccountInfo`:

```kotlin
Datadog.clearAccountInfo()
```

{% alert level="info" %}
Borrar la cuenta vacía el atributo `account` en la sesión activa y en la vista activa. Para conservar la cuenta en los datos ya recopilados, detenga la sesión con `GlobalRumMonitor.get().stopSession()` o la vista con `GlobalRumMonitor.get().stopView()` antes de borrar.
{% /alert %}
