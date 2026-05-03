import { Navigate } from "react-router-dom";
import { useAuth } from "../../context/useAuth";



function AdminProtectedRoute({ children }) {
  const { token, user, loading } = useAuth();  

  if (loading) {
    return <div>Loading page...</div>;
  }

   
  if (!token) {
    return <Navigate to="/login" replace />;
  }

  
   
  if (user?.role !== 'admin') {
    return <Navigate to="/" replace />; // یا هر صفحه‌ای که دوست دارید کاربر برگردد (مثل داشبورد یا صفحه اصلی)
  }

  return children;
}

export default AdminProtectedRoute;
