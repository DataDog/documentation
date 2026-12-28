---
description: Utilice marcadores booleanos como interruptores de emergencia para deshabilitar
  funciones al instante sin necesidad de volver a implementar.
further_reading:
- link: /feature_flags/client/
  tag: Documentación
  text: SDK del lado del cliente
- link: /change_tracking/change_types/feature_flags/
  tag: Documentación
  text: Hacer un seguimiento de los cambios en Feature Flag
title: Kill Switches
---
Un **interruptor de emergencia** es un marcador booleano cuyo estado predeterminado es **encendido** (`true`). La función se ejecuta normalmente hasta que usted activa el interruptor de emergencia añadiendo una regla de segmentación que entrega `false`.

Utilice un interruptor de emergencia cuando necesite desactivar una funcionalidad riesgosa o defectuosa mediante Datadog, sin esperar a una implementación. Durante los incidentes, esto brinda a operaciones e ingeniería una vía rápida para detener el impacto en el cliente mientras el resto de la aplicación sigue funcionando.

## Configure un interruptor de emergencia {#set-up-a-kill-switch}

### Paso 1: Cree un marcador booleano {#step-1-create-a-boolean-flag}

1. Vaya a [**Create Feature Flag**][1].
2. Establezca el tipo de variante en **Boolean**.
3. Marque el marcador como **Permanent**.
4. En la sección **Variants**, haga clic en **Make Default** junto a la variante **True**. Esto establece `true` como el valor que se entrega a todos los sujetos de forma predeterminada.

    {{< img src="feature_flags/kill_switch_make_default.png" alt="La sección Variants del formulario de creación de marcadores, que muestra las variantes booleanas con Make Default resaltado junto a la variante True." style="width:90%;" >}}

5. Guarde el marcador.

### Paso 2: Evalúe el marcador en su aplicación {#step-2-evaluate-the-flag-in-your-application}

Rodee el código de la función con una evaluación booleana y un valor de respaldo de `true`. El valor de respaldo mantiene la función habilitada si la configuración del marcador no está disponible:

{{< programming-lang-wrapper langs="javascript,python,go" >}}

{{< programming-lang lang="javascript" >}}

```javascript
import { OpenFeature } from '@openfeature/web-sdk';

const client = OpenFeature.getClient();
const fallback = true;
const showFeature = await client.getBooleanValue('my-kill-switch-flag', fallback);

if (showFeature) {
  // Feature code here
}
```

{{< /programming-lang >}}

{{< programming-lang lang="python" >}}

```python
enabled = client.get_boolean_value("my-kill-switch-flag", True, eval_ctx)
if enabled:
    # Feature code here
    pass
```

{{< /programming-lang >}}

{{< programming-lang lang="go" >}}

```go
enabled, _ := client.BooleanValue(ctx, "my-kill-switch-flag", true, evalCtx)
if enabled {
    // Feature code here
}
```

{{< /programming-lang >}}

{{< /programming-lang-wrapper >}}

Implemente la aplicación con la verificación del marcador antes de habilitarlo en producción.

### Paso 3: Habilite el marcador {#step-3-enable-the-flag}

Habilite el marcador en el entorno de destino. No se necesitan reglas de segmentación en esta etapa; el marcador sirve `true` (función activada) a todos los sujetos de forma predeterminada.

### Paso 4: Active el interruptor de emergencia {#step-4-enact-the-kill-switch}

Cuando necesite deshabilitar la función (por ejemplo, durante una regresión o para evitar que una integración de terceros envíe solicitudes), agregue una regla de segmentación que sirva `false`:

1. Vaya al marcador en Datadog.
2. Agregue una regla de segmentación para entregar `false` a los sujetos afectados.
3. Guarde la regla. El SDK entrega `false` en la siguiente actualización de la configuración, y la ruta de código de la función deja de ejecutarse para los sujetos afectados.

## Mejores prácticas {#best-practices}

- Utilice un valor de respaldo de `true` para que la función permanezca habilitada si el marcador no está disponible; así evitará que se desactive accidentalmente por un problema de conectividad.
- Marque el marcador como **Permanent**. Los interruptores de emergencia están diseñados para durar mucho tiempo, y marcarlos como permanentes evita que se marquen como [obsoletos][2].
- Pruebe el interruptor de emergencia en el entorno de preproducción antes de confiar en él en producción.
- Utilice el seguimiento de las evaluaciones para confirmar el estado del marcador durante un incidente.
- Utilice [Change Tracking][3] para identificar qué cambio en el marcador precedió a una regresión antes de activar un interruptor de emergencia.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/feature-flags/create
[2]: /es/feature_flags/concepts/stale_flags/
[3]: /es/change_tracking/change_types/feature_flags/