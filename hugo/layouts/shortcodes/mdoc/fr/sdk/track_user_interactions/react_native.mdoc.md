## Suivre automatiquement les interactions utilisateur {% #automatically-track-user-interactions %}

Pour suivre automatiquement les interactions utilisateur, définissez `trackInteractions` sur `true` dans votre configuration RUM et configurez le Datadog React Native Babel Plugin (`@datadog/mobile-react-native-babel-plugin`). Le plugin enrichit automatiquement les composants React de métadonnées contextuelles. Il améliore ainsi la précision du suivi des interactions et offre diverses options de configuration.

### Installer le plugin Babel {% #install-the-babel-plugin %}

Pour installer avec npm, exécutez :

```shell
npm install @datadog/mobile-react-native-babel-plugin
```

Pour installer avec Yarn, exécutez :

```shell
yarn add @datadog/mobile-react-native-babel-plugin
```

### Configurer Babel {% #configure-babel %}

Ajoutez le plugin à votre fichier de configuration Babel (`babel.config.js`, `.babelrc` ou similaire) :

```javascript
module.exports = {
  presets: ['module:@react-native/babel-preset'],
  plugins: ['@datadog/mobile-react-native-babel-plugin']
};
```

Pour les applications Expo, utilisez plutôt le préréglage Expo :

```javascript
module.exports = {
  presets: ['babel-preset-expo'],
  plugins: ['@datadog/mobile-react-native-babel-plugin']
};
```

Une fois le plugin installé et configuré, il suit automatiquement les interactions sur les composants React Native standard. Aucune modification de code supplémentaire n'est requise pour une utilisation de base.

## Suivre manuellement les actions et envoyer des événements personnalisés {% #manually-track-actions-and-send-custom-events %}

Vous pouvez suivre manuellement les actions RUM :

```javascript
DdRum.addAction(RumActionType.TAP, 'action name', {}, Date.now());
```

Pour suivre une action continue :

```javascript
DdRum.startAction(RumActionType.TAP, 'action name', {}, Date.now());
//...
DdRum.stopAction({}, Date.now());
```

Pour les attributs collectés pour les actions, consultez [Données collectées][1].

[1]: /fr/real_user_monitoring/setup/data_collected/?platform=react_native
