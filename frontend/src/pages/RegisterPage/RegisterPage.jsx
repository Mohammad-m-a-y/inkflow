import { useState } from "react"
import "./register.css"
import { Link, useNavigate } from "react-router-dom"
import api from "../../api/axios";


export default function RegisterPage(){

    const [username , setUsername] = useState('');
    const [email , setEmail] = useState('');
    const [password , setPassword] = useState('');
    const [passWordRepeat , setPassWordRepeat] = useState('');
    const [error, setError] = useState('');
    const navigate = useNavigate();


    const handleRegister= async(e)=>{
        e.preventDefault();
        setError('')

        if(username == '' || email == '' || password == '' || passWordRepeat == ''){
            setError("please fill out all fields.")
            return
        }

        if(password !== passWordRepeat){
            setError("please check your password")
            return
        }

        try{
            const response = await api.post("/auth/register",{
                username: username,
                email: email,
                password: password
            })

            if(response?.data?.username){
                navigate("/login")
            }
        } catch(err){
            console.error("Failed to register:",err)
            setError(err)
        }

    }





    return(

        <div className="register_page_main_container">


        <div className="register_form_container">
            <div className="register_title_box">
                <h2>Welcome To Inkflow</h2>
            </div>
            <div className="register_input_box">
                <input type="text" placeholder="enter username" id="register_username_input"
                 value={username}
                 onChange={(e) => setUsername(e.target.value)}
                 />

                <input type="text" placeholder="enter your email" id="register_email_input" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                />

                <input type="text" placeholder="enter password" id="register_password_input" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                />

                <input type="text" placeholder="confirm password" id="register_password_repeat_input" value={passWordRepeat}
                onChange={(e) => setPassWordRepeat(e.target.value)}
                />
            </div>

            {error && <div className="register-error">{error}</div>}

            <div className="register_btn_box">
                <button id="register_btn" type="submit" onClick={handleRegister}>register</button>
                <Link id="show_login_page_btn" to="/login">login</Link>
            </div>
        </div>

        
        </div>
    )

}