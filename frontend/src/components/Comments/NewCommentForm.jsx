import { useState } from "react";
import "./comments.css"



export default function NewCommentForm({ onSubmit , onCancel}) {
    const [commentText, setCommentText] = useState('');

    const handleSubmit = (e) => {
        e.preventDefault();
        if (commentText.trim()) {
            onSubmit({ content: commentText }); 
            setCommentText('');
        }
    };

    return (
        <div className="comment-form-container"> {}
            <h4>Leave a comment</h4>
            <form onSubmit={handleSubmit} className="new-comment-form">
                <textarea 
                    placeholder="What are your thoughts?" 
                    value={commentText} 
                    onChange={(e) => setCommentText(e.target.value)}
                    rows="4"
                    required
                />
                <button type="submit" className="btn-primary">Post Comment</button>
                <button className="btn-primary" onClick={onCancel}>cancel</button>
            </form>
        </div>
    );
}

