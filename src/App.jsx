import { BrowserRouter } from 'react-router';
import AppRoutes from './routes/AppRoutes';
import AuthProvider from './features/auth/AuthProvider';

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
