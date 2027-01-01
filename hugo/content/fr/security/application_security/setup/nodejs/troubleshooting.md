---
title: Dépannage de la protection des applications et des API Node.js
---
## Problèmes courants {#common-issues}

### Aucun signal de sécurité n'apparaît {#no-security-signals-appearing}

Si vous ne voyez pas les informations sur les menaces AAP dans le [Trace and Signals Explorer][1] pour votre application Node.js, suivez ces étapes pour résoudre le problème :

1. Vérifiez la version de l'Agent :
   - Assurez-vous d'exécuter Datadog Agent v7.41.1 ou une version ultérieure.
   - Vérifiez le statut de l'Agent : `datadog-agent status`.

2. Vérifiez la version du traceur Node.js :
   - Confirmez que vous utilisez le traceur Node.js v4.30.0 ou une version ultérieure.
   - Vérifiez que le traceur est chargé : `node -e "console.log(require('dd-trace/package.json').version)"`.

3. Vérifiez les variables d'environnement :
   - Assurez-vous que `DD_APPSEC_ENABLED=true` est défini.
   - Vérifiez que `DD_SERVICE` et `DD_ENV` sont correctement configurés.
   - Vérifiez `DD_APM_ENABLED=true` si vous utilisez des fonctionnalités APM.

4. Vérifiez l'initialisation du traceur :
   - Assurez-vous que `dd-trace/init` est chargé au démarrage de votre application.
   - Vérifiez que le traceur est correctement chargé avant le code de votre application.

### L'application ne démarre pas {#application-fails-to-start}

1. Vérifiez la compatibilité de la version de Node.js :
   - Assurez-vous d'utiliser une version de Node.js prise en charge (voir [exigences de compatibilité][2]).
   - Vérifiez la version de Node.js : `node --version`.

2. Vérifiez l'installation de dd-trace :
   - Assurez-vous que `dd-trace` est correctement installé : `npm list dd-trace`.
   - Réinstallez si nécessaire : `npm install dd-trace`.

3. Erreurs de chargement de module :
   - Recherchez des conflits avec d'autres SDK.
   - Vérifiez que le traceur est chargé avant les autres modules.

### Impact sur les performances {#performance-impact}

1. Latence élevée :
   - Vérifiez la consommation des ressources de l'Agent.
   - Vérifiez la connectivité réseau entre l'Agent et Datadog.
   - Envisagez d'ajuster les taux d'échantillonnage.
   - Consultez les [considérations relatives aux performances][3].

2. Utilisation élevée de la mémoire :
   - Surveillez l'utilisation de la mémoire du processus Node.js.
   - Recherchez des fuites de mémoire dans votre application.
   - Envisagez d'ajuster la configuration du traceur.

### Problèmes de configuration {#configuration-issues}

1. Variables d'environnement non reconnues :
   - Assurez-vous que les variables d'environnement sont définies avant de démarrer l'application.
   - Vérifiez les fautes de frappe dans les noms des variables d'environnement.
   - Vérifiez que le traceur est initialisé avec la configuration correcte.

2. Problèmes d'initialisation du traceur :
   - Assurez-vous que `require('dd-trace/init')` est la première ligne de votre application.
   - Recherchez les erreurs de syntaxe dans la configuration de votre traceur.
   - Vérifiez que le traceur est importé correctement.

### Les blocages par Exploit Prevention renvoient une erreur 500 sur NestJS {#exploit-prevention-blocks-return-a-500-error-on-nestjs}

**Symptômes :** Dans une application NestJS, les requêtes bloquées par Exploit Prevention reçoivent une erreur 500 au lieu de la page de blocage, et la trace n'indique pas que la requête est bloquée.

**Cause :** NestJS traite les erreurs dans sa propre couche de gestion des exceptions avant que le traceur ne puisse remplacer la réponse par la page de blocage.

**Solution :** Enregistrez un filtre d'exception global qui relance l'erreur de blocage Datadog, afin que le traceur envoie la page de blocage. Cela nécessite dd-trace-js 5.138.0 ou 6.27.0 ou une version ultérieure.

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

Enregistrez le filtre dans le module racine, afin qu'il s'applique à l'ensemble de l'application :

```typescript
import { Module } from '@nestjs/common'
import { APP_FILTER } from '@nestjs/core'
import { RethrowDatadogBlockFilter } from './rethrow-datadog-block.filter'

@Module({
  providers: [{ provide: APP_FILTER, useClass: RethrowDatadogBlockFilter }],
})
export class AppModule {}
```

Si votre application possède déjà un filtre d'exception fourre-tout, ajoutez la vérification `isDatadogBlockError` au début de ce filtre à la place. Les autres erreurs conservent leur réponse habituelle.

### Vous rencontrez toujours des problèmes ? {#still-having-issues}

Si vous rencontrez toujours des problèmes :
1. Consultez le [guide de dépannage de la surveillance de la sécurité des applications][1].
2. Consultez la [documentation du traceur Node.js][4].
3. Activez la journalisation du débogage : `DD_TRACE_DEBUG=true`.
4. Contactez le [support Datadog][5].

[1]: /fr/security/application_security/troubleshooting
[2]: /fr/security/application_security/setup/compatibility/nodejs
[3]: /fr/tracing/trace_collection/compatibility/nodejs/#performance
[4]: /fr/tracing/trace_collection/compatibility/nodejs/
[5]: /fr/help