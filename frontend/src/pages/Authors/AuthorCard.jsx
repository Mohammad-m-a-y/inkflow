import { Link } from "react-router-dom";
import UserProfileImage from "../../components/UserProfileImage/UserProfileImage";
import { BASE_BIO_TEXT } from "../../config/config";





export default function AuthorCard({ author }) {
 
    return (
        <div className="author-card">

            <UserProfileImage user={author} imageClass="author-card-avatar" />
            <div className="author-card-info">
                <h3 className="author-card-name">{author.username}</h3>
                <p className="author-card-bio">{author.bio || BASE_BIO_TEXT}</p>
                {/* You can add a link to view the author's articles */}
                <Link to={`/authors/${author.id}/profile`} className="author-card-link">View Profile →</Link>
            </div>

        </div>
    );
}