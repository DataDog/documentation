---
algolia:
  tags:
  - response tampering
  - origin attestation
  - response signing
  - response integrity
  - replay protection
  - signed flag assignments
  - man-in-the-middle
  - feature flags security
  - RFC 9421
  - HTTP message signatures
description: Verifique que las asignaciones de marcadores del navegador provengan
  de Datadog y respondan a la solicitud actual. En el modo requerido, la firma de
  respuestas rechaza las respuestas manipuladas, suplantadas y reproducidas.
further_reading:
- link: /feature_flags/client/javascript/
  tag: Documentación
  text: Feature Flags de JavaScript
- link: /feature_flags/concepts/flag_key_obfuscation/
  tag: Documentación
  text: Ofuscación de clave de flag
title: Verificar las respuestas de los marcadores con la firma de respuestas
---
{{< callout url="https://www.datadoghq.com/support/" btn_hidden="true" header="La firma de respuestas está en vista previa" >}}
La firma de respuestas de Feature Flags está en vista previa. Para solicitar acceso, comuníquese con <a href="https://www.datadoghq.com/support/">el soporte de Datadog</a> o con su equipo de cuenta.<br><br>La opción del SDK para la firma de respuestas es experimental. Su nombre y comportamiento pueden cambiar en una versión menor.
{{< /callout >}}

La firma de respuestas verifica que cada respuesta de asignación de un marcador provenga de Datadog, no haya sido modificada durante el tránsito y responda a la solicitud actual. Sin una verificación desde la infraestructura perimetral de Datadog hasta la aplicación, una aplicación cliente no puede confirmar estos hechos sobre una respuesta de red.

Con la firma de respuestas, Datadog firma cada respuesta con ECDSA P-256. La firma utiliza un perfil de [RFC 9421 HTTP Message Signatures][1]. El SDK verifica la firma con un certificado raíz de Datadog que se incluye dentro del SDK. En el modo `required`, esto protege sus asignaciones de marcadores contra respuestas manipuladas, suplantadas y reproducidas, y contra respuestas trasladadas de una solicitud a otra. El modo `observe` solo informa de los fallos. La firma de respuestas está disponible en el SDK del navegador, `@datadog/openfeature-browser`.

Para [habilitar la firma de respuestas](#enable-response-signing), debe configurar una opción del SDK. Usted no administra claves, certificados ni configuraciones de Datadog. La firma de respuestas no cifra el tráfico, lo cual sigue haciendo TLS. No protege contra el propietario del dispositivo ni contra una parte que pueda cambiar los scripts de su página. Consulte [Límites de la firma de respuestas](#limits-of-response-signing). No se admite un proxy de marcadores.

## Términos clave {#key-terms}

Manipulación de la respuesta
: Un cambio en una respuesta después de que el servidor la envía y antes de que la aplicación la utilice.

Atestación de origen
: Prueba criptográfica de qué parte produjo una respuesta. Con la firma de respuestas, la prueba muestra que Datadog produjo la respuesta.

Reproducción
: La entrega de una respuesta anterior válida en lugar de la respuesta a la solicitud actual.

Raíz anclada
: Un certificado raíz que el SDK contiene y en el que confía.

## Manipulación de la respuesta y atestación de origen {#response-tampering-and-origin-attestation}

Los marcadores del lado del cliente controlan el comportamiento de la aplicación, como qué funciones son visibles, qué rutas de código se ejecutan y qué variante de experimento ve un usuario. El SDK recibe estas asignaciones de marcadores de Datadog en una respuesta HTTPS.

TLS cifra la conexión entre el navegador y el servidor que termina TLS. TLS por sí solo no demuestra a la aplicación que el cuerpo de la respuesta provino de Datadog. Una respuesta puede pasar a través de componentes que terminan o restablecen TLS, por ejemplo:

- Proxies corporativos o de red que inspeccionan el tráfico TLS.
- Capas de entrega y almacenamiento en caché de contenido.
- Proxies de depuración o herramientas de red que un usuario instala y en las que confía en un dispositivo.

Cualquiera de estos componentes puede cambiar una respuesta, devolver una respuesta diferente o devolver una respuesta antigua. La aplicación no puede detectar esto sin una verificación que sea independiente del transporte. Esta verificación es _atestación de origen_: prueba de que Datadog produjo esta respuesta exacta para esta solicitud exacta.

### Amenazas y protecciones {#threats-and-protections}

La siguiente tabla enumera las amenazas a las respuestas de asignación de marcadores y la protección que la firma de respuestas brinda para cada amenaza en el modo `required`. En el modo `observe`, el SDK informa estos fallos pero utiliza la respuesta. Una parte que puede cambiar los scripts de su página, como un proxy de inspección TLS, también puede eliminar la verificación. Consulte [Límites de la firma de respuestas](#limits-of-response-signing).

| Amenaza | Ejemplo | Protegido | Cómo |
| --- | --- | --- | --- |
| Respuesta modificada | Un componente de red cambia un valor de marcador en la respuesta de `false` a `true`. | Sí | La firma cubre el cuerpo exacto de la respuesta, el estado HTTP y cada encabezado de respuesta que afecta los valores de los marcadores. Un cambio de un byte provoca que la verificación falle. |
| Respuesta suplantada | Un servidor que no es Datadog devuelve sus propias asignaciones de marcadores. | Sí | El SDK solo acepta una firma de un certificado de Datadog que conduzca a una raíz integrada en el SDK. |
| Respuesta reproducida | Un atacante almacena una respuesta válida y la devuelve más tarde. | Sí | Cada solicitud lleva un nuevo valor aleatorio que la firma cubre, y cada firma caduca después de un máximo de 5 minutos. |
| Respuesta para una solicitud diferente | Un atacante devuelve una respuesta válida para un usuario, token de cliente o URL diferente. | Sí | La firma cubre la URL de la solicitud, el cuerpo de la solicitud, el token del cliente y los encabezados de la solicitud que seleccionan las asignaciones de marcadores. |
| Firma eliminada | Un atacante elimina la firma para que el SDK acepte una respuesta sin firmar. | Sí | El SDK rechaza una respuesta que no tiene firma. No vuelve a intentar sin firmar. |
| Actualización bloqueada | Un atacante bloquea las nuevas respuestas para que la aplicación mantenga los valores antiguos de los marcadores. | Sí, después de un máximo de 5 minutos | El atacante no puede cambiar los valores. Cuando la firma de la última respuesta verificada expira, las evaluaciones devuelven valores predeterminados. Consulte [Caducidad de la firma](#signature-expiry). |
| Intercepción | Un observador de red lee los valores de los marcadores. | No mediante la firma | TLS cifra el tráfico. La firma no cifra. |
| Inspección por parte del propietario del dispositivo | El usuario lee los valores de los marcadores en las herramientas de desarrollador del navegador. | No | El propietario del dispositivo siempre puede leer los datos que recibe la aplicación. No coloque secretos en los valores de los marcadores del lado del cliente. |
| Código de aplicación modificado | Un usuario cambia el script del SDK o la página, por ejemplo, con las herramientas de desarrollador del navegador o un proxy de depuración. | No | El SDK llega a la página a través de la red. Una parte que puede cambiar los scripts puede eliminar la verificación. |
| Dispositivo o aplicación comprometidos | Un malware o una extensión del navegador cambia los valores después de la verificación. | No | La firma protege los datos en tránsito. No puede proteger una aplicación cuyo código controla un atacante. Aplique las decisiones sensibles en su servidor. |

## Cómo funciona la firma de respuestas {#how-response-signing-works}

Cuando habilita la firma de respuestas, el SDK verifica tres propiedades antes de usar una respuesta:

- **Origen**: Datadog produjo la respuesta.
- **Integridad**: Nadie cambió la respuesta ni las partes de la solicitud que seleccionan las asignaciones de marcadores.
- **Vinculación de solicitud**: La respuesta responde a esta solicitud exacta. No es una copia de una respuesta anterior.

En el modo `required`, el SDK rechaza una respuesta que falle cualquiera de estas comprobaciones, y su aplicación no recibe valores de marcadores no verificados. En el modo `observe`, el SDK informa del error pero acepta la respuesta.

### Modelo de confianza {#trust-model}

Datadog firma cada respuesta con un certificado de corta duración. Cada versión del SDK contiene el certificado raíz de Datadog en el que confía. El SDK solo acepta una firma de un certificado que Datadog emitió para el punto de conexión de flags de su sitio y que conduce a esta raíz. El SDK no confía en el almacén de certificados del navegador y no acepta una raíz de la red.

El SDK verifica la firma con respecto a la solicitud que envió y la respuesta que recibió. En el modo `required`, hace esto antes de analizar las asignaciones de flags, por lo que los datos no verificados nunca llegan a la evaluación de flags.

### Rotación de certificados {#certificate-rotation}

Datadog emite nuevos certificados de firma y los rota automáticamente. Cada certificado de firma es válido por un máximo de 72 horas. Cada respuesta lleva los certificados que el SDK necesita, por lo que la rotación no requiere ninguna actualización del SDK ni cambios en la aplicación.

Datadog genera cada clave de firma en su red perimetral, y la clave de firma no sale del perímetro. Datadog mantiene las claves de los certificados raíz e intermedios separadas del perímetro. Los certificados intermedios son válidos por 1 año.

El certificado raíz integrado es válido por 20 años. Una versión del SDK deja de verificar las respuestas después de que su certificado raíz integrado expira. Después de ese tiempo, los clientes `required` devuelven valores predeterminados. Mantenga actualizado el SDK en su aplicación.

## Habilitar la firma de respuestas {#enable-response-signing}

<!-- TODO: set the first SDK release version that includes response signing. -->
La firma de respuestas requiere `@datadog/openfeature-browser` versión `X.Y.Z` o posterior. Establezca `experimentalResponseSigning` cuando cree el proveedor:

{{< code-block lang="javascript" >}}
const provider = new DatadogProvider({
  clientToken: '<CLIENT_TOKEN>',
  site: '<DATADOG_SITE>',
  env: '<ENV_NAME>',
  experimentalResponseSigning: { mode: 'required' },
})
{{< /code-block >}}

`experimentalResponseSigning` tiene una opción, `mode`: `'off'` (predeterminada), `'observe'` o `'required'`. Consulte [Modos](#modes). El SDK exporta los tipos `ResponseSigningConfiguration`, `ResponseSigningMode` y `ResponseSigningFailureReason`.

Utilice el punto de conexión de flags predeterminado de un [sitio de Datadog compatible](#supported-datadog-sites). Usted no configura claves ni certificados. Datadog habilita la firma para su organización durante Preview.

**Inicialización**: En el modo `'required'`, la inicialización espera una respuesta verificada. El proveedor no tiene un tiempo de espera de inicialización predeterminado, por lo que una respuesta lenta retrasa al proveedor durante todo el tiempo que tarde la solicitud. Para limitar la espera, use `withTimeout` y `withRetry`. Consulte [Establecer un tiempo de espera y reintentos para solicitudes de configuración de flags][2]. Si establece otro `flagConfigurationFetch` personalizado, debe enviar la solicitud sin cambios y devolver los bytes y encabezados de respuesta exactos.

**Archivos del verificador con el bundle de CDN**: En los modos `'observe'` y `'required'`, el SDK carga el código del verificador como un archivo de script separado. Si instala el SDK desde npm, su bundler incluye este archivo. Si usa el bundle de CDN, siga estos pasos:

1. Sirva el directorio `chunks/` en el mismo directorio que `datadog-openfeature-browser.js`.
1. Sirva cada versión del SDK desde su propio directorio versionado. Los nombres de archivo de los fragmentos contienen un hash de contenido, por lo que un archivo principal en caché solo puede solicitar archivos de fragmentos de su propia versión.
1. Si su página tiene una Content Security Policy sin `strict-dynamic`, permita scripts desde la ubicación del fragmento.

El fragmento se carga sin integridad de subrecursos. Un atributo `integrity` en el script principal no cubre el código del verificador.

Si el verificador no se carga en 5 segundos, el modo `'required'` no envía ninguna solicitud de asignación e informa el motivo `verifier-unavailable`. El modo `'observe'` envía la solicitud sin firma. El SDK intenta cargar el verificador nuevamente en la siguiente recuperación.

**Encabezados de origen cruzado**: El punto de conexión de flags de Datadog envía los encabezados CORS que necesita la firma de respuesta. Si un componente en la ruta de red los elimina, el navegador no puede leer la firma y la verificación falla con `missing-proof` o `invalid-proof`.

### Modos {#modes}

El modo predeterminado es `off`.

| Modo | Comportamiento en un punto de conexión de flags de Datadog compatible | Comportamiento en otros puntos de conexión |
| --- | --- | --- |
| `off` | El SDK no solicita ni verifica firmas, y no carga el verificador. Las solicitudes y respuestas son iguales que sin esta opción. | Igual que en un punto de conexión compatible. |
| `observe` | El SDK solicita una firma y la verifica. Si la verificación falla, el SDK registra una advertencia en la consola del navegador y utiliza los flags como flags no verificados. | El SDK registra una advertencia y envía la solicitud ordinaria sin firmar. |
| `required` | El SDK solicita una firma y utiliza solo respuestas verificadas. Si la verificación falla, el SDK rechaza la respuesta. | El SDK no envía ninguna solicitud de asignación. Las evaluaciones devuelven valores predeterminados. |

Use `observe` para probar la firma en su aplicación antes de imponerla con `required`. Los fallos del modo de observación solo aparecen en la consola del navegador de cada usuario. Antes de cambiar a `required`, realice pruebas en sus propios navegadores o reenvíe estas advertencias de la consola a su propio registro en una compilación de prueba. En el modo `required`, el SDK nunca envía una solicitud sin firmar y nunca acepta flags no verificados.

### Sitios de Datadog compatibles {#supported-datadog-sites}

La firma de respuestas funciona en el punto de conexión de flags predeterminado de estos sitios de Datadog: `datadoghq.com`, `us3.datadoghq.com`, `us5.datadoghq.com`, `datadoghq.eu`, `ap1.datadoghq.com`, `ap2.datadoghq.com` y `uk1.datadoghq.com`.

### Proxies y puntos de conexión personalizados {#proxies-and-custom-endpoints}

La firma de respuestas no admite un proxy de flags (`flaggingProxy`) ni un punto de conexión de flags personalizado. El SDK no tiene una raíz de confianza para dicho punto de conexión. En el modo `required`, el SDK no le envía ninguna solicitud de flags y las evaluaciones devuelven valores predeterminados. En el modo `observe`, la firma de respuestas permanece desactivada para él.

Un proxy de red que reenvía solicitudes y respuestas sin cambios no afecta la verificación. Un proxy que cambia el cuerpo de la respuesta o un encabezado firmado provoca que la verificación falle. Una redirección también provoca que la solicitud falle.

Si no habilita la firma de respuestas, nada cambia. El SDK envía las mismas solicitudes y recibe las mismas respuestas que antes.

### Confirme que la firma de respuestas funciona {#confirm-that-response-signing-works}

1. Abra las herramientas de desarrollador del navegador y seleccione la pestaña **Network**.
1. Busque la solicitud de asignación de flags.
1. Confirme que la solicitud incluye el encabezado `Accept-Signature`.
1. Confirme que la respuesta incluye el encabezado `Signature`.
1. Confirme que la consola del navegador no muestra ningún mensaje de `Flag response signing failed`. En el modo `observe`, el proveedor también está listo cuando la verificación falla.
1. Confirme que el estado del proveedor es `READY` y que las evaluaciones de flags devuelven los valores asignados, no el motivo `ERROR`.

## Errores de verificación {#verification-failures}

En el modo `required`, el SDK rechaza una respuesta si alguna comprobación falla. En el modo `observe`, el SDK informa los mismos errores de verificación pero acepta la respuesta. El SDK informa cada error de verificación con un código de motivo. Una redirección es diferente: cuando la firma de respuestas está activada, una solicitud redirigida falla en ambos modos, como un error de solicitud sin un código de motivo.

| Código de motivo | Significado | Qué comprobar |
| --- | --- | --- |
| `missing-proof` | La respuesta no tiene encabezados de firma. | Un proxy o CDN eliminó los encabezados de firma, o Datadog no habilitó la firma de respuestas para su organización. |
| `invalid-proof` | Los encabezados de firma están presentes pero no son válidos. | Un proxy o CDN cambió los encabezados de respuesta. |
| `invalid-certificate` | El certificado de firma no es un certificado de Feature Flags de Datadog válido para este punto de conexión. | La respuesta no provino de Datadog, o la red intercepta TLS. Comuníquese con Datadog Support. |
| `invalid-signature` | La firma no coincide con la solicitud y la respuesta. | La solicitud o la respuesta cambió durante el tránsito. |
| `expired-proof` | La firma o un certificado no son válidos según la hora del dispositivo. Consulte [Reloj del dispositivo](#device-clock). | Compruebe el reloj del dispositivo. Si el reloj es correcto, comuníquese con Datadog Support. |
| `response-too-large` | El cuerpo de la respuesta es mayor que el límite de tamaño para respuestas firmadas. | Comuníquese con Datadog Support. |
| `unsupported-request` | El SDK no puede firmar esta solicitud. | Utilice el punto de conexión predeterminado de flags y las opciones de solicitud. |
| `unavailable-crypto` | La API de criptografía del navegador no está disponible. | Utilice un contexto seguro (HTTPS). |
| `missing-anchor` | El SDK no tiene una raíz de confianza para este punto de conexión. | Utilice el punto de conexión predeterminado de flags de un sitio compatible, sin un proxy de flags ni un punto de conexión de flags personalizado. |
| `unsupported-site` | Esta versión del SDK no admite la firma de respuestas en este sitio de Datadog. | Utilice un [sitio de Datadog compatible](#supported-datadog-sites). Actualice el SDK. |
| `verifier-unavailable` | El SDK no pudo cargar su código de verificación. | Con el paquete CDN, sirva el directorio `chunks/` y permita que la página cargue los scripts desde él. Consulte [Habilitar la firma de respuestas](#enable-response-signing). |

El SDK registra cada fallo una vez por cada código de motivo, en este formato:

```text
Flag response signing failed (<code>): <what failed>. <fix hint>.
```

En el modo `required`, el mensaje es un error. En el modo `observe`, el mensaje es una advertencia y termina con "Flags are not verified." Los mensajes de error no contienen el token del cliente, el contexto de evaluación, la respuesta ni los datos del certificado. El tipo `ResponseSigningFailureReason` enumera los códigos de motivo.

Cuando el SDK rechaza una respuesta, no aplica la respuesta. El SDK no vuelve a intentar la solicitud sin firma. En el modo `required`, un atacante no puede obligar al SDK a utilizar respuestas sin firma. Un atacante aún puede bloquear las respuestas, y las evaluaciones devuelven entonces valores predeterminados.

### Cómo informa el proveedor sobre los fallos {#how-the-provider-reports-failures}

- Cuando un fallo de firma provoca que la inicialización o un cambio de contexto fallen, el SDK de OpenFeature emite un evento `PROVIDER_ERROR`. El mensaje del evento contiene el mensaje de fallo de verificación. OpenFeature puede añadir un prefijo al mensaje. Este evento no tiene código de error, por lo que no filtre los fallos de firma por `errorCode`.
- Si no hay asignaciones verificadas disponibles para el contexto de evaluación, las evaluaciones devuelven el valor predeterminado con el motivo `ERROR`, el código de error `GENERAL` y el mensaje de fallo de verificación.
- En el modo `'observe'`, los fallos de verificación no emiten errores del proveedor ni cambian los motivos de evaluación.

### Flags en modo requerido {#flags-in-required-mode}

En modo `required`, el proveedor mantiene las asignaciones de flags verificadas solo en la memoria. No utiliza la caché persistente ni `initialFlagsConfiguration`.

- Antes de la primera respuesta verificada y después de recargar una página, las evaluaciones de flags devuelven el valor predeterminado que su código proporciona.
- Después de un cambio en el contexto de evaluación, las evaluaciones devuelven valores predeterminados hasta que llega una respuesta verificada para el nuevo contexto.
- Cuando una actualización falla, incluso debido a un fallo de verificación, el proveedor continúa sirviendo flags verificadas para el mismo contexto de evaluación hasta que su firma expira.
- En todos los demás casos, las evaluaciones devuelven sus valores predeterminados. Elija valores predeterminados que sean seguros para su aplicación.

Cuando cambia el modo, el proveedor no reutiliza las flags almacenadas en caché en el modo anterior, por lo que las evaluaciones devuelven valores predeterminados hasta la primera respuesta en el nuevo modo.

En modo `required`, la entrega de flags depende de la firma de la respuesta. Si Datadog no firma una respuesta, el SDK la rechaza y las evaluaciones devuelven valores predeterminados.

### Reloj del dispositivo {#device-clock}

La verificación utiliza el reloj del dispositivo. Un reloj del dispositivo desajustado por más de 30 segundos puede causar fallos de `expired-proof`. Después de que el SDK verifica una firma, ajustar el reloj del dispositivo a una hora anterior no prolonga la validez de la firma.

El SDK almacena un pequeño valor de firma de respuesta en `localStorage`. No contiene datos de flags. Cuando `localStorage` no está disponible, el SDK mantiene el valor en la memoria para la página actual.

## Expiración de la firma {#signature-expiry}

Cada firma expira como máximo 5 minutos después de que Datadog la emite. Puede caducar antes. En el modo `required`, cuando la firma de la última respuesta verificada caduca:

- El estado del proveedor cambia a `ERROR` y emite un evento `PROVIDER_ERROR` con el código de error `GENERAL`.
- Las evaluaciones devuelven valores predeterminados con el motivo `ERROR`, el código de error `GENERAL` y el mensaje `The verified flag configuration proof has expired`.
- Una nueva respuesta verificada cambia el estado a `READY` y emite `PROVIDER_READY`.

El proveedor detecta la caducidad mediante un temporizador en el momento en que ocurre y mediante una verificación en cada evaluación de flags.

### Vuelva a consultar los datos antes de la caducidad {#fetch-again-before-expiry}

El SDK obtiene las asignaciones de flags solo durante la inicialización y cuando cambia el contexto de evaluación. No vuelve a consultar los datos cuando una firma caduca. Para mantener en uso las flags verificadas, vuelva a establecer el contexto de evaluación con el contexto actual antes de que la firma caduque:

{{< code-block lang="javascript" >}}
await OpenFeature.setContext(OpenFeature.getContext());
{{< /code-block >}}

Deje tiempo para la latencia de la red. Por ejemplo, vuelva a consultar los datos cada 2 minutos mientras la aplicación esté en uso.

## Limite la antigüedad de las flags {#limit-the-age-of-flags}

`staleAfter` y `expireAfter` son configuraciones opcionales del proveedor que limitan cuánto tiempo utiliza el proveedor las flags sin una nueva respuesta. No son opciones de firma de respuesta y se aplican en todos los modos de firma de respuesta, incluido `off`. De forma predeterminada, no hay límite. Para obtener más detalles, consulte [Limite la antigüedad de las flags][3] en la configuración del cliente de JavaScript.

## Límites de la firma de respuesta {#limits-of-response-signing}

- **La firma no protege contra el propietario del dispositivo.** Una parte que pueda cambiar los scripts de su página, como un proxy de inspección TLS o un proxy de depuración, también puede eliminar la verificación. La firma protege principalmente contra componentes que cambian las respuestas de la API pero no los scripts de la página, y contra cambios accidentales en las respuestas. No utilice las flags del lado del cliente como único mecanismo de control para los derechos de acceso o los kill switches de seguridad. Aplíquelos en su servidor.
- **La firma no cifra las respuestas.** TLS cifra el tráfico. La firma añade una verificación además de TLS.
- **La firma no oculta los valores de las flags.** El propietario del dispositivo puede leer las asignaciones, los valores de los indicadores y la firma. No coloque secretos en los valores de los indicadores del lado del cliente. Para reducir los nombres de indicadores legibles en las respuestas, consulte [Ofuscación de clave de indicador][4].
- **La firma no protege un dispositivo comprometido.** Si un atacante controla el dispositivo o la página, el atacante puede cambiar el SDK o los valores evaluados después de la verificación. Haga cumplir las decisiones de acceso sensible en su servidor.
- **La firma no cambia la autorización.** Su token de cliente y las reglas de segmentación controlan qué asignaciones recibe un cliente. La firma solo prueba que Datadog produjo la respuesta.
- **Compromiso de clave.** En Preview, Datadog no envía datos de revocación de certificados. Una parte que posee una clave comprometida también debe estar en la ruta de red para usarla. Si una clave de certificado de firma está comprometida, la exposición termina cuando el certificado caduca, en un plazo máximo de 72 horas. Si una clave intermedia o raíz está comprometida, Datadog publica un boletín de seguridad y una actualización del SDK. Las aplicaciones permanecen expuestas hasta que distribuyen esa actualización o hasta que el certificado comprometido caduca.
- **La verificación comienza en la red perimetral de Datadog.** Datadog firma las respuestas en su red perimetral. La verificación cubre la ruta desde la red perimetral de Datadog hasta el SDK.
- **La firma se aplica únicamente a las respuestas de asignación de indicadores.** Los eventos de exposición y la telemetría de evaluación que el SDK envía a Datadog no están firmados por esta función.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://www.rfc-editor.org/rfc/rfc9421
[2]: /es/feature_flags/client/javascript/#set-a-timeout-and-retries-for-flag-configuration-requests
[3]: /es/feature_flags/client/javascript/#limit-the-age-of-flags
[4]: /es/feature_flags/concepts/flag_key_obfuscation/