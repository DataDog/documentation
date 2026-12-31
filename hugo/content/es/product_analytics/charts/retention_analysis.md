---
aliases:
- /es/product_analytics/user_retention/
- /es/product_analytics/charts/user_retention/
description: Mida la retención de usuarios para comprender la satisfacción general
  de los usuarios con su aplicación.
title: Retención
---
Los gráficos de retención visualizan con qué frecuencia los usuarios regresan a una página o acción, lo que le ayuda a evaluar el valor continuo de sus productos y funciones.

{{< img src="/product_analytics/retention/retention_chart.png" alt="Un ejemplo de gráfico de análisis de retención." style="width:90%;" >}}

La retención de usuarios se mide dentro de una *cohorte*, un grupo de usuarios que realizaron un evento de inicio definido, como hacer clic en un enlace especificado. Un usuario de la cohorte se considera *retenido* si posteriormente completa el evento de retorno especificado, como hacer clic en el mismo enlace nuevamente o proceder al pago.

Solo las vistas y las acciones pueden actuar como eventos.

## Requisitos previos {#prerequisites}

Para completar los datos de retención, configure el atributo `usr.id` en su SDK. Consulte las [instrucciones para enviar atributos de usuario únicos][1].

## Cálculo de eventos de retención {#calculating-retention-events}

Los valores de retención se calculan como un promedio ponderado de las cohortes, que resume el comportamiento general de estas teniendo en cuenta su tamaño. Las cohortes más grandes tienen más influencia en el valor final, lo que hace que el resultado sea más representativo que un promedio. Datadog aplica este cálculo en todos los tipos de visualización. Por ejemplo, en la cuadrícula de retención, el promedio ponderado completa la celda de resumen para cada intervalo de tiempo.

Para calcular el valor de un intervalo específico, como la semana 1 en la cuadrícula de retención, multiplique el valor de cada cohorte por su tamaño. Sume los resultados y luego divida por el tamaño total de las cohortes:

```
Weighted Average = (Σ (cohort_value × cohort_size)) / (Σ cohort_size)
```

Por ejemplo, la retención promedio ponderada del 91 % después de 1 semana se calcula de la siguiente manera:

```
(99 * 1.8k + 92 * 2.35k + 81 * 1.75k) / (1.8k + 2.35k + 1.75k)
```

La tasa de retención de cada cohorte se escala según su número de usuarios antes de que contribuya a la métrica general.

{{< img src="/product_analytics/retention/pana_retention_weighed_avg.png" alt="Gráfico de ejemplo de Retention Analysis que muestra un valor de retención promedio ponderado." style="width:90%;" >}}

<div class="alert alert-info">El gráfico de retención muestra valores deshabilitados cuando los datos son parciales o incompletos. Esto ocurre cuando el período de tiempo está en curso y la retención aún no se puede calcular por completo.</div>

## Crear un gráfico de retención {#create-a-retention-chart}

1. En {{< ui >}}Product Analytics{{< /ui >}}, seleccione {{< ui >}}Create New{{< /ui >}} > {{< ui >}}Retention{{< /ui >}}.

1. Defina los pasos de inicio y retorno para los que desea comprender la retención.

1. (Opcional) Filtre o agrupe los resultados del gráfico según propiedades como el país o el tipo de dispositivo utilizando {{< ui >}}Filter by{{< /ui >}} o {{< ui >}}Compare by{{< /ui >}}.

## Analizar un gráfico de retención {#analyze-a-retention-chart}

Después de crear un gráfico de retención, este muestra la retención como un porcentaje o recuento para cada cohorte, desglosado por los períodos de retorno que definió.

{{< img src="/product_analytics/retention/retention_analysis.png" alt="Un gráfico de Retention con indicadores numerados para la configuración de retorno de Advanced options, los controles de visualización y agrupación, el selector de tipo de gráfico, el selector de rango de tiempo y la información sobre herramientas de una celda de cohorte." style="width:90%;" >}}

1. Utilice {{< ui >}}Advanced options{{< /ui >}} para determinar qué eventos de retorno cuentan para la retención.

   - {{< ui >}}Returned on{{< /ui >}}: Calcula el porcentaje de usuarios que activaron el evento de retorno durante un período de retorno específico. Utilice esto para ver la probabilidad de que los usuarios completen el evento de retorno después de cierto tiempo (por ejemplo, días o semanas) desde el evento de inicio, lo cual es útil para evaluar la retención general en sus funciones y productos.
   - {{< ui >}}Returned on or after{{< /ui >}}: Calcula el porcentaje de usuarios que activaron el evento de retorno durante un período de retorno específico o cualquier período posterior. Utilice esto para ver a los usuarios que abandonan completamente su producto o dejan de usar la funcionalidad clave, lo cual es útil para evaluar la eficacia de las experiencias de incorporación.

2. Utilice la fila {{< ui >}}Viewing{{< /ui >}} para controlar lo que se muestra.

   - {{< ui >}}All Cohorts{{< /ui >}}, {{< ui >}}Weighted Average{{< /ui >}} o una cohorte específica: Selecciona qué cohorte se grafica. Consulte [Cálculo de eventos de retención](#calculating-retention-events) para saber cómo se calcula el promedio ponderado.
   - {{< ui >}}Unique users{{< /ui >}} o {{< ui >}}Unique accounts{{< /ui >}}: Selecciona si la retención se mide por `@usr.id`, que puede restablecerse cuando un usuario borra las cookies o cambia de dispositivo, o por `@account.id`, que permite seguir la misma cuenta con sesión iniciada durante un período más largo.
   - {{< ui >}}Rate{{< /ui >}} o {{< ui >}}Count{{< /ui >}}: Selecciona si desea mostrar la retención como un porcentaje o un número absoluto.
   - {{< ui >}}Each day{{< /ui >}}, {{< ui >}}Each week{{< /ui >}} o {{< ui >}}Each month{{< /ui >}}: Selecciona el marco de tiempo que agrupa los eventos de retorno. La retención diaria se puede aplicar hasta por un mes, la retención semanal hasta por un año y la retención mensual hasta por 16 meses.

3. Utilice el selector de tipo de gráfico para cambiar entre tipos de gráfico.

   - {{< ui >}}Retention{{< /ui >}}: Incluye tanto una curva de retención, que muestra el cambio en la retención para cohortes específicas, como una cuadrícula de retención, que muestra datos detallados sobre las cohortes a lo largo de los períodos de tiempo.
   - {{< ui >}}Timeseries{{< /ui >}}: Muestra la retención a lo largo del tiempo, según el calendario, para un solo período de retorno que usted elija, sin centrarse en una cohorte específica.
   - {{< ui >}}Query value{{< /ui >}}: Muestra un solo número, como una tasa o un conteo, para un solo período de retorno que usted elija, utilizando la cohorte que esté seleccionada: el promedio ponderado entre cohortes o una cohorte específica.
   - {{< ui >}}Top list{{< /ui >}}: Si se especifica una propiedad {{< ui >}}Compare{{< /ui >}}, muestra una clasificación ordenada de resultados agrupados por tasa de retención o conteo para el período especificado.

4. Utilice el selector de rango de tiempo para cambiar el período de datos que analiza el gráfico.

5. Coloque el cursor sobre una celda para ver el número exacto de usuarios que regresaron durante ese período, la tasa de retorno y cómo cambió respecto al período anterior. Haga clic en una celda para ver una lista de usuarios y exportar la lista como un CSV.

### Uso de eventos coincidentes frente a eventos diferentes {#using-matching-vs-differing-events}

Puede configurar los gráficos de retención con eventos de inicio y retorno iguales o diferentes.

Si los eventos coinciden, la semana 0 siempre es el 100 %, ya que representa a todos los que completaron el evento inicial. Cada una de las otras celdas compara a los usuarios de esa semana con la semana 0, mostrando el porcentaje de la cohorte original que completó el evento nuevamente en esa semana.

{{< img src="/product_analytics/retention/retention_matching_events.png" alt="Gráfico de retención para eventos coincidentes." style="width:90%;" >}}

Al leer la fila **Aug 17 2026** del gráfico anterior de izquierda a derecha:
- El 23 % de los 10.43k usuarios que completaron el evento esa semana regresaron para completarlo nuevamente después de 1 semana.
- El 21 % de esos usuarios regresaron para completarlo nuevamente después de 2 semanas.
- El 11 % de esos usuarios regresaron para completarlo nuevamente después de 3 semanas.

Si los eventos son diferentes, la semana 0 representa a los usuarios que completaron tanto el evento inicial como el de retorno. Cada celda posterior muestra el porcentaje de la cohorte original que completó el evento de retorno en esa semana.

{{< img src="/product_analytics/retention/retention_differing_events.png" alt="Gráfico de retención para eventos diferentes." style="width:90%;" >}}

Al leer la fila **Aug 17 2026** del gráfico anterior de izquierda a derecha:
- 10.43k usuarios completaron el evento de inicio esa semana.
- El 41 % de esos usuarios también completaron el evento de retorno dentro de la misma semana.
- El 23 % completó el evento de retorno después de 1 semana, el 20 % después de 2 semanas y el 11 % después de 3 semanas.

[1]: /es/real_user_monitoring/enrich_rum_data/track_user_ids/?platform=browser#set-user-information