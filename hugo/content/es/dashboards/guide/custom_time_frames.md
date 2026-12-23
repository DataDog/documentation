---
description: Utilice sintaxis de marcos de tiempo personalizados, incluyendo fechas
  fijas, fechas relativas y períodos alineados con el calendario en los paneles de
  Datadog.
title: Marcos de tiempo personalizados
---
## Descripción general {#overview}

<div class="alert alert-info">Las consultas se ejecutan en hora UTC, pero el marco de tiempo de la consulta se selecciona de acuerdo con la <strong>zona horaria de su navegador</strong>. Alterne entre mostrar la zona horaria predeterminada o UTC desde la acción de configuración del panel. Para obtener más información, consulte la <a href="/dashboards/configure/#configuration-actions">documentación de configuración de Dashboard</a>.</div>

Muchas vistas en Datadog pueden limitarse a un marco de tiempo específico. Los controles de tiempo incluyen una lista de marcos de tiempo comunes y un selector de calendario para una selección rápida.

Los marcos de tiempo pueden ser:

- **Deslizante**: Tanto el inicio como el final se mueven hacia adelante a medida que pasa el tiempo (por ejemplo, `5h` siempre muestra las últimas 5 horas).
- **Creciente**: Un inicio fijo y un final que avanza con el tiempo (por ejemplo, `since Jun 1` muestra todo desde el 1 de junio hasta el momento actual).
- **Fijo**: Tanto el inicio como el final están congelados en puntos específicos en el tiempo (por ejemplo, `Jan 1 - Jan 2`).

Para incrementar por mes, día, año, hora o minuto, resalte una parte del marco de tiempo y utilice las teclas `[↑]` y `[↓]`:

{{< img src="dashboards/guide/custom_time_frames/increment_with_arrow_keys.mp4" alt="Incrementar el tiempo con las teclas de flecha" video="true" width="500" >}}

## Sintaxis admitidas {#supported-syntaxes}

### Fechas fijas {#fixed-dates}

{{< img src="dashboards/guide/custom_time_frames/custom_fixed_time_frame.mp4" alt="Escriba un marco de tiempo fijo personalizado" video="true" width="500" >}}

| Formato                       | Ejemplos                                         |
| ---------------------------- | ------------------------------------------------ |
| `{MMM/MMMM} D`               | Jan 1<br>January 1                               |
| `M/D`                        | 1&#8203;/&#8203;1                                |
| `M-D`                        | 1-1                                              |
| `M/D/{YY/YYYY}`              | 1/1/19<br>1/1/2019                               |
| `M-D-{YY/YYYY}`              | 1-1-19<br>1-1-2019                               |
| `{MMM/MMMM} D, h:mm a`       | Jan 1, 1:00 pm<br>January 1, 1:00 pm             |
| `{MMM/MMMM} D, YYYY, h:mm a` | Jan 1, 2019, 1:00 pm<br>January 1, 2019, 1:00 pm |
| `h:mm a`                     | 1:00 pm                                          |
| Marca de tiempo de segundos Unix       | 1577883600                                       |
| Marca de tiempo de milisegundos Unix  | 1577883600000                                    |

Cualquier fecha fija puede ingresarse como parte de un rango. Por ejemplo:

- `1577883600 - 1578009540`
- `Jan 1 - Jan 2`
- `6:00 am - 1:00 pm`

**Nota**: Un marco de tiempo no puede extenderse hacia el futuro. Si ingresa una fecha sin año, o una hora sin fecha, Datadog completa las partes faltantes usando la fecha actual. Si el marco de tiempo resultante se extiende hacia el futuro, Datadog mueve todo el marco de tiempo hacia atrás:

- Una fecha sin año se mueve al año anterior.
- Una hora sin fecha se mueve al día anterior.

Por ejemplo, el 11 de noviembre de 2026 a las 11:00 a. m.:

- `Dec 1 - Dec 5` corresponde al período del 1 al 5 de diciembre de 2025.
- `9:00 am - 3:00 pm` corresponde al período de las 9:00 a. m. a las 3:00 p. m. del 10 de noviembre. La hora de inicio también retrocede, aunque las 9:00 a. m. del 11 de noviembre ya pasaron.

Si incluye un año y la fecha es futura, como `Dec 1, 2026 - Dec 5, 2026`, el marco de tiempo no se puede aplicar.

### Fechas relativas {#relative-dates}

Las fechas relativas se actualizan con el tiempo; se calculan a partir del momento actual.

{{< img src="dashboards/guide/custom_time_frames/custom_relative_time_frame.mp4" alt="Escriba un marco de tiempo relativo personalizado" video="true" width="500" >}}

| Formato                                             | Descripción                                                                                                                                                                                                                                                                                          |
| -------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `N{unit}` | Muestra una ventana deslizante de las últimas N unidades. Las unidades aceptadas se enumeran a continuación. Tanto el inicio como el final avanzan con el tiempo. Por ejemplo, **3 mo** (los últimos 3 meses). Para crear una ventana creciente cuyo final permanezca en "now", utilice la sintaxis `to now` (por ejemplo, `10am to now`). Para obtener más información, consulte [Marcos de tiempo crecientes](#growing-time-frames). |

Se aceptan las siguientes cadenas para cualquier `{unit}` en una fecha relativa:

- Minutos: `m`, `min`, `mins`, `minute`, `minutes`
- Horas: `h`, `hr`, `hrs`, `hour`, `hours`
- Días: `d`, `day`, `days`
- Semanas: `w`, `week`, `weeks`
- Meses: `mo`, `mos`, `mon`, `mons`, `month`, `months`

### Marcos de tiempo crecientes {#growing-time-frames}

Los marcos de tiempo crecientes tienen un inicio fijo y se extienden automáticamente hasta el momento actual ("now"). Son útiles cuando desea ver toda la actividad desde un punto específico en el tiempo.

{{< img src="dashboards/guide/custom_time_frames/custom_growing_time_frame.mp4" alt="Escriba un marco de tiempo creciente personalizado" video="true" width="500" >}}

| Formato          | Descripción                                                                                                 |
| --------------- | ----------------------------------------------------------------------------------------------------------- |
| `{date} to now` | Una ventana creciente desde `{date}` hasta ahora. Por ejemplo, **Jan 1 to now**.                                    |
| `{date} - now`  | Equivalente a `{date} to now`. Por ejemplo, **Jan 1 - now**.                                                |
| `since {date}`  | Equivalente a `{date} to now`. Por ejemplo, **since Jun 1**, **since 5h**, **since 1549116000**.            |
| `from {date}`   | Equivalente a `{date} to now`. Por ejemplo, **from Jun 1**, **from 5h**.                                    |

El `{date}` en ambos formatos acepta cualquiera de los siguientes:

- Abreviatura relativa (por ejemplo, `5h`, `2d`, `3w`)
- Fechas fijas (por ejemplo, `Jun 1`, `Feb 2 2pm`, `1/15/2024`)
- Marcas de tiempo Unix en segundos o milisegundos (por ejemplo, `1549116000`, `1549116000000`)

### Fechas alineadas con el calendario {#calendar-aligned-dates}

Las fechas alineadas al calendario se ajustan a los límites del calendario (como la medianoche, el inicio de la semana y el inicio del mes) y se actualizan en consecuencia a medida que pasa el tiempo.

| Formato            | Descripción                                                                           |
| ----------------- | ------------------------------------------------------------------------------------- |
| `today`           | El día calendario actual hasta ahora                                                |
| `yesterday`       | El día calendario anterior completo                                                        |
| `week to date`    | La semana actual desde las 12 a. m. del lunes hasta el presente                                       |
| `month to date`   | El mes actual desde el día 1 hasta el presente                                          |
| `year to date`    | El año actual desde el 1 de enero hasta el presente                                         |
| `this {unit}`     | La unidad de calendario actual hasta el presente. Por ejemplo, **this month**, **this year**   |
| `last {unit}`     | La unidad de calendario completa anterior. Por ejemplo, **last month**, **last year**           |
| `previous {unit}` | Equivalente a `last {unit}`. Por ejemplo, **la semana anterior**, **el mes anterior**       |
| `N {units} ago`   | La unidad de calendario completa de hace N períodos. Por ejemplo, **hace 2 semanas**, **hace 3 meses** |

## URLs {#urls}

Puede manipular las consultas de tiempo en la URL de un panel.

Considere la siguiente URL de un panel:

```
https://app.datadoghq.com/dash/host/<DASHBOARD_ID>?from_ts=<QUERY_START>&to_ts=<QUERY_END>&live=true
```

- El parámetro `from_ts` es la marca de tiempo Unix en milisegundos correspondiente al inicio de la consulta. Por ejemplo, `1683518770980`.
- El parámetro `to_ts` es la marca de tiempo Unix en milisegundos correspondiente al final de la consulta. Por ejemplo, `1683605233205`.
- `live=true` indica que las especificaciones de tiempo relativo se conservan cuando se guarda o comparte una consulta. También puede usar `live=false`.