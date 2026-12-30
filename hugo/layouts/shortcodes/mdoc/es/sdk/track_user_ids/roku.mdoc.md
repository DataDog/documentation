## Establecer información del usuario {% #set-user-information %}

| Atributo   | Tipo   | Descripción                                                                     |
| ----------- | ------ | ------------------------------------------------------------------------------- |
| `usr.id`    | Cadena | (Obligatorio) Identificador único de usuario.                                              |
| `usr.name`  | Cadena | (Opcional) Nombre descriptivo del usuario, que se muestra de forma predeterminada en la interfaz de usuario de RUM.              |
| `usr.email` | Cadena | (Opcional) Correo electrónico del usuario, que se muestra en la interfaz de usuario de RUM si el nombre de usuario no está presente. |

Para identificar las sesiones de usuario, establezca el campo global `datadogUserInfo` después de inicializar el SDK. Por ejemplo:

```text
    m.global.setField("datadogUserInfo", { id: 42, name: "Abcd Efg", email: "abcd.efg@example.com"})
```

## Agregar propiedades de usuario {% #add-user-properties %}

El SDK de Roku no proporciona una API independiente para agregar propiedades de usuario. Para actualizar la información del usuario, establezca el campo `datadogUserInfo` nuevamente con el conjunto completo de valores.

## Borrar información del usuario {% #clear-user-information %}

El SDK de Roku no proporciona una API para borrar la información del usuario.
