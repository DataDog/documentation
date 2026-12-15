---
description: Verifique si los puntos de conexión de API descubiertos son accesibles
  públicamente y requieren autenticación.
title: Escaneo de puntos de conexión
---
Endpoint Scanning sondea sus puntos de conexión de API desde fuera de su entorno y registra sus respuestas HTTP, en lugar de inferir el comportamiento a partir del tráfico observado. Los resultados enriquecen el [API Inventory][2] con datos verificados de autenticación y visibilidad.

Endpoint Scanning envía solo solicitudes `GET`. No llama a los puntos de conexión `POST`, `PUT`, `PATCH` o `DELETE` y nunca modifica los datos en sus puntos de conexión.

<div class="alert alert-info">Endpoint Scanning solo escanea los puntos de conexión que AAP descubre a partir de trazas de APM.</div>

## Qué verifica Endpoint Scanning {#what-endpoint-scanning-verifies}

Para cada punto de conexión escaneado, Datadog registra:

- **Estado de autenticación**: si el punto de conexión requiere autenticación.
- **Visibilidad pública**: si el punto de conexión es accesible sin credenciales.
- **Estado de respuesta HTTP**: el código de estado devuelto por el punto de conexión.
- **Marca de tiempo de la última evaluación**: cuándo se escaneó el punto de conexión por última vez.

Utilice esta información para priorizar los puntos de conexión expuestos, confirmar si las API importantes exigen autenticación e investigar los hallazgos de API con evidencia más sólida sobre cómo se comporta el punto de conexión.

## Habilite Endpoint Scanning {#enable-endpoint-scanning}

Endpoint Scanning está desactivado de forma predeterminada. Para habilitarlo:

1. En la configuración de App and API Protection, vaya a [API Security Testing][3].
2. Active {{< ui >}}Enable Endpoint Scanning{{< /ui >}}.

Después de habilitarlo, Datadog escanea los puntos de conexión elegibles en segundo plano por lotes. Los puntos de conexión se vuelven a probar aproximadamente cada siete días.

[1]: /es/security/application_security/
[2]: /es/security/application_security/api_posture/api_inventory/
[3]: https://app.datadoghq.com/security/configuration/asm/api-security-testing