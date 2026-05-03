import { Navigate } from "react-router-dom";
import { useAuth } from "../../context/useAuth";

function UserProtectedRoute({ children }) {
  const { token , loading } = useAuth();

  if(loading){
    return <div>Loading page...</div>
  }

  if (!token) {
    return <Navigate to="/login" replace/>;
  }

  return children;
}

export default UserProtectedRoute;
