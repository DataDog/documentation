## Suivi automatisé {% #automated-tracking %}

Les SDK Android et iOS sous-jacents mesurent automatiquement le temps jusqu'à l'affichage initial (TTID). Aucune configuration n'est requise pour le TTID.

## Suivi manuel {% #manual-tracking %}

Le temps jusqu'à l'affichage complet (TTFD) n'est pas mesuré automatiquement. Appelez `DdRum.reportAppFullyDisplayed()` lorsque votre application atteint sa propre définition de « entièrement affichée ». Cette API nécessite la version 3.11.0 ou ultérieure du SDK React Native.

```javascript
import { useEffect } from 'react';
import { DdRum } from '@datadog/mobile-react-native';

const HomeScreen = () => {
    const { data, isLoading } = useHomeData();

    useEffect(() => {
        if (!isLoading) {
            DdRum.reportAppFullyDisplayed();
        }
    }, [isLoading]);

    // ...
};
```

Si le temps jusqu'à l'affichage complet n'est pas défini, le SDK collecte uniquement le TTID.
