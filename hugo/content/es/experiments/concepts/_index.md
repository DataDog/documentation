---
description: Conceptos fundamentales para configurar sujetos, exposiciones, consultas
  al almacén de datos e impacto acumulado de experimentos.
title: Conceptos
---
## Descripción general {#overview}

Estas páginas cubren conceptos fundamentales de Experiments: aleatorización de sujetos, análisis con aleatorización externa y optimización de consultas nativas del almacén de datos. También explican cómo medir el impacto acumulado entre experimentos y el efecto combinado de los cambios implementados con grupos de control.

{{< whatsnext desc=" " >}}
    {{< nextlink href="/experiments/concepts/subject_types" >}}Tipos de sujetos: Configure las unidades que Datadog utiliza para aleatorizar experimentos y unir exposiciones con métricas{{< /nextlink >}}
    {{< nextlink href="/experiments/concepts/exposure_sql" >}}Modelos SQL de exposición: Proporcione datos de exposición desde su almacén para utilizar su propio método de aleatorización{{< /nextlink >}}
    {{< nextlink href="/experiments/concepts/identity_resolution" >}}Resolución de identidad: Conecte las exposiciones y métricas de experimentos registradas bajo diferentes identificadores{{< /nextlink >}}
    {{< nextlink href="/experiments/concepts/sql_template_variables" >}}Variables de plantilla SQL: Reduzca los datos escaneados por las canalizaciones de experimentos nativas del almacén{{< /nextlink >}}
    {{< nextlink href="/experiments/concepts/cumulative_impact" >}}Impacto acumulado: Agregue el efecto ajustado por ruido de los experimentos realizados en relación con una métrica a lo largo del tiempo{{< /nextlink >}}
    {{< nextlink href="/experiments/holdouts" >}}Grupos de control de experimentos: Mida el efecto combinado de los cambios implementados{{< /nextlink >}}
{{< /whatsnext >}}