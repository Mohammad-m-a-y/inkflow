import { Link } from "react-router-dom"
import "./login.css"
import api from "../../api/axios";
import { useState} from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/useAuth";





export default function LoginPage(){

      const {login} = useAuth();
    
      const[identifier, setIdentifier] = useState('');
      const[password, setPassword] = useState('');
      const[error, setError] = useState('');
      const [isLoading, setIsLoading] = useState(false);  
      const navigate = useNavigate();
    
    
      const handleLogin = async (e)=> {
        e.preventDefault();
        setIsLoading(true);
        setError('')
    
        try{
          const response = await api.post("/auth/login", {
            identifier: identifier,
            password: password
          });
    
          if (response.data.access_token){
            login(response.data.access_token)
       
              navigate('/profile')
       

          } else{
            setError("login seccessful but no token received! check backend.")
          }
    
        } catch(err){
          if (err.response){
            setError(err.response.data.detail || "failed to login. please check your credentials.")
          } else if(err.request){
            setError("network error. could not connect to the server.")
          }else{
            setError("an unexpected error occurred." + err.message)
          }
    
          console.error("Login error:", err);
    
        } finally{
          setIsLoading(false);
        }
    
      }
    
    


    return (
    <div className="login_page_main_container">
      <form className="login_form_container" onSubmit={handleLogin}>
 

        <div className="login_title_box">
          <h2>Welcome Back</h2>
        </div>
        
        <div className="login_input_box">
          <input 
            type="text" 
            placeholder="Username or Email"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            required
          />
          <input 
            type="password"  
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>

        {error && <div className="login_error_msg">{error}</div>}

        <div className="login_btn_box">
          <button type="submit" id="login_btn" disabled={isLoading}>
            {isLoading ? "Signing in..." : "Login"}
          </button>
          <Link id="show_register_page_btn" to="/register">Create Account</Link>
        </div>
      </form>
    </div>
  );

}