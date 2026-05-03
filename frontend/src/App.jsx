import { Routes, Route } from "react-router-dom";
import LoginPae from "./pages/LoginPage/LoginPage";
import RegisterPage from "./pages/RegisterPage/RegisterPage";
import ProfilePage from "./pages/ProfilePage/ProfilePage"
import UserProtectedRoute from "./components/ProtectedRoutes/UserProtectedRoute";
import Home from "./pages/Home/Home"
import CreateArticlePage from "./pages/createArticlePage/createArticlePage";
import ArticleDisplayPage from "./pages/ArticleDisplayPage/ArticleDisplayPage";
import AboutUs from "./pages/AboutUsPage/AboutUsPage";
import Articles from "./pages/Articles/Articles";
import AdminDashboard from "./pages/AdminDashboard/AdminDashboard";
import Authors from "./pages/Authors/Authors";
import AdminProtectedRoute from "./components/ProtectedRoutes/AdminProtectedRoute";
import AuditLogsPage from "./pages/AuditLogsPage/AuditLogsPage";





function App() {
  return (

    
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<LoginPae />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/articles/:articleId" element={<ArticleDisplayPage/>} />
      <Route path="/about-us" element={<AboutUs />} />
      <Route path="/articles" element={<Articles />} />
      <Route path="/authors/:authorId/articles" element={<Articles />} />
      <Route path="/articles/search" element={<Articles />} />
      <Route path="/authors/:authorId/profile" element={<ProfilePage />} />
      <Route path="/authors" element={<Authors />} />
      

      {/* admin protected routes */}

      <Route path="/admin-dashboard" element={
        <AdminProtectedRoute >
          <AdminDashboard />
        </AdminProtectedRoute>
        } />


      <Route path="/authors/suspended-authors" element={
        <AdminProtectedRoute >
          <Authors />
        </AdminProtectedRoute>
        }/>

      <Route path="/admin/audit-logs" element={
        <AdminProtectedRoute >
          <AuditLogsPage />
        </AdminProtectedRoute>
      }/>


      {/* common protected routes */}
      <Route
        path="/profile"
        element={
          <UserProtectedRoute>
            <ProfilePage />
          </UserProtectedRoute>
        }
      />

      <Route path="/articles/create-article" element={
        <UserProtectedRoute>
        <CreateArticlePage />
        </UserProtectedRoute>
      } />

      <Route path="/articles/edit-article/:articleId" element={
        <UserProtectedRoute>
        <CreateArticlePage />
        </UserProtectedRoute>
      } />


    </Routes>
  );
}

export default App;