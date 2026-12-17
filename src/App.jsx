import { Navigate, Route, Routes } from 'react-router-dom';
import { StoreProvider } from './state/store.jsx';
import { ForgotPassword, ResetPassword, SignIn } from './screens/Auth.jsx';
import AppLayout from './screens/AppLayout.jsx';
import CalendarScreen from './screens/CalendarScreen.jsx';
import InboxScreen from './screens/InboxScreen.jsx';
import CustomersScreen from './screens/CustomersScreen.jsx';

export default function App() {
  return (
    <StoreProvider>
      <Routes>
        <Route path="/sign-in" element={<SignIn />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route element={<AppLayout />}>
          <Route path="/calendar/:bidNo?" element={<CalendarScreen />} />
          <Route path="/inbox/:itemId?" element={<InboxScreen />} />
          <Route path="/customers" element={<CustomersScreen />} />
        </Route>
        <Route path="*" element={<Navigate to="/sign-in" replace />} />
      </Routes>
    </StoreProvider>
  );
}
