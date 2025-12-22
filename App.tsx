import { GestureHandlerRootView } from 'react-native-gesture-handler';
import './global.css';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Provider } from 'react-redux';
import AppNavigator from './src/navigation/AppNavigator';
import { store } from './src/redux/store';
import { AlertProvider } from './src/components/AlertProvider';
import { ToastProvider } from './src/components/Toast';

const App: React.FC = () => {
  return (
    <AlertProvider>
      <ToastProvider>
        <GestureHandlerRootView style={{ flex: 1 }}>
          <SafeAreaProvider>
            <Provider store={store}>
              <AppNavigator />
            </Provider>
          </SafeAreaProvider>
        </GestureHandlerRootView>
      </ToastProvider>
    </AlertProvider>
  );
};

export default App;
