import { useEffect, useState, useCallback } from "react";
import { AuthContext } from "./AuthContext";
import api from "../api/axios";

export function AuthProvider({ children }) {
  const [token, setToken] = useState(
    localStorage.getItem("access_token")
  );

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);


  const logout = useCallback(() => {
    localStorage.setItem("access_token", "");
    localStorage.removeItem("access_token");
    setToken(null);
    setUser(null);
  }, []);



  const fetchUser = useCallback(async () => {
    try {
      const res = await api.get("/users/me");
      setUser(res.data);
    } catch (err) {
      console.log("User fetch failed:", err);
      logout();
    } finally {
      setLoading(false);
    }
  }, [logout]);




  const fetchPosts = async(page =1 , page_size = 10,author_id =user.id)=> {

    try{
      const res = await api.get("/posts",{
        params:{
          page:page,
          page_size:page_size,
          author_id:author_id
        }
      })

      return res.data

    } catch(err){
      console.log("posts fetch error", err)
      return null;
    }
  }
  
  useEffect(() => {
    if (token) {
      fetchUser();
    } else {
      setLoading(false);
    }
  }, [token, fetchUser]);

  
  const login = (accessToken) => {
    localStorage.setItem("access_token", accessToken);
    setToken(accessToken);
    fetchUser();
  };

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        loading,
        login,
        logout,
        fetchPosts,
        fetchUser 
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}