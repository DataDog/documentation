---
description: Cómo Datadog estima el lift absoluto y relativo y calcula los intervalos
  de muestra fija, secuenciales y bayesianos.
further_reading:
- link: /experiments/statistics/analysis_methods
  tag: Documentación
  text: Métodos de análisis
- link: /experiments/statistics/cuped
  tag: Documentación
  text: 'CUPED: Técnica de reducción de varianza'
- link: /experiments/statistics/multiple_testing_correction
  tag: Documentación
  text: Corrección de pruebas múltiples
- link: /experiments/reading_results
  tag: Documentación
  text: Lectura de los resultados del experimento
title: Cálculos de lift e intervalos
---
{{< jqmath-vanilla >}}

## Descripción general {#overview}

Esta página es una referencia para los lectores que desean reproducir o validar los cálculos de Datadog. Para obtener una descripción general conceptual de cada método, consulte [Métodos de análisis][8].

Datadog Experiments estima cómo un tratamiento cambia una métrica en comparación con un control. El resultado incluye una estimación puntual del efecto y un intervalo que describe su incertidumbre.

Los análisis de muestra fija, secuencial y bayesiano parten del mismo efecto observado y de la misma varianza de muestreo estimada. El análisis híbrido secuencial combina los métodos secuenciales y de muestra fija. Los métodos frecuentistas informan el efecto observado como la estimación puntual. El análisis bayesiano combina esta evidencia con una distribución a priori e informa la media posterior.

Esta página describe los cálculos tanto para el **lift absoluto**, también conocido como la **diferencia de medias**, como para el **lift relativo**.

Los ejemplos en esta página utilizan una métrica de conversión. Cada grupo tiene 10 000 sujetos. La tasa de conversión de control es del 10 % y la tasa de conversión de tratamiento es del 12 %. Cada sección aplica su método a estos números para que pueda comparar los resultados.

## Estime la métrica en cada grupo {#estimate-the-metric-in-each-group}

Antes de comparar los grupos, Datadog calcula el valor de la métrica de cada grupo y qué tan precisamente se mide ese valor. Esta sección también define la notación utilizada en toda la página.

- $C$ es control y $T$ es tratamiento.
- Las letras griegas son cantidades poblacionales (estimandos).
- Un acento circunflejo marca una estimación por sustitución calculada a partir de los datos observados.
- Las letras mayúsculas son variables aleatorias y las letras minúsculas son valores observados. En las secciones bayesianas, $Θ$ es el efecto aleatorio.
- La $m$ minúscula es una media, $s$ es una desviación estándar a nivel de sujeto, $v$ es una varianza de muestreo y $q$ es una covarianza de muestreo. Los subíndices identifican la cantidad.

Sean $n\_C$ y $n\_T$ los números de sujetos en control y tratamiento. Para el sujeto $i$ en control, $Y\_{Ci}$ es el valor aleatorio de la métrica y $y\_{Ci}$ es su valor observado. Defina $Y\_{Tj}$ y $y\_{Tj}$ de manera similar para el sujeto $j$ en tratamiento. Las medias poblacionales son $μ\_C=E[Y\_{Ci}]$ y $μ\_T=E[Y\_{Tj}]$.

Las medias muestrales observadas para el control y el tratamiento son:

$$m\_C = {∑\_{i=1}^{n\_C} y\_{Ci}}/{n\_C}$$

$$m\_T = {∑\_{j=1}^{n\_T} y\_{Tj}}/{n\_T}$$

Para una métrica de media que no es de razón, Datadog estima la varianza a nivel de sujeto en cada grupo a partir de las desviaciones al cuadrado alrededor de su media:

$$s\_C^2 = {∑\_{i=1}^{n\_C} (y\_{Ci}-m\_C)^2}/{n\_C}$$

$$s\_T^2 = {∑\_{j=1}^{n\_T} (y\_{Tj}-m\_T)^2}/{n\_T}$$

Estas varianzas describen la variación entre sujetos dentro de cada grupo.

Dividir cada varianza a nivel de sujeto por el tamaño de muestra de su grupo da la varianza de muestreo estimada de la media:

$$v\_C = s\_C^2/n\_C$$

$$v\_T = s\_T^2/n\_T$$

Estas varianzas de muestreo describen la incertidumbre en las medias estimadas de control y tratamiento. Sus raíces cuadradas dan los errores estándar:

$$\text\"SE\"(m\_C) = √{v\_C} = s\_C/√{n\_C}$$

$$\text\"SE\"(m\_T) = √{v\_T} = s\_T/√{n\_T}$$

En el ejemplo, $m\_C=0.10$ y $m\_T=0.12$. Para una métrica de conversión, la varianza a nivel de sujeto es $m(1-m)$, por lo que $v\_C=0.10×0.90/10000=0.0000090$ y $v\_T=0.12×0.88/10000=0.00001056$. Los errores estándar son $\text\"SE\"(m\_C)=0.0030$ y $\text\"SE\"(m\_T)≈0.0032$.

En las siguientes secciones, el subíndice $g$ se refiere a cualquiera de los grupos, $C$ o $T$.

Con muestras suficientemente grandes y supuestos adecuados sobre los momentos y la independencia, el teorema del límite central justifica una aproximación normal para la distribución muestral de la media de cada grupo. Los valores individuales de la métrica no necesitan tener una distribución normal.

### Métricas de razón {#ratio-metrics}

Si su métrica no es una métrica de razón, puede omitir esta sección.

Una métrica de razón compara dos cantidades agregadas dentro de un grupo. Por ejemplo, el valor promedio por pedido es el ingreso total dividido entre el total de pedidos. Es una razón de sumas, en lugar de un promedio de la razón entre ingresos y pedidos de cada sujeto.

Dentro de un grupo, sean $Y\_i$ y $Z\_i$ las variables aleatorias del numerador y denominador, con medias poblacionales $μ\_Y$ y $μ\_Z$. Sus medias muestrales observadas son $m\_Y$ y $m\_Z$. El estimando de la razón es $μ\_Y/μ\_Z$, y su estimación es:

$$r = {m\_Y}/{m\_Z}$$

Sean $v\_Y$ y $v\_Z$ las varianzas de muestreo estimadas de esas medias, y sea $q\_{YZ}$ su covarianza estimada. El [método delta][1] da la varianza de muestreo de la razón:

$$v\_r ≈ v\_Y/{m\_Z^2} + {m\_Y^2 v\_Z}/{m\_Z^4} - {2m\_Y q\_{YZ}}/{m\_Z^3}$$

La covarianza es importante porque un sujeto puede contribuir a ambas cantidades. Se calcula a nivel de media: la covarianza a nivel de sujeto dividida por el número de sujetos.

La estimación resultante de la métrica $r$ y la varianza de muestreo $v\_r$ reemplazan la media de una métrica que no es de razón y su varianza de muestreo en los cálculos de lift de la siguiente sección. No divida esta varianza por el tamaño de la muestra nuevamente.

### Métricas de percentil {#percentile-metrics}

Si su métrica no es una métrica de percentil, puede omitir esta sección.

Una métrica de percentil describe un punto en la distribución de la métrica, como la latencia p95, en lugar de su media. Sea $ξ\_{g,p}$ el percentil poblacional correspondiente a la probabilidad $p$ en el grupo $g$, y $ξ↖{\\^}\_{g,p}$ su estimación. Para p95, $p=0.95$.

Datadog estima la incertidumbre de un percentil mediante la fracción de observaciones cuyos valores son menores o iguales que el percentil estimado y la densidad estimada en ese punto. Sea $v\_{g,\text\"fraction\"}$ la varianza de muestreo de esa fracción y $f↖{\\^}\_g$ la densidad estimada. El [método delta][1] da:

$$v\_{g,\text\"percentile\"} ≈ v\_{g,\text\"fraction\"}/{f↖{\\^}\_g(ξ↖{\\^}\_{g,p})^2}$$

Para un percentil por sujeto, la fracción es el promedio de los indicadores que señalan si el valor de cada sujeto es menor o igual que el umbral. Para un percentil por evento, es una razón entre conteos de eventos, con contribuciones agregadas por sujeto para tener en cuenta la dependencia entre los eventos de un sujeto.

Una menor densidad en el percentil significa una mayor incertidumbre en su valor estimado para la misma varianza de fracción. La estimación de densidad debe ser positiva. La estimación de percentil resultante y la varianza de muestreo se incluyen en los cálculos del incremento y del intervalo en las siguientes secciones en lugar de la media del grupo y su varianza de muestreo.

## Estime el incremento {#estimate-the-lift}

Datadog calcula ambas formas de incremento a partir de las estimaciones de grupo y sus varianzas de muestreo.

Sea $q$ la covarianza estimada entre las estimaciones de grupo. Para grupos independientes sin reducción de varianza, $q=0$. Para métricas de razón, sustituya las estimaciones de razón de grupo $r\_C$ y $r\_T$ por $m\_C$ y $m\_T$ en las siguientes fórmulas, junto con las correspondientes varianzas de muestreo de las razones y su covarianza. Las cantidades poblacionales $μ\_C$ y $μ\_T$ representan entonces las razones poblacionales. Para métricas de percentiles, realice la sustitución correspondiente con las estimaciones y varianzas de percentiles de grupo. El incremento absoluto es entonces una diferencia en percentiles.

### Incremento absoluto: diferencia de medias {#absolute-lift-difference-in-means}

El incremento absoluto es el valor de tratamiento menos el valor de control, expresado en las unidades de la métrica.

El estimando del incremento absoluto es $δ=μ\_T-μ\_C$. Su estimación, denotada como $δ↖{\\^}$, es:

$$δ↖{\\^} = m\_T-m\_C$$

$$v\_δ = v\_T+v\_C-2q$$

$$\text\"SE\"(δ↖{\\^}) = √{v\_δ}$$

Si la tasa de conversión de control es del 10 % y la tasa de tratamiento es del 12 %, el incremento absoluto es 0.02, o **2 puntos porcentuales**. En el ejemplo, $v\_δ=0.00001956$ y $\text\"SE\"(δ↖{\\^})≈0.0044$.

### Incremento relativo {#relative-lift}

El incremento relativo expresa el efecto como una fracción del valor de control. Para una media de control distinta de cero, el estimando del incremento relativo es $λ=(μ\_T-μ\_C)/μ\_C$. Su estimación por sustitución es:

$$λ↖{\\^} = {m\_T-m\_C}/{m\_C}$$

De manera equivalente, $λ↖{\\^}=m\_T/m\_C-1$.

La aplicación del [método delta][1] al incremento relativo da la varianza de muestreo:

$$v\_λ ≈ v\_T/m\_C^2 + {m\_T^2 v\_C}/m\_C^4 - {2m\_T q}/m\_C^3$$

$$\text\"SE\"(λ↖{\\^}) = √{v\_λ}$$

Para una tasa de conversión de control del 10 % y una tasa de conversión de tratamiento del 12 %, el incremento relativo es $(0.12-0.10)/0.10=0.20$, o **20 %**. Multiplique una estimación relativa y ambos puntos finales del intervalo por 100 para expresarlos como porcentajes. En el ejemplo, $v\_λ≈0.00235$ y $\text\"SE\"(λ↖{\\^})≈0.0485$.

<div class="alert alert-warning">El error estándar del incremento relativo no es generalmente el error estándar del incremento absoluto dividido por la media de control observada. Asimismo, un intervalo de incremento relativo no se obtiene generalmente dividiendo un intervalo de incremento absoluto por la media de control.</div>

En el ejemplo, dividir el error estándar del incremento absoluto por la media de control da $0.0044/0.10=0.044$. Esto es menor que el error estándar del incremento relativo de $0.0485$ porque ignora la incertidumbre en la media de control.

### Reducción de la varianza con CUPED {#variance-reduction-with-cuped}

[CUPED][9] reduce el ruido en los resultados de los experimentos al ajustarlos según el comportamiento de cada sujeto antes del experimento, lo que produce intervalos más estrechos.

Cuando CUPED está habilitado, Datadog utiliza estimaciones de grupo ajustadas y sus varianzas de muestreo. Para un grupo con ajuste promedio $m\_{a,g}$ y ajuste promedio de todo el experimento $m\_{a,\text\"pool\"}$, la estimación de la métrica ajustada es:

$$m\_g^{\text\"adj\"} = m\_g-(m\_{a,g}-m\_{a,\text\"pool\"})$$

El ajuste agrupado compartido puede introducir covarianza entre las estimaciones de control y tratamiento ajustadas. Las fórmulas de incremento conservan el término de covarianza $q$ para dar cuenta de esta dependencia. Cada método de intervalo utiliza entonces la estimación del efecto ajustada y el error estándar.

## Calcule el intervalo {#calculate-the-interval}

Un intervalo describe el rango de efectos que son consistentes con los datos. Cada método de análisis construye este intervalo de manera diferente, como se resume en la siguiente tabla. Las secciones después de la tabla proporcionan las fórmulas.

| Método | Estimación puntual | Intervalo | ¿Es válido verificar los resultados antes del final planificado? |
|---|---|---|---|
| Muestra fija | Efecto observado | Intervalo de confianza: efecto observado ± 1.96 errores estándar al 95 % | No |
| Secuencial | Efecto observado | Secuencia de confianza, más amplia que la de muestra fija, con un ancho que depende del tamaño de la muestra | Sí |
| Híbrido secuencial | Efecto observado | Intervalo secuencial durante el experimento e intervalo de muestra fija al final planificado, cada uno con la mitad del nivel de significancia | Sí |
| Bayesiano | Media posterior, desplazada hacia cero por la distribución previa | Intervalo de credibilidad | No aplica |

Sea $θ↖{\\^}$ la estimación observada del efecto por sustitución: $δ↖{\\^}$ para el incremento absoluto o $λ↖{\\^}$ para el incremento relativo. Sea $v\_θ$ su varianza de muestreo estimada y $√{v\_θ}$ su error estándar. Representemos el efecto poblacional desconocido como $θ$: ya sea $δ$ o $λ$. Sea $X$ el estimador aleatorio cuyo valor observado es $θ↖{\\^}$.

La aproximación normal habitual para la distribución de muestreo es:

$$X ∼ N(θ,σ^2)$$

Aquí $σ^2$ es la varianza de muestreo de $X$, estimada mediante $v\_θ$. Los cálculos del intervalo sustituyen $v\_θ$ por $σ^2$.

Sea $c$ el nivel del intervalo y $α=1-c$. Para un intervalo del 95 %, $α=0.05$.

### Análisis frecuentista de muestra fija {#fixed-sample-frequentist-analysis}

El análisis de muestra fija es válido cuando usted evalúa los resultados una vez, al final planificado del experimento. Utiliza un intervalo normal alrededor del efecto observado:

$$z\_{1-α/2} = Φ^{-1}(1-α/2)$$

$$l=θ↖{\\^}-z\_{1-α/2}√{v\_θ}$$

$$u=θ↖{\\^}+z\_{1-α/2}√{v\_θ}$$

Aquí $Φ$ es la función de distribución acumulativa normal estándar. Con un 95 % de confianza, $z\_{1-α/2}$ es aproximadamente 1.96.

Bajo los supuestos de la aproximación, un procedimiento de confianza del 95 % cubre el efecto poblacional fijo en aproximadamente el 95 % de los experimentos repetidos. Esta es una propiedad del procedimiento, en lugar de una probabilidad posterior asignada al intervalo particular después de observar los datos.

La prueba bilateral de efecto cero utiliza:

$$z\_{\text\"obs\"}=θ↖{\\^}/√{v\_θ}$$

$$\text\"p-value\"=2(1-Φ(|z\_{\text\"obs\"}|))$$

Datadog reporta $z\_{\text\"obs\"}$ como el puntaje z para todos los métodos frecuentistas. El análisis secuencial y el análisis híbrido secuencial calculan sus valores p de manera diferente, como se describe en las siguientes secciones.

En el ejemplo, el intervalo del 95% para el incremento absoluto es $0.02±1.96×0.0044$, o **[0.011, 0.029]**. Para el incremento relativo, es $0.20±1.96×0.0485$, o **[10.5%, 29.5%]**.

<div class="alert alert-warning">Revisar repetidamente un resultado de muestra fija y detenerse cuando el intervalo excluye el cero aumenta la tasa de falsos positivos. Para revisar los resultados mientras el experimento está en ejecución, utilice el análisis secuencial o el análisis híbrido secuencial.</div>

### Análisis frecuentista secuencial {#sequential-frequentist-analysis}

El análisis secuencial le permite verificar los resultados en cualquier momento sin aumentar la tasa de falsos positivos. Datadog informa el efecto observado como la estimación puntual. En lugar del valor crítico normal fijo, utiliza un límite que depende del tamaño de la muestra, lo que produce intervalos más amplios.

El límite sigue la construcción de mezcla normal de [Howard et al. (2021)][2]. Para la comparación de control-tratamiento, sea $t=n\_C+n\_T$. Datadog calcula:

$$a=-2\ln(α)$$

$$ρ={10000}/{a+\ln(1+a)}-1$$

$$b(t,α)=√{{t+ρ}/t (\ln({t+ρ}/ρ)+a)}$$

El intervalo es:

$$l\_t=θ↖{\\^}\_t-√{v\_{θ,t}} b(t,α)$$

$$u\_t=θ↖{\\^}\_t+√{v\_{θ,t}} b(t,α)$$

Aquí $θ↖{\\^}\_t$ y $v\_{θ,t}$ son la estimación del efecto y su varianza de muestreo después de $t$ sujetos.

El valor 10.000 en la fórmula de $ρ$ es un parámetro de ajuste para el límite. No está relacionado con el tamaño de grupo del ejemplo y no es un tamaño de muestra mínimo requerido.

En el ejemplo, $t=20000$ y $b(t,0.05)≈3.06$, en comparación con 1.96 para el análisis de muestra fija. El intervalo del 95% para el incremento absoluto es **[0.006, 0.034]**, y para el incremento relativo es **[5.2%, 34.8%]**.

Sean $L\_t$ y $U\_t$ los puntos finales del intervalo aleatorio, con valores observados $l\_t$ y $u\_t$. El objetivo de la secuencia de confianza es cubrir el mismo efecto poblacional a través de los tiempos de análisis, en lugar de solo en un momento predeterminado:

$$P(L\_t≤θ≤U\_t \text\" for all analysis times \")≥1-α$$

Datadog utiliza el límite de mezcla normal con varianzas de muestreo estimadas y, para el incremento relativo, una aproximación del método delta. Consulte [Waudby-Smith et al. (2024)][3] para la teoría de las secuencias de confianza asintóticas. La validez del límite depende de estas aproximaciones. No garantiza una cobertura exacta de muestra finita para cada distribución de métricas.

El valor p secuencial se obtiene invirtiendo el límite secuencial: encontrando el nivel de significancia en el que el intervalo llega a cero. No es el valor p de cola normal de muestra fija calculado a partir de $z\_{\text\"obs\"}$.

El valor p secuencial sigue siendo válido cuando revisa los resultados repetidamente. Bajo las mismas aproximaciones, si el tratamiento no tiene efecto, la probabilidad de que el valor p caiga alguna vez a $α$ o menos es como máximo $α$. Al principio de un experimento, el límite es amplio y el valor p suele ser 1. Un valor p de 1 significa que aún no hay suficiente evidencia, no que haya evidencia de que no hay efecto.

### Análisis híbrido secuencial {#sequential-hybrid-analysis}

El método híbrido utiliza inferencia secuencial mientras el experimento está en curso o ha terminado antes de tiempo, e inferencia de muestra fija cuando llega a su fin planificado. Divide el presupuesto de significancia entre estas dos ramas.

Para un nivel de significancia general $α$, cada rama utiliza $α/2$. Por ejemplo, un nivel general del 95% utiliza un intervalo del 97.5% dentro de la rama seleccionada. El valor p reportado de la rama se multiplica por dos y se limita a uno. Este ajuste le da al valor p híbrido la misma garantía que el valor p secuencial. Si el tratamiento no tiene efecto, la probabilidad de que caiga alguna vez a $α$ o menos es como máximo $α$.

En el ejemplo, la rama secuencial utiliza $b(t,0.025)≈3.30$ antes del final planificado. Proporciona **[0.005, 0.035]** para el incremento absoluto y **[4.0%, 36.0%]** para el incremento relativo. Al final planificado, la rama de muestra fija utiliza $z\_{0.9875}≈2.24$. Proporciona **[0.010, 0.030]** para el incremento absoluto y **[9.1%, 30.9%]** para el incremento relativo.

### Análisis bayesiano {#bayesian-analysis}

El análisis bayesiano combina los datos del experimento con una suposición a priori de que la mayoría de los efectos son pequeños, por lo que los efectos pequeños o ruidosos se acercan a cero. Datadog informa la media a posteriori como la estimación puntual y un **intervalo de credibilidad** de colas iguales para la incertidumbre.

#### Distribución a priori normal {#normal-prior}

Una distribución a priori normal da una distribución a posteriori de forma cerrada. En el análisis bayesiano, el efecto incierto se representa mediante la variable aleatoria $Θ$. Para una distribución a priori normal con media $m\_{\text\"prior\"}$ y varianza $τ^2$:

$$Θ∼N(m\_{\text\"prior\"},τ^2)$$

La [actualización conjugada normal][4] da una distribución a posteriori normal, con media $m\_{\text\"post\"}$ y varianza $v\_{\text\"post\"}$:

$$v\_{\text\"post\"}={1}/{1/τ^2+1/v\_θ}$$

$$m\_{\text\"post\"}=v\_{\text\"post\"}(m\_{\text\"prior\"}/τ^2+θ↖{\\^}/v\_θ)$$

La distribución a priori normal utilizada por Datadog está centrada en cero. En ese caso:

$$m\_{\text\"post\"}={τ^2}/{τ^2+v\_θ}θ↖{\\^}$$

Este factor de contracción mueve el efecto observado hacia cero. El ajuste es más fuerte cuando la estimación observada es incierta en relación con la distribución a priori. A medida que la varianza de muestreo disminuye, la media a posteriori se acerca al efecto observado.

#### Escala a priori para el incremento relativo y absoluto {#prior-scale-for-relative-and-absolute-lift}

La distribución a priori bayesiana predeterminada es normal, centrada en cero, con una desviación estándar configurada de 0.05. Para el incremento relativo, esta desviación estándar está en la escala de incremento relativo, lo que corresponde a un incremento relativo del 5%. La configuración de la organización o del experimento puede anular el valor predeterminado.

Para el incremento absoluto, Datadog multiplica la desviación estándar a priori configurada $k$ por una escala combinada:

$$s\_{\text\"pool\"}^2={n\_C^2 v\_C+n\_T^2 v\_T}/{n\_C+n\_T}$$

$$τ=k s\_{\text\"pool\"}$$

Para métricas de media ordinarias y sin ajustar, esto equivale a la varianza a nivel de sujeto combinada y ponderada por el tamaño de la muestra. Con otros estimadores de métricas o CUPED, se calcula a partir de sus varianzas de muestreo de grupo utilizando la misma expresión.

Este escalamiento expresa la distribución a priori en unidades de efecto estandarizado y la convierte a las unidades de la métrica. Su interpretación como inferencia sobre una diferencia de medias estandarizada utiliza una aproximación de efecto pequeño y varianzas iguales.

El incremento relativo y el absoluto tienen varianzas de verosimilitud y escalas a priori separadas, por lo que Datadog calcula sus estimaciones e intervalos bayesianos por separado. No convierta uno en el otro multiplicando o dividiendo por la media de control observada.

En el ejemplo, la distribución a priori del incremento relativo tiene $τ=0.05$. El incremento relativo observado del 20% es grande en comparación con esta distribución a priori, por lo que la media posterior se desplaza a cerca del **10.3%**. El intervalo de credibilidad del 95% es **[3.5%, 17.1%]**. Para el incremento absoluto, $s\_{\text\"pool\"}≈0.313$ y $τ≈0.0156$. La media posterior es de aproximadamente **0.0185**, con un intervalo de credibilidad del 95% de **[0.010, 0.027]**.

#### Interpretación de la distribución a priori del incremento absoluto como un tamaño de muestra {#interpreting-the-absolute-lift-prior-as-a-sample-size}

Escalar la distribución a priori del incremento absoluto por $s\_{\text\"pool\"}$ le permite interpretar la fuerza de la distribución a priori normal en términos del tamaño de la muestra. Para una métrica de media no ajustada, suponga que ambos grupos tienen varianzas iguales y contienen $n$ sujetos cada uno. Con una desviación estándar a priori configurada $k$, la precisión a priori y la de verosimilitud son iguales cuando:

$$n=2/k^2$$

Con el valor predeterminado $k=0.05$, esto es **800 sujetos por grupo**, o **1.600 sujetos en total**. En ese punto, la media posterior está a mitad de camino entre cero y el incremento absoluto observado. Las muestras más grandes le dan más peso a la verosimilitud; las muestras más pequeñas le dan más peso a la distribución a priori. Esta es una medida de la fuerza de la distribución a priori, no un tamaño de muestra mínimo ni un cálculo de potencia. Con 10.000 sujetos por grupo, la media posterior del incremento absoluto del ejemplo de 0.0185 se mantiene cerca del 0.02 observado.

Esta interpretación asume una distribución a priori normal, tamaños de grupo iguales y varianzas iguales. No describe directamente la contracción dependiente del efecto de una distribución t de Student a priori.

#### Intervalo de credibilidad y probabilidad de un efecto {#credible-interval-and-probability-of-an-effect}

Para una distribución posterior normal, el intervalo de colas iguales es:

$$l=m\_{\text\"post\"}-z\_{1-α/2}√{v\_{\text\"post\"}}$$

$$u=m\_{\text\"post\"}+z\_{1-α/2}√{v\_{\text\"post\"}}$$

Condicionado a la distribución a priori, el modelo y los datos observados, este intervalo contiene una probabilidad posterior $c$. Esto difiere de la interpretación de cobertura de experimentos repetidos de un intervalo de confianza frecuentista.

La distribución posterior también proporciona la probabilidad de un efecto positivo:

$$P(Θ>0∣\text\"data\")=Φ(m\_{\text\"post\"}/√{v\_{\text\"post\"}})$$

Un efecto positivo significa que la métrica aumentó. Si eso es deseable depende de la métrica: un aumento en la conversión y un aumento en la latencia tienen interpretaciones de negocio diferentes. El estadístico {{< ui >}}Prob. Beats Control{{< /ui >}} en la página de resultados del experimento tiene esto en cuenta. El estadístico informa $P(Θ>0∣\text\"data\")$ para métricas que deberían aumentar y $P(Θ<0∣\text\"data\")$ para métricas que deberían disminuir.

La distribución posterior también proporciona el arrepentimiento esperado mínimo y el valor esperado de la información muestral (EVSI). Para estos cálculos, consulte [Arrepentimiento esperado y EVSI][10].

#### Distribución a priori t de Student {#students-t-prior}

La distribución a priori t de Student está centrada en cero y tiene colas más pesadas que una distribución a priori normal, lo que permite una mayor probabilidad para efectos de tratamiento grandes. Datadog combina esta distribución a priori con el efecto observado y su incertidumbre para obtener una distribución posterior. La estimación reportada es la media posterior, y el intervalo de credibilidad contiene la proporción especificada de probabilidad posterior, con igual probabilidad en cada cola.

Esta distribución a priori es útil cuando espera que los efectos estén cerca de cero pero desea permitir efectos grandes ocasionales. En comparación con una distribución a priori normal, sus colas más pesadas pueden reducir la contracción de efectos grandes cuando los datos los respaldan. Los grados de libertad controlan el peso de las colas: los valores más pequeños permiten colas más pesadas, mientras que los valores más grandes se acercan a una distribución a priori normal. La desviación estándar a priori controla su dispersión general y utiliza la escala del incremento relativo o absoluto descrita en [Escala a priori para el incremento relativo y absoluto](#prior-scale-for-relative-and-absolute-lift).

A diferencia de la distribución a priori normal, la distribución a priori t de Student no produce expresiones elementales de forma cerrada para la media posterior y el intervalo de credibilidad bajo una verosimilitud normal. Datadog calcula aproximaciones numéricas para estas cantidades.

## Corrección de pruebas múltiples {#multiple-testing-correction}

Cuando un experimento prueba varias métricas o variantes, Datadog ajusta el nivel de significancia de cada comparación para limitar la tasa general de falsos positivos. Las fórmulas de intervalo frecuentista utilizan este nivel ajustado, incluyendo ambas ramas del análisis híbrido. Para saber cómo se asigna el nivel, consulte [Corrección de pruebas múltiples][5]. El análisis bayesiano no admite esta corrección.

## Cuando las aproximaciones dejan de ser fiables {#when-the-approximations-become-unreliable}

Los cálculos de razones requieren un denominador lo suficientemente alejado de cero. Datadog marca un denominador como poco confiable cuando su error estándar dividido por la magnitud de su media estimada supera 0.1. Este es un criterio de confiabilidad práctico asociado con [Kuethe et al. (2000)][6] y discutido por [Díaz-Francés y Rubio (2013)][7], en lugar de una garantía universal de una aproximación normal. Para el incremento relativo, esta verificación también se aplica a la estimación de la métrica de control:

$$\text\"SE\"(m\_C)/|m\_C|>0.1$$

En el ejemplo, $\text\"SE\"(m\_C)/|m\_C|=0.0030/0.10=0.03$, por lo que la aproximación del incremento relativo es confiable.

<div class="alert alert-warning">El incremento relativo no es confiable cuando la media de control está cerca de cero en relación con su error estándar. Ni un método de intervalo diferente ni una distribución a priori resuelven un denominador que está demasiado cerca de cero para una aproximación confiable del incremento relativo.</div>

Para las métricas de razón, las verificaciones también se aplican a los denominadores de cada grupo. Un denominador cero impide el cálculo de la razón correspondiente. La varianza del numerador igual a cero también puede impedir la estimación.

Un intervalo estrecho es informativo solo cuando el diseño del experimento, los datos y las aproximaciones estadísticas son adecuados.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://alexdeng.github.io/public/files/kdd2018-dm.pdf
[2]: https://arxiv.org/abs/1810.08240
[3]: https://arxiv.org/abs/2103.06476
[4]: https://www.cs.ubc.ca/~murphyk/Papers/bayesGauss.pdf
[5]: /es/experiments/statistics/multiple_testing_correction/
[6]: https://doi.org/10.1152/jappl.2000.88.6.2279
[7]: https://doi.org/10.1007/s00362-012-0429-2
[8]: /es/experiments/statistics/analysis_methods/
[9]: /es/experiments/statistics/cuped/
[10]: /es/experiments/statistics/expected_regret_and_evsi/