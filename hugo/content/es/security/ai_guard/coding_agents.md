---
description: Proteja a los agentes de codificación como Claude Code, Codex y Cursor
  con AI guard a través de los hooks de Trajectory.
further_reading:
- link: /security/ai_guard/setup/
  tag: Documentación
  text: Configurar AI Guard
- link: /security/ai_guard/policies/
  tag: Documentación
  text: Administrar políticas de AI guard
- link: https://github.com/datadog-labs/trajectory
  tag: Código fuente
  text: Trajectory
private: true
title: Agentes de codificación
---
{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">AI Guard no está disponible en el {{< region-param key="dd_site_name" >}} sitio.</div>
{{< /site-region >}}

{{< callout url="https://www.datadoghq.com/product-preview/coding-agent-security-guardrails/" header="false" >}}
AI guard para agentes de codificación está en versión preliminar.
{{< /callout >}}

AI guard puede proteger a los agentes de codificación que los desarrolladores ejecutan en sus computadoras, como Claude Code, Codex y Cursor. AI guard evalúa los prompts, las llamadas a herramientas y los resultados de las herramientas de cada sesión de agente de codificación en tiempo real. Puede bloquear acciones inseguras antes de que se ejecuten.

AI guard trata al desarrollador como confiable y marca las acciones que no coinciden con lo que el desarrollador solicitó. Algunos ejemplos incluyen instrucciones ocultas en archivos o páginas web (inyección indirecta de prompts), intentos de leer o enviar credenciales, comandos destructivos e instalaciones de paquetes maliciosos.

## Cómo funciona AI guard para agentes de codificación {#how-ai-guard-for-coding-agents-works}

AI guard para agentes de codificación se ejecuta dentro de [Trajectory][1], una herramienta de código abierto de Datadog que se conecta a los agentes de codificación a través de sus hooks.

1. Trajectory instala hooks en cada agente de codificación que usted seleccione.
1. Cuando el desarrollador envía un prompt, o cuando el agente de codificación llama a una herramienta o recibe el resultado de una herramienta, el hook envía la conversación reciente a AI guard.
1. AI guard evalúa la conversación utilizando la configuración de la [política](#configure-policies) aplicable y devuelve una acción de `ALLOW` o `DENY`, junto con su motivo.
1. Si el bloqueo está activado y la acción es `DENY`, el hook detiene el prompt o la llamada a la herramienta, y el desarrollador ve el motivo.

Un bloqueo en el resultado de una herramienta no puede deshacer la llamada a la herramienta que lo produjo. El bloqueo impide que el agente de codificación utilice el resultado.

Trajectory se ejecuta en modo observe, que registra los resultados sin bloquear, o en modo enforce, que puede bloquear acciones. Consulte la sección [Opciones de configuración](#configuration-options).

## Agentes de codificación compatibles {#supported-coding-agents}

AI guard es compatible con estos agentes de codificación:

- Claude Code
- Codex
- Cursor
- GitHub Copilot CLI
- Kiro CLI

Kiro CLI no puede detener un prompt. Cuando AI guard bloquea un prompt, Kiro CLI le indica al modelo que lo rechace.

AI guard para agentes de codificación es compatible con las plataformas que Trajectory admite. Para conocer las versiones de los agentes y los requisitos de la plataforma, consulte [Clientes compatibles][3] en la documentación de Trajectory.

## Funciones compatibles {#supported-features}

AI guard proporciona las siguientes protecciones para los agentes de codificación:

- **Guardrails**: Verifica cada prompt y llamada a herramienta en busca de amenazas, como inyección de prompts, robo de credenciales y comandos destructivos. AI guard puede bloquear prompts y llamadas a herramientas inseguros.
- **Protección de la cadena de suministro**: Verifica cada paquete que un agente de codificación instala con [Supply Chain Firewall][2] y puede bloquear paquetes maliciosos.
- **Escaneo de datos confidenciales**: Detecta secretos, como claves de API y contraseñas, en las sesiones de los agentes de codificación. AI guard reporta los secretos, pero no los bloquea ni los oculta.

Guardrails y la protección de la cadena de suministro bloquean acciones solo después de que usted [active el bloqueo](#turn-on-blocking).

## Requisitos previos {#prerequisites}

AI guard para agentes de codificación no utiliza el Datadog Agent ni el SDK de Datadog. Trajectory envía evaluaciones a Datadog directamente desde la computadora de cada desarrollador.

1. Confirme que tiene los [permisos][4] de AI guard.
1. [Cree una clave de API y una clave de aplicación][5]. Además del contexto `ai_guard_evaluate`, añada el contexto `appsec_vm_read` a la clave de aplicación. Sin este contexto, AI guard omite la protección de la cadena de suministro.

## Instale y habilite AI guard para agentes de codificación {#install}

{{< tabs >}}
{{% tab "Desarrolladores individuales" %}}

1. Establezca su clave de API y su clave de aplicación en las variables de entorno:

   ```bash
   export DD_API_KEY=<YOUR_API_KEY>
   export DD_APP_KEY=<YOUR_APPLICATION_KEY>
   ```

1. Ejecute el instalador de Trajectory en modo observe. Este comando establece el [modo de privacidad](#privacy-mode) en `unredacted`, lo cual almacena los prompts completos y el contenido de las herramientas en Datadog:

   ```bash
   bash <(curl -fsSL https://raw.githubusercontent.com/datadog-labs/trajectory/main/install.sh) --security --security-mode observe --security-privacy unredacted
   ```

   Cuando se le solicite, seleccione su sitio de Datadog. El instalador almacena ambas claves en el llavero del sistema operativo. Luego, activa AI guard para cada agente de codificación compatible que encuentre.

1. Reinicie sus agentes de codificación.

Si ya utiliza Trajectory, ejecute el mismo comando. El instalador conserva su configuración de Trajectory y añade AI guard para los agentes de codificación.

Para establecer otras opciones durante la instalación, consulte la sección [Opciones de configuración](#configuration-options).

{{% /tab %}}
{{% tab "Flotas administradas (MDM)" %}}

Para implementar AI guard con un producto MDM o UEM, como Jamf Pro o Microsoft Intune, siga la [Guía del administrador de puntos de conexión administrados][1].

[1]: https://github.com/datadog-labs/trajectory/blob/main/docs/MANAGED-ENDPOINTS.md
{{% /tab %}}
{{< /tabs >}}

### Habilite AI guard sin el instalador {#enable-ai-guard-without-the-installer}

Para activar AI guard con sus propias herramientas, como un almacén de secretos, guarde ambas claves en el llavero y ejecute el comando de configuración:

```bash
<COMMAND_THAT_PRINTS_YOUR_API_KEY> | trajectory config set-secret dd_api_key --stdin
<COMMAND_THAT_PRINTS_YOUR_APPLICATION_KEY> | trajectory config set-secret dd_app_key --stdin
trajectory plugins security setup --mode observe --clients cc,codex,cursor
```

Reemplace el valor `--clients` con los ID de cliente de los agentes de codificación que desea proteger:

| Agente de codificación       | ID de cliente |
|--------------------|-----------|
| Claude Code        | `cc`      |
| Codex              | `codex`   |
| Cursor             | `cursor`  |
| GitHub Copilot CLI | `copilot` |
| Kiro CLI           | `kiro`    |

## Opciones de configuración {#configuration-options}

Puede establecer las siguientes opciones al ejecutar el instalador, o cambiarlas más tarde con la CLI de Trajectory. Para flotas administradas, establézcalas en su configuración administrada. Consulte la [Guía del administrador de puntos de conexión administrados][6].

### Modo {#mode}

El modo controla si AI guard puede bloquear las acciones de los agentes de codificación:
- `observe` (predeterminado): AI guard evalúa cada acción y registra el resultado, pero no bloquea nada. Utilice este modo para revisar los resultados y ajustar sus políticas antes de activar el bloqueo.
- `enforce`: AI guard puede bloquear acciones. El bloqueo también requiere que el modo de cumplimiento de políticas sea {{< ui >}}Block unsafe{{< /ui >}}. Consulte la sección [Activar el bloqueo](#turn-on-blocking).

| Cuando               | Indicador o comando                     |
|--------------------|-------------------------------------|
| En la instalación    | `--security-mode <MODE>`            |
| Después de la instalación | `trajectory plugins security setup` |

Para cambiar el modo después de la instalación, ejecute el siguiente comando. Reemplace `<CLIENT_IDS>` con los [ID de cliente](#enable-ai-guard-without-the-installer) de los agentes de codificación que protege y agregue `--yes` para confirmar `enforce`:

```bash
trajectory plugins security setup --mode <MODE> --clients <CLIENT_IDS>
```

### Modo de privacidad {#privacy-mode}

El modo de privacidad controla qué contenido almacena Trajectory en Datadog con cada resultado de evaluación:
- `coding_agent` (predeterminado): Trajectory elimina el contenido del mensaje y solo conserva los metadatos, como la acción, el motivo y las categorías de ataque.
- `unredacted`: Trajectory almacena los prompts completos y el contenido de la herramienta.

| Cuando               | Indicador o comando                                  |
|--------------------|--------------------------------------------------|
| En la instalación    | `--security-privacy <PRIVACY_MODE>`              |
| Después de la instalación | `trajectory plugins modules evaluator configure` |

Para cambiar el modo de privacidad después de la instalación, ejecute:

```bash
trajectory plugins modules evaluator configure agent-security ai_guard --privacy-mode <PRIVACY_MODE>
```

## Verifique la instalación {#verify}

1. Ejecute `trajectory plugins security status` para comprobar que AI guard esté activado y en qué modo.
1. Ejecute `trajectory doctor` para comprobar la instalación de Trajectory, incluidas las claves. Si Trajectory no puede leer las claves, las evaluaciones fallan y el agente de codificación continúa sin protección.
1. Inicie una sesión en un agente de codificación protegido y luego confirme que sus evaluaciones aparezcan en la pestaña {{< ui >}}Investigate{{< /ui >}} de AI guard.

## Configurar políticas {#configure-policies}

Los agentes de codificación tienen sus propias políticas de AI guard, separadas de las políticas para agentes personalizados. Las políticas de agentes de codificación tienen la misma [configuración de política][8] que las políticas de agentes personalizados. Su contexto es un agente de codificación, como Claude Code o Codex, en lugar de un servicio y un entorno.

Para administrar las políticas de agentes de codificación, seleccione {{< ui >}}Coding Agents{{< /ui >}} en la pestaña {{< ui >}}Policies{{< /ui >}} de AI guard y luego [edite o cree una política][9]. Las políticas van de la menos a la más específica:

1. Política predeterminada, que se aplica a cada agente de codificación
1. Política para un agente de codificación específico

Cuando más de una política coincide con una solicitud, AI guard aplica la más específica. La herencia funciona igual que para las políticas de agentes personalizados. Consulte [Contexto y herencia de políticas][10].

Para [políticas de herramientas][11], utilice el nombre de la herramienta que usa el agente de codificación, por ejemplo `Bash` para la herramienta de shell en Claude Code. El [escaneo de datos confidenciales][12] es solo de monitoreo. AI guard informa sobre los hallazgos, pero Trajectory no oculta los datos que el agente de codificación envía al modelo.

## Activar el bloqueo {#turn-on-blocking}

Después de revisar los resultados en modo de observación y ajustar sus políticas:

1. En la política del agente de codificación, establezca {{< ui >}}Enforcement mode{{< /ui >}} en {{< ui >}}Block unsafe{{< /ui >}}. Consulte [Editar o crear una política][9].
1. En cada computadora del desarrollador, establezca el [modo](#mode) en `enforce`. Reemplace `<CLIENT_IDS>` con los [ID de cliente](#enable-ai-guard-without-the-installer) de los agentes de codificación que protege:

   ```bash
   trajectory plugins security setup --mode enforce --clients <CLIENT_IDS> --yes
   ```

Trajectory maneja las solicitudes bloqueadas en cada agente de codificación, por lo que el bloqueo no requiere cambios en los agentes de codificación.

## Ver resultados {#view-results}

Para ver las evaluaciones de los agentes de codificación, filtre por `@ai_guard.coding_agent:*` en la pestaña {{< ui >}}Investigate{{< /ui >}} de AI guard. Para conservar todas las evaluaciones, [cree un filtro de retención para los spans de AI guard][13]. Para restringir quién puede ver las evaluaciones, consulte [Limitar el acceso a los spans de AI guard][14].

## Deshabilitar AI guard para agentes de codificación {#disable}

Para desactivar AI guard y eliminar sus hooks, ejecute el siguiente comando con los [ID de cliente](#enable-ai-guard-without-the-installer) de los agentes de codificación que protege. La observabilidad de Trajectory sigue funcionando.

```bash
trajectory plugins security disable --clients cc,codex,cursor --remove-hooks
```

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/datadog-labs/trajectory
[2]: /es/security/code_security/software_composition_analysis/supply_chain_firewall/
[3]: https://github.com/datadog-labs/trajectory/blob/main/docs/SUPPORTED-CLIENTS.md
[4]: /es/security/ai_guard/setup/#permissions
[5]: /es/security/ai_guard/setup/#create-keys
[6]: https://github.com/datadog-labs/trajectory/blob/main/docs/MANAGED-ENDPOINTS.md
[8]: /es/security/ai_guard/policies/#policy-settings
[9]: /es/security/ai_guard/policies/#edit-or-create-a-policy
[10]: /es/security/ai_guard/policies/#policy-scope-and-inheritance
[11]: /es/security/ai_guard/policies/#tools-policies
[12]: /es/security/ai_guard/policies/#sensitive-data-scanning
[13]: /es/security/ai_guard/setup/#retention-filter
[14]: /es/security/ai_guard/setup/#limit-access