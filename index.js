/**
 * @format
 */

import 'react-native-gesture-handler';
import { AppRegistry } from 'react-native';
import App from './App';
import { name as appName } from './app.json';
import { showToast } from './src/components/toastBus';

if (__DEV__) {
  require('promise/setimmediate/rejection-tracking').enable({
    allRejections: false,
    onUnhandled: (id, rejection) => {
      const message =
        rejection && typeof rejection === 'object' && 'message' in rejection
          ? rejection.message
          : String(rejection || 'Unexpected async error');

      console.error(`[Unhandled promise ${id}]`, rejection);
      showToast({
        type: 'error',
        title: 'Something went wrong',
        message,
        duration: 4000,
      });
    },
    onHandled: () => {},
  });
}

AppRegistry.registerComponent(appName, () => App);
