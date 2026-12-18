---
description: Configure una espera compartida o diferentes duraciones de espera entre
  los pasos de un despliegue progresivo.
further_reading:
- link: /feature_flags/use_cases/progressive_rollouts
  tag: Documentación
  text: Despliegues progresivos y canaries
- link: /feature_flags/concepts/scheduled_rollouts
  tag: Documentación
  text: Lanzamientos programados
- link: /feature_flags/concepts/traffic_splitting
  tag: Documentación
  text: División de tráfico y aleatorización
title: Duraciones de los pasos de despliegue
---
## Descripción general {#overview}

Las duraciones de los pasos de despliegue controlan cuánto tiempo permanece un despliegue progresivo en cada porcentaje de exposición antes de avanzar al siguiente paso.

Puede aplicar la misma duración a cada paso o configurar una duración diferente para cada paso. Por ejemplo, mantenga un despliegue al 5 % de exposición durante 30 minutos, luego al 25 % durante 4 horas, antes de aumentar la exposición al 100 %.

## Configure los pasos de despliegue {#configure-rollout-steps}

1. Abra el marcador y elija el entorno a configurar.
2. Cree una regla de segmentación con **Add Targeting Rule**, o abra una regla existente.
3. Haga clic en **Add Rollout Steps** para elegir una configuración de despliegue. Para un despliegue progresivo existente, haga clic en **Edit rollout steps**.
4. Ajuste los porcentajes de exposición y agregue o elimine pasos según sea necesario.
5. Configure las duraciones de espera usando una de las siguientes opciones.

### Usar la misma duración para todos los pasos {#use-the-same-duration-for-all-steps}

1. Seleccione **Use this duration for all steps** debajo del primer paso.
2. Ingrese una duración de espera positiva y seleccione **minutes**, **hours** o **days**.
3. Haga clic en **Save**.

{{< img src="feature_flags/concepts/rollout-step-durations-uniform.png" alt="Editor de despliegue con la casilla de verificación de duración compartida seleccionada, 1 día entre pasos y una duración total de 2 días." style="width:100%;" >}}

La duración del primer paso se aplica a cada paso que tenga un paso posterior. Cambiar esa duración actualiza todas esas esperas.

Para un nuevo despliegue progresivo, la espera predeterminada es de 1 día.

**Nota**: Seleccionar **Use this duration for all steps** en un despliegue con diferentes esperas reemplaza las otras esperas con la duración del primer paso.

### Establezca duraciones personalizadas entre pasos {#set-custom-durations-between-steps}

1. Desmarque **Use this duration for all steps**.
2. Ingrese una duración de espera positiva y elija una unidad debajo de cada paso, excepto el paso final.
3. Revise **Total duration** y haga clic en **Save**.

{{< img src="feature_flags/concepts/rollout-step-durations-custom.png" alt="Editor de despliegue con esperas separadas de 30 minutos y 4 horas y una duración total de 4 horas y 30 minutos." style="width:100%;" >}}

Cada espera puede usar un valor y una unidad diferentes. Editar una espera no cambia las otras.

## Ejemplo: aumente gradualmente la exposición {#example-gradually-increase-exposure}

Configure un despliegue de tres pasos con estos ajustes:

- **Paso 1: 5 % de exposición**: Espere 30 minutos antes de avanzar.
- **Paso 2: 25 % de exposición**: Espere 4 horas antes de avanzar.
- **Paso 3: 100 % de exposición**: El despliegue alcanza su porcentaje de exposición final.

Después de iniciar, el despliegue permanece al 5 % durante 30 minutos, aumenta al 25 % durante 4 horas y luego alcanza el 100 %. Su duración total configurada es de **4 horas y 30 minutos**.

## Revise el horario del despliegue {#review-the-rollout-schedule}

El gráfico del despliegue muestra la espera configurada entre pasos consecutivos. **Total duration** suma esas esperas para mostrar el tiempo necesario para llegar al paso final.

Si programa un inicio futuro, el tiempo antes de ese inicio es independiente de la duración total del despliegue.

Guardar la configuración no inicia un despliegue iniciado manualmente. Para obtener instrucciones sobre cómo iniciar, pausar y detener un despliegue, consulte [Despliegues progresivos y canarios][1].

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/feature_flags/use_cases/progressive_rollouts/#start-and-control-the-rollout