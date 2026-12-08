import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import AppLayout from "./components/AppLayout";
import Signup from "./pages/Signup";
import Login from "./pages/Login";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import Categories from "./pages/Categories";
import CategoryItems from "./pages/CategoryItems";
import ComingSoon from "./pages/ComingSoon";
import { ListProvider } from "./context/ListContext";
import MyList from "./pages/MyList";

function PublicOnly({ children }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  return user ? <Navigate to="/" replace /> : children;
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ListProvider>
        <Routes>
          {/* Logged-in area: shared header + bottom navigation */}
          <Route element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
            <Route path="/" element={<Categories />} />
            <Route path="/category/:id" element={<CategoryItems />} />
            <Route path="/list" element={<MyList />} />
            <Route path="/monthly" element={<ComingSoon title="Monthly Lists & Expenses" sprint={4} />} />
            <Route path="/profile" element={<ComingSoon title="Profile" sprint={6} />} />
            
          </Route>

          {/* Public pages */}
          <Route path="/login" element={<PublicOnly><Login /></PublicOnly>} />
          <Route path="/signup" element={<PublicOnly><Signup /></PublicOnly>} />
          <Route path="/forgot-password" element={<PublicOnly><ForgotPassword /></PublicOnly>} />
          <Route path="/reset-password/:token" element={<ResetPassword />} />
          <Route path="*" element={<Navigate to="/" replace />} />
          
        </Routes>
      </ListProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}