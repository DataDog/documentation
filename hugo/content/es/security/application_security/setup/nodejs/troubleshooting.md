---
title: Solución de problemas de App and API Protection para Node.js
---
## Problemas comunes {#common-issues}

### No aparecen señales de seguridad {#no-security-signals-appearing}

Si no ve información de amenazas de AAP en [Trace and Signals Explorer][1] para su aplicación de Node.js, siga estos pasos para solucionar el problema:

1. Verifique la versión del Agent:
   - Asegúrese de ejecutar Datadog Agent v7.41.1 o superior.
   - Verifique el estado del Agent: `datadog-agent status`.

2. Verifique la versión del trazador de Node.js:
   - Confirme que utiliza el trazador de Node.js v4.30.0 o superior.
   - Verifique que el trazador esté cargado: `node -e "console.log(require('dd-trace/package.json').version)"`.

3. Verifique las variables de entorno:
   - Asegúrese de que `DD_APPSEC_ENABLED=true` esté configurado.
   - Verifique que `DD_SERVICE` y `DD_ENV` estén configurados correctamente.
   - Verifique `DD_APM_ENABLED=true` si utiliza funciones de APM.

4. Verifique la inicialización del trazador:
   - Asegúrese de que `dd-trace/init` se requiera al inicio de su aplicación.
   - Verifique que el trazador esté cargado correctamente antes del código de su aplicación.

### La aplicación no inicia {#application-fails-to-start}

1. Verifique la compatibilidad de la versión de Node.js:
   - Asegúrese de utilizar una versión de Node.js compatible (consulte los [requisitos de compatibilidad][2]).
   - Verifique la versión de Node.js: `node --version`.

2. Compruebe la instalación de dd-trace:
   - Asegúrese de que `dd-trace` esté instalado correctamente: `npm list dd-trace`.
   - Reinstale si es necesario: `npm install dd-trace`.

3. Errores de carga de módulos:
   - Compruebe si hay conflictos con otros SDK.
   - Verifique que el trazador se requiera antes que otros módulos.

### Impacto en el rendimiento {#performance-impact}

1. Latencia alta:
   - Verifique el uso de recursos del Agent.
   - Verifique la conectividad de red entre el Agent y Datadog.
   - Considere ajustar las tasas de muestreo.
   - Revise las [consideraciones de rendimiento][3].

2. Uso de memoria alto:
   - Monitoree el uso de memoria del proceso de Node.js.
   - Compruebe si hay fugas de memoria en su aplicación.
   - Considere ajustar la configuración del trazador.

### Problemas de configuración {#configuration-issues}

1. Variables de entorno no reconocidas:
   - Asegúrese de que las variables de entorno estén configuradas antes de iniciar la aplicación.
   - Revise si hay errores tipográficos en los nombres de las variables de entorno.
   - Verifique que el trazador esté inicializado con la configuración correcta.

2. Problemas de inicialización del trazador:
   - Asegúrese de que `require('dd-trace/init')` sea la primera línea de su aplicación.
   - Revise si hay errores de sintaxis en la configuración de su trazador.
   - Verifique que el trazador se esté importando correctamente.

### Los bloqueos de Exploit Prevention devuelven un error 500 en NestJS {#exploit-prevention-blocks-return-a-500-error-on-nestjs}

**Síntomas:** En una aplicación NestJS, las solicitudes que bloquea Exploit Prevention reciben un error 500 en lugar de la página de bloqueo, y la traza no muestra la solicitud como bloqueada.

**Causa:** NestJS responde a los errores desde su propia capa de excepciones antes de que el trazador pueda reemplazar la respuesta con la página de bloqueo.

**Solución:** Registre un filtro de excepciones global que vuelva a lanzar el error de bloqueo de Datadog, para que el trazador envíe la página de bloqueo. Esto requiere dd-trace-js 5.138.0 o 6.27.0 o posterior.

```typescript
import { ArgumentsHost, Catch } from '@nestjs/common'
import { BaseExceptionFilter } from '@nestjs/core'

// typeorm keeps the original error in driverError, sequelize in parent and original
function isDatadogBlockError (err: any): boolean {
  const errors = [err]
  for (let i = 0; i < errors.length && i < 10; i++) {
    const e = errors[i]
    if (!e) continue
    if (e.name === 'DatadogRaspAbortError') return true
    errors.push(e.cause, e.driverError, e.parent, e.original)
  }
  return false
}

@Catch()
export class RethrowDatadogBlockFilter extends BaseExceptionFilter {
  catch (exception: unknown, host: ArgumentsHost) {
    if (isDatadogBlockError(exception)) throw exception // the tracer answers with the block page
    super.catch(exception, host)
  }
}
```

Registre el filtro en el módulo raíz para que se aplique a toda la aplicación:

```typescript
import { Module } from '@nestjs/common'
import { APP_FILTER } from '@nestjs/core'
import { RethrowDatadogBlockFilter } from './rethrow-datadog-block.filter'

@Module({
  providers: [{ provide: APP_FILTER, useClass: RethrowDatadogBlockFilter }],
})
export class AppModule {}
```

Si su aplicación ya tiene un filtro de excepciones general, añada la comprobación `isDatadogBlockError` al principio de ese filtro. Otros errores mantienen su respuesta habitual.

### ¿Sigue teniendo problemas? {#still-having-issues}

Si sigue experimentando problemas:
1. Consulte la [guía de solución de problemas de Application Security Monitoring][1].
2. Revise la [documentación del trazador de Node.js][4].
3. Habilite el registro de depuración: `DD_TRACE_DEBUG=true`.
4. Comuníquese con el [soporte de Datadog][5].

[1]: /es/security/application_security/troubleshooting
[2]: /es/security/application_security/setup/compatibility/nodejs
[3]: /es/tracing/trace_collection/compatibility/nodejs/#performance
[4]: /es/tracing/trace_collection/compatibility/nodejs/
[5]: /es/help