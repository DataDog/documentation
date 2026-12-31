---
further_reading:
- link: https://www.datadoghq.com/blog/datadog-security-graph/
  tag: Blog
  text: Visualice las relaciones de seguridad en la nube con Datadog Security Graph
- link: https://www.datadoghq.com/blog/security-graph-attack-paths
  tag: Blog
  text: Rastree las rutas de exposición entre recursos con Datadog Cloud Security
title: Investigue rutas de ataque con Security Graph
---
{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">Security Graph no está disponible en el sitio seleccionado ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

Uno de los desafíos más persistentes en la seguridad de la nube es comprender los recursos y las relaciones asociados con los hallazgos de rutas de ataque. Con Security Graph, que es compatible con AWS y Azure, puede usar el **Context Graph** en el panel lateral de un hallazgo para comprender cómo la exposición, las vulnerabilidades y los permisos contribuyen al riesgo detectado.

El gráfico muestra el contexto del hallazgo seleccionado. Los recursos y las relaciones que se muestran dependen de la regla de detección y de los datos de la nube disponibles.

{{< img src="security/csm/security_graph.png" alt="Gráfico que muestra las relaciones entre instancias de AWS EC2, roles de IAM y buckets de S3" width="100%">}}

## Abra el Context Graph de una ruta de ataque {#open-an-attack-paths-context-graph}

1. En Datadog, vaya a **Security** > [**Inbox**][1].
1. En la lista **Finding Type**, junto a **attack_path**, haga clic en **Only** para filtrar los hallazgos de Security Inbox.
1. Haga clic en un hallazgo para verlo en un panel lateral. Si Security Inbox tiene una agrupación aplicada, abra un grupo y luego haga clic en un hallazgo dentro del grupo para verlo.
1. Desplácese hasta **Context Graph** para inspeccionar los recursos y las relaciones asociados con el hallazgo.
1. Haga clic en un recurso en el gráfico para ver sus detalles.

## Investigue el riesgo detectado {#investigate-the-detected-risk}

Siga las relaciones que se muestran en el gráfico para comprender el hallazgo. Por ejemplo, una ruta de ataque de AWS puede identificar una instancia de EC2 accesible públicamente, con vulnerabilidades de gravedad alta o crítica, que puede leer datos confidenciales en un bucket de S3. Su gráfico proporciona contexto para las relaciones de exposición y acceso involucradas en ese hallazgo.

Revise la descripción del hallazgo y la guía de corrección junto con el gráfico para determinar qué configuración de recurso, permiso o vulnerabilidad abordar.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/security/issues