## Rapports d'erreurs automatisés {% #automated-error-reporting %}

Une fois RUM activé, le SDK Roku capture automatiquement les plantages et les signale au prochain lancement de votre chaîne.

## Rapports d'erreurs manuels {% #manual-error-reporting %}

Pour signaler une erreur lorsqu'une opération est susceptible de lever une exception, transmettez-la à Datadog :

```text
try
    doSomethingThatMightThrowAnException()
catch error
    m.global.datadogRumAgent.callfunc("addError", error)
end try
```

Sur Roku OS 13+, vous pouvez accéder au chemin du fichier, au numéro de ligne et à un extrait de code pour chaque entrée de la trace de pile. Consultez [Roku Crash Reporting and Error Tracking][1] pour connaître les limitations sur les versions antérieures du système d'exploitation.

Pour les attributs collectés, consultez [Data Collected][2].

## Téléverser des symboles de débogage pour obtenir des traces de pile désobfusquées {% #upload-debug-symbols-to-get-deobfuscated-stack-traces %}

Le SDK Roku ne nécessite pas de téléversement de symboles. Sur Roku OS 13 et versions ultérieures, les rapports de plantage et les erreurs incluent le chemin du fichier, le numéro de ligne et un extrait de code pour chaque entrée de la trace de pile. Sur les versions antérieures de Roku OS, la trace de pile est vide. Pour plus d'informations, consultez [Roku Crash Reporting and Error Tracking][1].

[1]: /fr/error_tracking/frontend/mobile/roku/
[2]: /fr/real_user_monitoring/setup/data_collected/?platform=roku#error-attributes
