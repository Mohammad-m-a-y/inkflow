import { useState, useEffect } from "react"; // useState و useEffect رو import کن
import "./comments.css";
import { Link ,useParams} from "react-router-dom";
import NewCommentForm from "./NewCommentForm";
import CommentList from "./CommentList";
import api from "../../api/axios";
import { useAuth } from "../../context/useAuth";
import ConfirmationModal from "../ConfirmationModal/ConfirmationModal";
import { useCallback } from "react";


export default function Comments() {

    const { articleId } = useParams();
    const {user} = useAuth();

    const [comments, setComments] = useState(null);
    const [commentAuthors, setCommentAuthors] = useState(null);
    const [loading, setLoading] = useState(true);
    const [showCommentForm, setShowCommentForm] = useState(false);
    const [visibleCommentsCount, setVisibleCommentsCount] = useState(7); 
    const commentsPerPage = 7; 

    const [showModal, setShowModal] = useState(false);
    const [commentIdToDelete, setCommentIdToDelete] = useState(null);



    const handleOpenCommentForm = () => {
        setShowCommentForm(true);
    };





    const openDeleteModal = (commentId)=>{
        setCommentIdToDelete(commentId); 
        setShowModal(true);
    }
    const cancelDeleteModal = ()=>{
        setShowModal(false)
        setCommentIdToDelete(null);
    }

    

    const confirmDelete = async () => {
    if (!commentIdToDelete) return; 

    try {
  
        await api.delete(`/comments/${commentIdToDelete}`); 


        setComments((prev) => ({
            ...prev,
            items: prev.items.filter((item) => item.id !== commentIdToDelete)
        }));


        setShowModal(false);
        setCommentIdToDelete(null);

    } catch (err) {
        console.error("Delete error:", err);
        alert("Failed to delete comment");
        setShowModal(false);
        setCommentIdToDelete(null);
    }
};




    const handleNewCommentSubmit = async (commentData) => {
        console.log("Submitting new comment:", commentData);

        try {
            const response = await api.post(`/posts/${articleId}/comments`, commentData);
            if (response.data) {

              fetchCommentsAndAuthors(); 
            }
            setShowCommentForm(false); 
            alert("Comment submitted successfully!"); 
        } catch (error) {
            console.error("Error submitting comment:", error);
            alert("Failed to submit comment.");
        }
    };


    const fetchCommentsAndAuthors = useCallback (async () => {
        setLoading(true);
        setComments(null); 
        setCommentAuthors(null);
        try {
      
            const commentsResponse = await api.get(`/posts/${articleId}/comments?limit=50`);
            setComments(commentsResponse.data);

            // --- Fetch authors ---
            if (commentsResponse.data?.items && commentsResponse.data.items.length > 0) {
                const commentUserIds = [...new Set(commentsResponse.data.items.map(c => c.user_id))];
                if (commentUserIds.length > 0) {

                    const usersResponse = await api.get("/users"); 
                    const allUsers = usersResponse.data;

                    const authorsMap = {};
                    commentUserIds.forEach(id => {
                        const user = allUsers.find(u => u.id === id);
                        if (user) {
                            authorsMap[id] = user;
                        }
                    });
                    setCommentAuthors(authorsMap);
                }
            }
        } catch (err) {
            console.error("Error fetching comments or authors:", err);
            // Handle error display to user if needed
        } finally {
            setLoading(false);
        }
    },[articleId])


    useEffect(() => {
        fetchCommentsAndAuthors();
        
    }, [fetchCommentsAndAuthors]);

  
    const handleSeeMore = () => {
        setVisibleCommentsCount(prevCount => prevCount + commentsPerPage);
    };

    const handleCancelComment = ()=>{
        setShowCommentForm(false)
    }


    // --- محاسبه کامنت‌های قابل نمایش ---
    const commentsToDisplay = comments?.items
        ? comments.items.slice(0, visibleCommentsCount)
        : [];


    const showSeeMoreButton = comments?.items && comments.items.length > visibleCommentsCount;
    

    return (
        <section className="comments-section">
            <h2 className="comments-title">
                {comments?.total > 0 ? `Reader's Comments (${comments.total})` : "No Comments Yet!"}
            </h2>

            {loading && <p>Loading comments...</p>}

            {!loading && commentsToDisplay.length > 0 && (
                <>
                    
                    {/* نمایش کامنت‌ها */}
                    <div className="comments-list"> {/* یک div برای لیست کامنت‌ها */}
                        {commentsToDisplay.map((c) => {
                            const commentAuthor = commentAuthors?.[c.user_id];
                            const authorName = commentAuthor ? commentAuthor.username : "Unknown Author";


                            return (
                                <CommentList
                                    key={c.id}
                                    author={authorName}
                                    date={c.created_at}
                                    text={c.content}
                                    user_id={c.user_id}
                                    currentUser={user}
                                    onDelete={() => openDeleteModal(c.id)}
                                />
                            );
                        })}
                    </div>

                    <div className="add-comment-btn-box">
                                <button className="btn-secondary comment-action-button" onClick={handleOpenCommentForm}>
                                    Add a New Comment
                                </button>

                            {showSeeMoreButton && (

                            <button className="btn-tertiary comment-action-button" onClick={handleSeeMore}>
                                See More Comments ({comments.total - visibleCommentsCount} remaining)
                            </button>
                            
                            )}
                    </div>

                    
                </>
            )}

            {/* بخش نمایش پیام "No Comments Yet" و دکمه اول */}
            {!loading && comments?.total === 0 && !showCommentForm && (
                <div className="no-comments-prompt">
                    <div className="prompt-icon">💬</div>
                    <h3>Be the first to share your thoughts!</h3>
                    <p>Your opinion matters. Click the button below to start the discussion.</p>
                    <button className="btn-primary comment-action-button" onClick={handleOpenCommentForm}>Add Your Comment</button>
                </div>
            )}

            {/* فرم ثبت کامنت (وقتی کاربر لاگین است و فرم باز است) */}
            {(showCommentForm && user) && (
                <NewCommentForm
                    onSubmit={handleNewCommentSubmit}
                    onCancel = {handleCancelComment}
                />
            )}
            {(!user && showCommentForm) && (
                        <div className="comment-form-container login-prompt-inline">
                            <h4>Log in to leave a comment</h4>
                            <p>You need to <Link to="/login">log in</Link> to comment.</p>
                        </div>
            )}


            {showModal && (
            <ConfirmationModal 
            onConfirm={confirmDelete}
            onCancel={cancelDeleteModal}
            mainText={"are you sure you want to delete this comment?"}
            confirmText={"delete"}
            cancelText={"cancel"}
            />
            )}

        </section>

        

    );
}
