import { StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import AppNavigator from './src/navigations/AppNavigator';
import { AppStateProvider } from './src/state/AppStateProvider';

function App() {
  return (
    <SafeAreaProvider>
      <AppStateProvider>
        <StatusBar barStyle="dark-content" />
        <AppNavigator />
      </AppStateProvider>
    </SafeAreaProvider>
  );
}
export default App;
