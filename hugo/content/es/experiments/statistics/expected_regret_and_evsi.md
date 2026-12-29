---
description: Cómo calcula Datadog el arrepentimiento mínimo esperado y el valor esperado
  de la información muestral (EVSI) para los resultados de experimentos bayesianos.
further_reading:
- link: /experiments/statistics/lift_and_interval_calculations
  tag: Documentación
  text: Cálculos de lift e intervalo
- link: /experiments/statistics/analysis_methods
  tag: Documentación
  text: Métodos de análisis
- link: /experiments/reading_results
  tag: Documentación
  text: Lectura de los resultados del experimento
title: Arrepentimiento esperado y EVSI
---
{{< jqmath-vanilla >}}

## Descripción general {#overview}

El análisis bayesiano informa dos estadísticas que le ayudan a decidir si detener un experimento o mantenerlo en ejecución:

- **Arrepentimiento mínimo esperado**: El lift que pierde si la variante que parece mejor resulta ser la elección incorrecta, promediado según la probabilidad de que lo sea.
- **Valor esperado de la información muestral (EVSI)**: Cuánto es probable que disminuya el arrepentimiento mínimo esperado si el experimento continúa ejecutándose con su tráfico reciente. Datadog basa el EVSI en una semana más de datos, como se describe en la sección [Cómo proyecta Datadog los datos adicionales](#how-datadog-projects-the-extra-data).

Ambas estadísticas aparecen en la [Statistical details tab][1] de la página de resultados del experimento. Están disponibles solo para experimentos que utilizan [análisis bayesiano][2].

Esta página es una referencia para los lectores que deseen comprender o reproducir estos cálculos. Utiliza la notación y la posterior bayesiana definidas en [Cálculos de lift e intervalo][3].

## Notación {#notation}

Sea $Θ$ el efecto aleatorio, ya sea el lift absoluto o relativo. La posterior para $Θ$ tiene media $m\_{\text\"post\"}$ y varianza $v\_{\text\"post\"}$, tal como se calcula en [Análisis bayesiano][4]. Sean $Φ$ y $φ$ la función de distribución acumulativa normal estándar y la densidad, respectivamente.

Un $Θ$ positivo significa que el tratamiento aumentó la métrica. Las fórmulas en esta página asumen que un aumento es deseable. Si su métrica debe disminuir, intercambie los roles de implementar el tratamiento y mantener el control. El arrepentimiento mínimo esperado y el EVSI son iguales en ambos casos.

## Arrepentimiento mínimo esperado {#minimum-expected-regret}

Después de un experimento, usted elige entre dos decisiones: implementar el tratamiento o mantener el control. **El arrepentimiento** es el lift al que usted renuncia al tomar una decisión, en comparación con la decisión que tomaría si conociera el efecto real:

| Decisión | El efecto real es positivo ($Θ>0$) | El efecto real es negativo ($Θ<0$) |
|---|---|---|
| **Implementar el tratamiento** | 0 | $-Θ$ |
| **Mantener el control** | $Θ$ | 0 |

Un arrepentimiento de cero significa que usted tomó la mejor decisión. Usted no conoce el efecto real, por lo que Datadog promedia cada fila con respecto a la distribución posterior:

$$R\_T=E[\max(-Θ,0)∣\text\"data\"]$$

$$R\_C=E[\max(Θ,0)∣\text\"data\"]$$

Los dos arrepentimientos esperados difieren por la media posterior, $R\_C-R\_T=m\_{\text\"post\"}$. Cuando la media posterior es positiva, implementar el tratamiento tiene el menor arrepentimiento esperado. Cuando es negativa, mantener el control tiene el menor arrepentimiento esperado. Datadog reporta el **arrepentimiento mínimo esperado**:

$$R=\min(R\_T,R\_C)$$

El arrepentimiento mínimo esperado también equivale al **valor esperado de la información perfecta**: la ganancia esperada de conocer el efecto real antes de decidir. Un valor cercano a cero significa que hay pocas desventajas al decidir con los datos actuales.

### Distribución a priori normal {#normal-prior}

Para una [distribución a priori normal][5], la distribución posterior es normal y el arrepentimiento tiene una forma cerrada. Sea $s\_{\text\"post\"}=√{v\_{\text\"post\"}}$. Entonces:

$$R=s\_{\text\"post\"}φ({|m\_{\text\"post\"}|}/{s\_{\text\"post\"}})-|m\_{\text\"post\"}|Φ(-{|m\_{\text\"post\"}|}/{s\_{\text\"post\"}})$$

El arrepentimiento tiene las mismas unidades que el lift. El arrepentimiento del lift relativo es una proporción de la media del control, por lo que un arrepentimiento de 0.005 significa el 0.5% del valor del control.

### Distribución a priori t de Student {#students-t-prior}

Datadog aproxima la [distribución a priori t de Student][6] con una mezcla de distribuciones normales centradas en cero. La distribución posterior es entonces también una mezcla de distribuciones normales. Cada componente posterior $k$ tiene un peso $w\_k$, una media $m\_k$ y una varianza $v\_k$. Datadog calcula $R\_T$ y $R\_C$ a partir de los valores esperados de las colas de cada componente, calculados mediante fórmulas cerradas y ponderados por $w\_k$, y reporta el valor menor.

## Valor esperado de la información muestral {#expected-value-of-sample-information}

Si mantiene el experimento en ejecución, los datos adicionales actualizan la distribución posterior y podrían cambiar su decisión. El EVSI es la reducción esperada en el arrepentimiento mínimo esperado a partir de esos datos adicionales:

$$\text\"EVSI\"=R-E[R\_{\text\"after\"}]$$

Aquí $R\_{\text\"after\"}$ es el arrepentimiento mínimo esperado calculado después de observar los datos adicionales. La esperanza promedia los datos que usted podría observar, basándose en la distribución posterior actual.

El EVSI nunca es negativo y nunca es mayor que el arrepentimiento mínimo esperado actual. Como máximo, más datos pueden reducir el arrepentimiento mínimo esperado a cero.

### Cómo proyecta Datadog los datos adicionales {#how-datadog-projects-the-extra-data}

Datadog pronostica una semana más de datos a partir del tráfico reciente del experimento:

1. Datadog cuenta las primeras exposiciones, en todas las variantes, en los últimos siete días completos de tráfico. El primer día del experimento y el día más reciente se excluyen porque podrían ser días parciales. Llame a este conteo $M$.
1. Datadog asume que los próximos siete días tienen el mismo número de primeras exposiciones, $M$.

Datadog trata los datos de esos nuevos sujetos como una estimación independiente del mismo lift. El error estándar de esa estimación es el error estándar actual escalado al nuevo tamaño de muestra:

$$s\_f=√{v\_θ}√{N/M}$$

Aquí $√{v\_θ}$ es el error estándar actual de la estimación del lift y $N$ es el número total de sujetos expuestos hasta el momento. El escalado asume que los errores estándar se reducen con la raíz cuadrada del tamaño de la muestra y que la división entre variantes permanece igual.

La información sobre herramientas en la columna {{< ui >}}EVSI{{< /ui >}} muestra las exposiciones asumidas por día y el total para los próximos siete días.

### Distribución a priori normal {#normal-prior-1}

Para una distribución a priori normal, una estimación futura con error estándar $s\_f$ cambia la media posterior en una cantidad que sigue una distribución normal, con una desviación estándar:

$$ω={v\_{\text\"post\"}}/{√{v\_{\text\"post\"}+s\_f^2}}$$

EVSI utiliza la misma forma cerrada que el arrepentimiento mínimo esperado, con $ω$ en lugar de $s\_{\text\"post\"}$:

$$\text\"EVSI\"=ωφ({|m\_{\text\"post\"}|}/{ω})-|m\_{\text\"post\"}|Φ(-{|m\_{\text\"post\"}|}/{ω})$$

Debido a que $ω$ es menor que $s\_{\text\"post\"}$, EVSI es menor que el arrepentimiento mínimo esperado. Con muchos datos adicionales, $s\_f$ se acerca a cero, $ω$ se acerca a $s\_{\text\"post\"}$ y EVSI se acerca al arrepentimiento mínimo esperado. Con pocos datos adicionales, $s\_f$ es grande y EVSI se acerca a cero.

### Distribución a priori t de Student {#students-t-prior-1}

Para la mezcla de distribuciones normales que aproxima una distribución a priori t de Student, la estimación futura $Y$ cambia la decisión en un único umbral $y^{\*}$. La media posterior actualizada es positiva cuando $Y$ está por encima de $y^{\*}$ y negativa cuando está por debajo. Datadog encuentra $y^{\*}$ numéricamente.

El arrepentimiento esperado después de los datos adicionales tiene entonces una forma cerrada. Para cada componente posterior $k$, sea $V\_k=v\_k+s\_f^2$ y $β\_k=(y^{\*}-m\_k)/√{V\_k}$. Entonces:

$$E[R\_{\text\"after\"}]=∑\_k w\_k(m\_kΦ(β\_k)-{v\_k}/{√{V\_k}}φ(β\_k))-E[\min(Θ,0)∣\text\"data\"]$$

El EVSI es el arrepentimiento mínimo esperado actual menos este valor.

### Cuando el EVSI no está disponible {#when-evsi-is-unavailable}

Datadog no calcula el EVSI y la columna {{< ui >}}EVSI{{< /ui >}} muestra un guion cuando:

- El experimento aún no tiene siete días completos de tráfico, sin contar el primer y el último día.
- No se registraron primeras exposiciones en los últimos siete días completos.
- No se han registrado exposiciones para el experimento.
- Los datos de tráfico no están disponibles para el experimento.
- Los conteos de tráfico registrados son negativos, o los últimos siete días tienen más primeras exposiciones que todo el experimento.
- El error estándar de la estimación del incremento es cero o no es un número válido.

Pase el cursor sobre el guion para ver la razón de un resultado específico.

## Interprete el arrepentimiento mínimo esperado y el EVSI {#interpret-minimum-expected-regret-and-evsi}

El arrepentimiento mínimo esperado y el EVSI están en la misma escala, por lo que puede compararlos directamente:

- **El arrepentimiento mínimo esperado está cerca de cero**: decidir con los datos actuales tiene pocas desventajas. Elija la variante que se vea mejor.
- **El EVSI está cerca del arrepentimiento mínimo esperado**: es probable que los datos adicionales que asume el EVSI resuelvan la mayor parte de la incertidumbre restante. Considere ejecutar el experimento por más tiempo.
- **El EVSI es mucho menor que el arrepentimiento mínimo esperado**: la incertidumbre persiste, pero es poco probable que los datos adicionales que supone el EVSI resuelvan gran parte de ella. Considere tomar una decisión con los datos actuales o planifique un experimento más largo o con más tráfico.

Ejecutar un experimento por más tiempo también tiene costos, como retrasar el lanzamiento de una variante mejor o mantener a los usuarios en una peor. Para comparar el EVSI con estos costos, convierta ambos a las mismas unidades, como ingresos.

Ambas estadísticas dependen de la distribución a priori. Una distribución a priori más ajustada acerca la distribución a posteriori a la media a priori (cero por defecto) y puede reducir cuánto cambian los datos adicionales la distribución a posteriori.

## Ejemplo {#example}

Este ejemplo difiere del que aparece en [Cálculos de incremento e intervalo][3]. Utiliza una métrica de conversión con 10 000 sujetos en cada grupo. La tasa de conversión del control es del 10 % y la tasa de conversión del tratamiento es del 10.3 %. El análisis utiliza la distribución a priori normal predeterminada para el incremento relativo, con $τ=0.05$.

El incremento relativo observado es del 3 %, con un error estándar de aproximadamente 0.0433, o 4.33 puntos porcentuales. La media a posteriori es de aproximadamente **1.71 %**, con una desviación estándar a posteriori de aproximadamente 0.0328, o 3.28 puntos porcentuales. La probabilidad de que el tratamiento supere al control es de aproximadamente **70.0 %**.

Los arrepentimientos esperados son:

- Lanzar el tratamiento: $R\_T≈0.00625$, o 0.625 % del valor de control.
- Mantener el control: $R\_C=R\_T+m\_{\text\"post\"}≈0.0234$, o 2.34 %.

Lanzar el tratamiento tiene el menor arrepentimiento esperado, por lo que el arrepentimiento mínimo esperado es de aproximadamente **0.625 %**.

Suponga que el experimento ha expuesto a 20 000 sujetos hasta ahora, y 10 000 de ellos fueron expuestos por primera vez en los últimos siete días completos. El error estándar futuro es $s\_f≈0.0433×√{20000/10000}≈0.0613$, lo que da $ω≈0.0154$ y un EVSI de aproximadamente **0.104 %**.

Se espera que otra semana de datos reduzca el arrepentimiento mínimo esperado de aproximadamente 0.625 % a aproximadamente 0.521 %. La semana adicional recupera aproximadamente una sexta parte del arrepentimiento actual. Es poco probable que la mayor parte de la incertidumbre restante se resuelva en una semana con el tráfico actual.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/experiments/reading_results/#statistical-details
[2]: /es/experiments/statistics/analysis_methods/#bayesian-analysis
[3]: /es/experiments/statistics/lift_and_interval_calculations/
[4]: /es/experiments/statistics/lift_and_interval_calculations/#bayesian-analysis
[5]: /es/experiments/statistics/lift_and_interval_calculations/#normal-prior
[6]: /es/experiments/statistics/lift_and_interval_calculations/#students-t-prior