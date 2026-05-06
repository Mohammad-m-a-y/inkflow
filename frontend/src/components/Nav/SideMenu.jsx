import { Link } from "react-router-dom";
import UserProfileImage from "../UserProfileImage/UserProfileImage";


function SideMenu({ user, onCloseMenu, isOpen }) {

    return (

        <div className={`side-menu ${isOpen ? 'open' : ''}`}>
            <div className="side-menu-header">
                <button className="close-side-menu-icon" onClick={onCloseMenu}>
                    &times;
                </button>
            </div>

            <div className="side-menu-links-box">
                {user ? (
                 
                    <div className="side-men-profile-box">
                        <UserProfileImage  user={user} imageClass={"side-menu-profile-image"}/>
                        <Link to="/profile" className="side-menu-links nav_links_profile" onClick={onCloseMenu}>Profile</Link>
                    </div>
                   
                ) : (
                    <Link to="/login" className="side-menu-links nav_links_login" onClick={onCloseMenu}>Login</Link>
                )}
                {user && user.role === 'admin' && (
                    <Link to="/admin-dashboard" className="side-menu-links" onClick={onCloseMenu}>Admin Dashboard</Link>
                )}
                <Link to="/authors" className="side-menu-links" onClick={onCloseMenu}>Authors</Link>
                <Link to="/articles" className="side-menu-links" onClick={onCloseMenu}>Articles</Link>
                <Link to="/" className="side-menu-links" onClick={onCloseMenu}>Home</Link>
            </div>
        </div>
    );
}

export default SideMenu;
