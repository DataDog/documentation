## Seguimiento automatizado {% #automated-tracking %}

Los SDK de Android e iOS subyacentes miden automáticamente el tiempo hasta la visualización inicial (TTID). No se requiere configuración para TTID.

## Seguimiento manual {% #manual-tracking %}

El tiempo hasta la visualización completa (TTFD) no se mide automáticamente. Llame a `DdRum.reportAppFullyDisplayed()` cuando su aplicación alcance su propia definición de "completamente renderizada". Esta API requiere la versión 3.11.0 o posterior del SDK de React Native.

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

Si no se define el tiempo hasta la visualización completa, el SDK solo recopila TTID.
