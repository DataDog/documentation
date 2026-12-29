---
aliases:
- /es/real_user_monitoring/dashboards/frustration_signals_dashboard
- /es/real_user_monitoring/dashboards/user_sessions_dashboard
- /es/real_user_monitoring/platform/dashboards/frustration_signals_dashboard
- /es/real_user_monitoring/platform/dashboards/user_sessions_dashboard
- /es/real_user_monitoring/platform/dashboards/usage
description: Realice un seguimiento de la interacción y el comportamiento del usuario
  con paneles que muestran las sesiones de usuario, las señales de frustración y los
  patrones de uso de la aplicación.
further_reading:
- link: /real_user_monitoring/investigate_problems/explore_retained_data/
  tag: Documentación
  text: Obtenga información sobre el Explorador de RUM
title: Dashboards de uso
---
## Uso web {#web-usage}


El panel de uso de aplicaciones web RUM proporciona información sobre cómo sus clientes están utilizando su aplicación. Muestra:

- **Uso de la aplicación**:
  Vea gráficos de la duración promedio de la sesión, páginas vistas por sesión, acciones por sesión y errores por sesión. Las tablas a continuación enumeran las métricas de uso basadas en la primera y la última página visitada.
- **Recorridos del usuario**:
  Vea en qué páginas pasan más tiempo sus usuarios y vea dónde comienzan y terminan sus sesiones en su aplicación.
- **Matriz de interacción**:
  Vea qué proporción de sus usuarios realiza cada acción.
- **Datos demográficos de los usuarios**:
  Observe el número de sesiones por país y los principales países, dispositivos y sistemas operativos para su aplicación. También puede ver un gráfico de los porcentajes de uso de los navegadores más utilizados.

{{< img src="real_user_monitoring/dashboards/dashboard-usage-web-app.png" alt="Panel de uso de aplicaciones web RUM preconfigurado" style="width:100%" >}}

Para obtener más información sobre los datos mostrados, consulte [Datos recopilados por RUM en navegadores][1].

## Uso móvil {#mobile-usage}


El panel de uso de aplicaciones móviles RUM proporciona información sobre cómo sus clientes están utilizando su aplicación.

- **Uso de la aplicación**:
  Conozca mejor a sus usuarios al saber qué versión de la aplicación, qué versión del SDK de Datadog y qué dispositivo utilizan. Compare las sesiones de esta semana y de la semana pasada. Vea la tasa de rebote general.
- **Recorridos del usuario**:
  Vea en qué pantallas pasan más tiempo sus usuarios y vea dónde comienzan y terminan sus sesiones en su aplicación.
- **Matriz de interacción**:
  Vea qué proporción de sus usuarios realiza cada acción.
- **Datos demográficos de los usuarios**:
  Observe el número de sesiones por país y los principales países, dispositivos y sistemas operativos para su aplicación. También puede ver un gráfico de los porcentajes de uso de los dispositivos más utilizados.

{{< img src="real_user_monitoring/dashboards/dashboard-usage-mobile-app.png" alt="Panel de uso de aplicaciones móviles RUM listo para usar" style="width:100%" >}}

Para obtener más información sobre los datos mostrados, consulte la documentación de cada plataforma: [iOS RUM][2], [Android RUM][3], [React Native RUM][4] y [Flutter RUM][5].

## Datos demográficos de los usuarios {#user-demographics}


El panel de datos demográficos de usuarios de RUM ofrece información sobre la adopción geográfica de su aplicación.

- **Datos globales**: 
  Obtenga una vista global de sus usuarios y vea qué países, regiones y ciudades utilizan más su aplicación.
- **Comparar continentes y comparar países**:
  Vea cómo sus usuarios experimentan su aplicación de manera diferente según su continente y país.

{{< img src="real_user_monitoring/dashboards/dashboard-usage-user-demographics.png" alt="Panel de datos demográficos de usuarios de RUM listo para usar" style="width:100%" >}}

Para obtener más información sobre los datos mostrados, consulte [Datos recopilados por RUM en navegadores][1].

## Señales de frustración {#frustration-signals}


El panel de señales de frustración de RUM muestra en qué puntos del flujo de trabajo sus usuarios se frustran, se molestan o se ven bloqueados. Las señales de frustración se dividen en tres tipos diferentes:

- **Rage Click**:
  Cuando un usuario hace clic en el mismo botón más de 3 veces en una ventana deslizante de 1 segundo.
- **Error Click**:
  Cuando un usuario hace clic en un elemento y encuentra un error de JavaScript.
- **Dead Click**:
  Cuando un usuario hace clic en un elemento estático que no produce ninguna acción en la página.

{{< img src="real_user_monitoring/dashboards/dashboard-usage-frustration-signals.png" alt="Panel de señales de frustración de RUM preconfigurado" style="width:100%" >}}

Para obtener más información sobre los datos mostrados, consulte [Datos recopilados por RUM en navegadores][1].

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/real_user_monitoring/setup/data_collected/?platform=browser
[2]: /es/real_user_monitoring/setup/data_collected/?platform=ios
[3]: /es/real_user_monitoring/setup/data_collected/?platform=android
[4]: /es/real_user_monitoring/setup/data_collected/?platform=react_native
[5]: /es/real_user_monitoring/setup/data_collected/?platform=flutter