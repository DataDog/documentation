## Suivi manuel {% #manual-tracking %}

Le SDK C++ ne mesure pas automatiquement le démarrage de l'application. Signalez vous-même les deux jalons. Ces API nécessitent la version 0.6.0 ou une version ultérieure du SDK C++.

- Appelez `ReportAppDisplayInitialized()` lorsque l'application présente sa première image interactive. Le SDK indique le temps écoulé entre le lancement du processus et cet appel comme temps d'affichage initial (TTID).
- Appelez `ReportAppFullyDisplayed()` lorsque l'application est entièrement chargée et interactive. Le SDK indique le temps écoulé entre le lancement du processus et cet appel comme temps d'affichage complet (TTFD).

```cpp
// After the first interactive frame is presented
rum->ReportAppDisplayInitialized();

// After the application is fully loaded and interactive
rum->ReportAppFullyDisplayed();
```

Appelez chaque méthode au plus une fois. Les appels ultérieurs sont ignorés.
