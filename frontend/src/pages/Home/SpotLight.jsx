import UserProfileImage from '../../components/UserProfileImage/UserProfileImage';
import './home.css';
import { Link } from 'react-router-dom';


export default function SpotLight(){

    return(
    <section className="author-spotlight">
        <h2 className="author-title">Author Spotlight</h2>

        <div className="author-spotlight-card">
   
            <UserProfileImage imageClass="author-avatar" user={null}/>

        <div className="author-info">
            <h3 className="author-name">Emily Carter</h3>
            <p className="author-bio">
                Emily is a storyteller and culture writer who explores creativity, 
                personal growth, and the small details that shape our world.
            </p>

            <Link className="author-link">View Profile →</Link>
        </div>
        </div>
    </section>

    )

}