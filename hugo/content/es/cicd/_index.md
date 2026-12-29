---
aliases:
- /es/continuous_integration/cicd_optimization/
cascade:
  site_support_id: cicd_optimization
description: Monitoree, solucione problemas y optimice sus canalizaciones de CI/CD
  y conjuntos de pruebas en Datadog.
further_reading:
- link: https://www.datadoghq.com/blog/ci-cd-optimization/
  tag: Blog
  text: Entregue más rápido, mejore la confiabilidad y controle los costos de CI con
    Datadog CI/CD Optimization
- link: https://app.datadoghq.com/release-notes?category=Software%20Delivery
  tag: Notas de la versión
  text: ¡Consulte las últimas versiones de Software Delivery! (Se requiere inicio
    de sesión en la aplicación)
title: Optimización de CI/CD
---
CI/CD Optimization combina las experiencias de CI Visibility y Test Optimization de Datadog en una interfaz unificada. Proporciona un lugar único para comprender, hacer un seguimiento y mejorar todo su ecosistema de CI/CD, desde las ejecuciones de Pipelines hasta las ejecuciones de pruebas individuales.

<div class="alert alert-info">Puede volver a la interfaz de usuario anterior haciendo clic en {{< ui >}}Switch Back{{< /ui >}} en la parte superior de cualquier página de CI/CD Optimization. Para volver a habilitar la nueva experiencia, haga clic en {{< ui >}}Try It Now{{< /ui >}}.</div>

## Experiencia de CI/CD unificada {#unified-cicd-experience}

Esta sección proporciona una descripción general de las características principales de CI/CD Optimization, que conservan la funcionalidad esencial de CI Visibility y Test Optimization.

### CI/CD Overview {#cicd-overview}

Explore las métricas clave de confiabilidad y rendimiento de CI en la página {{< ui >}}Overview{{< /ui >}} de CI/CD. El panel incluye widgets para hacer un seguimiento de su evolución a lo largo del tiempo, sugerencias para mejorarlos y una descripción general del estado de sus monitors.

{{< img src="cicd_optimization/cicd_overview.png" alt="Tablero de descripción general de CI/CD" style="width:100%;" >}}

### Explorador unificado {#unified-explorer}

Explore las ejecuciones de canalizaciones y las ejecuciones de pruebas desde una sola vista en el [CI/CD {{< ui >}}Explorer{{< /ui >}}][1]. Alterne entre canalizaciones y pruebas, y busque, filtre y analice cada tipo de datos. Reduzca los resultados por niveles específicos de agregación:

- **Pipelines**: Pipeline, Etapa, Trabajo, Paso o Comando
- **Pruebas**: Sesión, Módulo, Suite o Prueba

{{< img src="cicd_optimization/explorer-2.png" alt="Explorador unificado con alternancia para datos de Pipelines y pruebas" style="width:100%;" >}}

### Flaky Management {#flaky-management}

Obtenga una vista de alto nivel de la inestabilidad en sus repositorios en el [{{< ui >}}Flaky Management Overview{{< /ui >}}][2]. Esta página proporciona gráficos de tendencias, sugerencias de priorización y herramientas para validar su configuración.

{{< img src="cicd_optimization/flaky_overview-2.png" alt="Descripción general de la gestión de pruebas inestables con gráficos de tendencias y sugerencias de priorización" style="width:100%;" >}}

Realice el seguimiento y solucione las pruebas inestables directamente desde {{< ui >}}Flaky Management Explorer{{< /ui >}}. Puede visualizar las tendencias de las pruebas inestables, identificar las pruebas problemáticas y tomar medidas para mejorar la confiabilidad de las pruebas.

{{< img src="cicd_optimization/flaky_management-2.png" alt="Interfaz de gestión de pruebas inestables que muestra las tendencias y acciones de las pruebas inestables" style="width:100%;" >}}

### Flujo de configuración continua {#continuous-setup-flow}

Configure CI/CD Optimization para un repositorio en un proceso continuo y guiado. Después de [conectar su proveedor de CI][3] a Datadog, continúe directamente al siguiente paso para [configurar el conjunto de pruebas][4] que desea monitorear.

{{< img src="cicd_optimization/setup_flow.png" alt="Flujo de configuración continua para el proveedor de CI y el conjunto de pruebas" style="width:90%;" >}}

## Comience con CI/CD Optimization {#get-started-with-cicd-optimization}

{{< whatsnext desc="Comience con CI/CD Optimization:" >}}
    {{< nextlink href="/continuous_integration/" >}}CI Visibility{{< /nextlink >}}
    {{< nextlink href="/tests/" >}}Test Optimization{{< /nextlink >}}
    {{< nextlink href="/continuous_integration/explorer/" >}}Explorador{{< /nextlink >}}
    {{< nextlink href="/cicd/features/" >}}Características{{< /nextlink >}}
    {{< nextlink href="/monitors/types/ci/?tab=pipelines" >}}Seguimientos{{< /nextlink >}}
    {{< nextlink href="/cicd/guides/" >}}Guías{{< /nextlink >}}
    {{< nextlink href="/cicd/troubleshooting/" >}}Solución de problemas{{< /nextlink >}}
{{< /whatsnext >}}

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/continuous_integration/explorer/
[2]: /es/tests/flaky_management/
[3]: /es/continuous_integration/#set-up-ci-visibility
[4]: /es/tests/setup/