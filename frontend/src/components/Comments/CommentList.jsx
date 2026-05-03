import { format } from "date-fns";
import "./comments.css";
import UserProfileImage from "../UserProfileImage/UserProfileImage";




export default function CommentList(props){
  const isOwner = props.currentUser && props.currentUser.id === props.user_id;


    return (
        <div className="comments-list">

             <div className="comment">
               <div className="comment-author-avatar">
                 {/* Placeholder for comment author avatar */}
                 <UserProfileImage user={props.author} imageClass='' />
               </div>
               <div className="comment-content">
                 <div className="comment-meta">
                  <span className="comment-author-name">{props.author}</span>
                  <span className="comment-date">{format(new Date(props.date), 'yyyy-MM-dd')}</span>

                  {/* DELETE ICON — only visible for owner */}
                        {isOwner && (
                            <span
                                className="comment-delete-icon"
                                title="Delete comment"
                                onClick={props.onDelete}
                            >
                                🗑️
                            </span>
                        )}

                 </div>
                 <p className="comment-text">{props.text}</p>
               </div>
             </div>

        </div>
    )


}

