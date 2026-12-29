---
description: Una lista de los países admitidos para notificaciones por SMS y llamadas
  telefónicas en Datadog On-Call, incluidos sus códigos de país.
disable_toc: false
further_reading:
- link: /incident_response/on-call/notification_preferences/
  tag: Documentación
  text: Preferencias de notificación
- link: /incident_response/on-call/
  tag: Documentación
  text: Datadog On-Call
title: Países admitidos
---
Datadog On-Call admite múltiples canales de notificación para sus métodos de contacto: notificaciones push, correo electrónico, SMS y llamadas telefónicas. Consulte [Métodos de contacto admitidos][1] para obtener más información.

La compatibilidad con notificaciones por SMS y llamadas telefónicas varía según el país debido a las regulaciones y restricciones locales. Utilice la siguiente tabla para verificar si su país es compatible antes de agregar un método de contacto telefónico a su perfil de On-Call.

{{< site-region region="us,us3,us5,eu,ap1,ap2,uk1" >}}
<div class="alert alert-info">
Si su país no aparece en la siguiente tabla, comuníquese con <a href="https://docs.datadoghq.com/help/">Datadog Support</a> para solicitar compatibilidad con números de teléfono para ese país.
</div>
{{< /site-region >}}

<div class="alert alert-info">
Para obtener la mejor experiencia, descargue Datadog <a href="https://docs.datadoghq.com/mobile">Mobile App</a> y utilice las notificaciones push como su método principal para recibir avisos. Las notificaciones por SMS y llamadas telefónicas también están disponibles, pero las restricciones de los operadores locales y las regulaciones regionales pueden afectar su confiabilidad.
</div>

{{< site-region region="gov,gov2" >}}
| País | Código de país |
|---|---|
| Estados Unidos | +1 |
{{< /site-region >}}

{{< site-region region="us,us3,us5,eu,ap1,ap2,uk1" >}}
| País | Código de país |
|---|---|
| Islas Åland | +358 |
| Albania | +355 |
| Andorra | +376 |
| Argentina | +54 |
| Armenia | +374 |
| Australia | +61 |
| Austria | +43 |
| Azerbaiyán** | +994 |
| Baréin | +973 |
| Bélgica | +32 |
| Bosnia y Herzegovina | +387 |
| Brasil | +55 |
| Bulgaria | +359 |
| Canadá | +1 |
| Chile* | +56 |
| China* | +86 |
| Isla de Navidad | +61 |
| Islas Cocos (Keeling) | +61 |
| Colombia | +57 |
| Costa Rica | +506 |
| Croacia | +385 |
| Chipre | +357 |
| República Checa | +420 |
| Dinamarca | +45 |
| Egipto** | +20 |
| Estonia | +372 |
| Islas Feroe | +298 |
| Finlandia | +358 |
| Francia | +33 |
| Georgia | +995 |
| Alemania | +49 |
| Gibraltar | +350 |
| Grecia | +30 |
| Guam | +1 |
| Guernsey | +44 |
| Hong Kong | +852 |
| Hungría | +36 |
| Islandia | +354 |
| India | +91 |
| Indonesia | +62 |
| Irlanda | +353 |
| Israel | +972 |
| Italia | +39 |
| Japón | +81 |
| Jersey | +44 |
| Jordania | +962 |
| Kazajistán | +7 |
| Kenia | +254 |
| Kosovo | +383 |
| Letonia | +371 |
| Líbano | +961 |
| Liechtenstein | +423 |
| Lituania | +370 |
| Luxemburgo | +352 |
| Malasia** | +60 |
| Malta | +356 |
| México | +52 |
| Moldova | +373 |
| Mónaco | +377 |
| Montenegro | +382 |
| Marruecos | +212 |
| Nepal | +977 |
| Países Bajos | +31 |
| Nueva Zelanda | +64 |
| Nigeria*, ** | +234 |
| Macedonia del Norte | +389 |
| Noruega | +47 |
| Pakistán** | +92 |
| Palestina | +970 |
| Perú | +51 |
| Filipinas | +63 |
| Polonia | +48 |
| Portugal | +351 |
| Puerto Rico | +1 |
| Catar | +974 |
| Rumania | +40 |
| San Marino | +378 |
| Arabia Saudita | +966 |
| Serbia | +381 |
| Singapur | +65 |
| Eslovaquia** | +421 |
| Eslovenia | +386 |
| Sudáfrica | +27 |
| Corea del Sur | +82 |
| España | +34 |
| Sri Lanka | +94 |
| Svalbard y Jan Mayen | +47 |
| Suecia | +46 |
| Suiza | +41 |
| Taiwán | +886 |
| Tailandia | +66 |
| Túnez** | +216 |
| Turquía | +90 |
| Islas Vírgenes de los Estados Unidos | +1 |
| Ucrania | +380 |
| Emiratos Árabes Unidos | +971 |
| Reino Unido | +44 |
| Estados Unidos | +1 |
| Uruguay* | +598 |
| Vietnam | +84 |

\* Soporte parcial: su capacidad para recibir o responder a notificaciones en estos países podría ser limitada. Datadog envía solicitudes de notificación a sus proveedores asociados en estos países, pero las restricciones de los operadores locales o las regulaciones gubernamentales pueden limitar la entrega.

\*\* Disponible bajo solicitud: las notificaciones por SMS y llamadas telefónicas para estos países son compatibles, pero no están habilitadas de forma predeterminada. Contacte a <a href="https://docs.datadoghq.com/help/">Datadog Support</a> para solicitar acceso.

<div class="alert alert-info">
No todos los países enumerados en la tabla están disponibles durante una prueba. Si necesita probar notificaciones por SMS o llamadas telefónicas para un país que no está disponible durante su prueba, contacte a <a href="https://docs.datadoghq.com/help/">Datadog Support</a>.
</div>
{{< /site-region >}}

[1]: /es/incident_response/on-call/notification_preferences/#supported-contact-methods