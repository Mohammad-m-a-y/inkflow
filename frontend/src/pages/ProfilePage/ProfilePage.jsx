import Footer from "../../components/Footer/Footer";
import Nav from "../../components/Nav/Nav";
import "./profilepage.css";
import { useAuth } from "../../context/useAuth";
import { Link, useParams } from "react-router-dom";
import { format } from 'date-fns';
import { useCallback, useRef, useState } from "react";
import { useEffect } from "react";
import ProfileArticleCard from "./ProfileArticleCard";
import UserProfileImage from "../../components/UserProfileImage/UserProfileImage";
import api from "../../api/axios";
import { useNavigate } from "react-router-dom";
import ConfirmationModal from "../../components/ConfirmationModal/ConfirmationModal"
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEdit } from "@fortawesome/free-solid-svg-icons";
import { BASE_BIO_TEXT } from "../../config/config";
import EditProfileModal from "./EditProfileModal";






function ProfilePage() {
  const { authorId } = useParams();
  const { user, logout, loading, fetchPosts, fetchUser  } = useAuth();

  const [author, setAuthor] = useState(null);
  const [articles, setArticles] = useState(null);
  const [postsData, setPostsData] = useState(null);
  const [error, setError] = useState(null);

  const [showModal, setShowModal] = useState(false)
  const [confirm, setConfirm] = useState(null)
  const [modalText, setModalText] = useState(null)

  const [editBio, setEditBio] = useState(false)

  const [bioText, setBioText] = useState(BASE_BIO_TEXT)

  const [showEditProfileModal, setShowEditProfileModal] = useState(false);



  const isOwner = !authorId || String(user?.id) === String(authorId);
  const isAdmin = user?.role === "admin";

  const navigate = useNavigate()


  const textareaRef = useRef(null);



  const loadProfile = useCallback(async () => {
    try {
      setError(null);

      // ----- CASE 1: OWNER -----
      if (isOwner) {
        const authorData = user;
        setAuthor(authorData);

        setBioText(authorData.bio || BASE_BIO_TEXT);

        const data = await fetchPosts(1, 3, user.id);
        setPostsData(data);
        setArticles(data.items);
        return;
      }

      // ----- CASE 2: PUBLIC PROFILE -----
      const authorRes = await api.get(`/users/${authorId}`);
      setAuthor(authorRes.data);

      setBioText(authorRes.data.bio || BASE_BIO_TEXT);

      const postsRes = await api.get("/posts", {
        params: { author_id: authorId, page_size: 3 }
      });

      setPostsData(postsRes.data);
      setArticles(postsRes.data.items);



    } catch (err) {
      console.error(err);
      setError("Failed to load profile.");
    }
  }, [authorId ,user, isOwner, fetchPosts, setAuthor, setPostsData, setArticles, setError]);



  useEffect(() => {

    loadProfile();

  }, [authorId, user, loadProfile]);


  useEffect(() => {
    if (editBio && textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = textareaRef.current.scrollHeight + 'px';
    }

  }, [bioText, editBio]);





  const suspendUser = async () => {

    try {

      setModalText("sending request...")

      await api.patch(`/admin/users/${authorId}/suspend`)

      setModalText("success!")
      alert("user suspended successfuly!")
      await loadProfile();

    } catch (err) {
      console.error("Failed to suspend user:", err)
      alert("Failed to suspend user")
    } finally {
      setShowModal(false)
      setModalText(null)
      setConfirm(null)
    }

  }



  const removeSuspention = async () => {

    try {

      setModalText("sending request...")

      await api.patch(`/admin/users/${authorId}/un-suspend`)

      setModalText("success!")
      alert("suspention removed successfuly!")
      await loadProfile();

    } catch (err) {
      console.error("Failed to remove suspention:", err)
      alert("Failed to remove suspention.")
    } finally {
      setShowModal(false)
      setModalText(null)
      setConfirm(null)
    }


  }


  const deleteAccount = async () => {

    try {

      const targetUserId = authorId || user?.id;

      setModalText("sending request...")
      await api.delete(`/users/delete/${targetUserId}`)

      navigate('/')
    } catch (err) {
      console.error("Failed to delete account:", err)
      alert("Failed to delete account.")
    } finally {
      setShowModal(false)
      setModalText(null)
      setConfirm(null)
    }


  }



  // edit bio 


  const handleSaveBio = async () => {

    try {

      const formData = new FormData();

      formData.append("bio", bioText)

      await api.put('/users/me/update', formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      })

      setEditBio(false)

    } catch (err) {
      console.error("Failed to edit bio:", err)
      setEditBio(false)
    }


  }


  const handleUpdateProfile = async (updatedData) => {
    try {

      const formData = new FormData();

      if(updatedData.username){
        formData.append("username", updatedData.username);
      }  
     
      if (updatedData.image) {
        formData.append("image", updatedData.image);
      }

      formData.append("remove_image", updatedData.removeImage);

      const response = await api.put("/users/me/update", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      // updatin author
      const updatedUserData = response.data;

      setAuthor(updatedUserData);

      await fetchUser();

      setShowEditProfileModal(false);

    } catch (err) {
      console.error("Failed to update profile:", err);
    }
  };



  // suspend account

  const handleSuspend = () => {

    if (!author.is_suspended) {
      setModalText("Are you sure you want to suspend this user?")
      setConfirm(() => suspendUser)
    } else {
      setModalText("Are you sure you want to remove suspention?")
      setConfirm(() => removeSuspention)
    }


    setShowModal(true)
  }

  // delete account

  const handleDeleteAccount = () => {
    setModalText("Are you sure you want to delete this account?\nThis action will delete all information of this account permanently!");
    setConfirm(() => deleteAccount)
    setShowModal(true)
  }



  const cancelModal = () => {
    setShowModal(false)
    setConfirm(null)
    setModalText(null)
  }



  // ***** logout *******


  const handleLogout = () => {
    setShowModal(true)
    setConfirm(() => logout)
    setModalText("Are you sure you want to logout?")
  }


  if (loading) return <div>Loading page...</div>;
  if (error) return <div>{error}</div>;
  if (!author) return <div>Loading profile...</div>;




  return (
    <div>

      <Nav />

      {/* Suspended Banner */}
      {author.is_suspended && (
        <div className="profile-suspended-banner">
          <p>This user is suspended</p>
        </div>
      )}


      <div className="profile-container">

        {/* Header */}
        <div className="profile-header">
          <UserProfileImage imageClass="profile-avatar" user={author} />

          <div className="profile-info">
            <h2 className="profile-name">{author.username}</h2>

            <div className="profile-bio-box">
              {!editBio && <p className="profile-bio">{bioText}</p>}


              {editBio && (

                <div className="edit-bio-wrapper">
                  <textarea
                    className="edit-bio-input"
                    value={bioText}
                    onChange={(e) => setBioText(e.target.value)}
                    ref={textareaRef}
                  />
                  <div className="edit-bio-buttons">
                    <button className="save-bio-btn" onClick={handleSaveBio}>Save</button>
                    <button className="cancel-edit-btn" onClick={() => setEditBio(false)}>Cancel</button>
                  </div>
                </div>


              )}

              {(isOwner && !editBio) && (
                <button className="edit-bio-btn" onClick={() => setEditBio(true)}>
                  <FontAwesomeIcon icon={faEdit} />
                </button>
              )}


            </div>


            {/* Buttons ONLY for owner */}

            <div className="profile-actions">
              {isOwner && (
                <>
                  <button className="profole-header-btn" onClick={() => setShowEditProfileModal(true)}>Edit Profile</button>

                  {showEditProfileModal && (
                    <EditProfileModal
                      user={author}
                      onClose={() => setShowEditProfileModal(false)}
                      onSave={handleUpdateProfile}
                    />
                  )}


                  <Link className="profole-header-btn" to={`/authors/${author.id}/articles`}>
                    Your articles
                  </Link>
                  <Link className="profole-header-btn" to="/articles/create-article">
                    Create article
                  </Link>
                  <button className="profole-header-btn" onClick={handleLogout}>Logout</button>
                </>
              )}

              {(isAdmin && !isOwner) || (isOwner && !isAdmin) ? (
                <button
                  className="profole-header-btn danger-btn"
                  onClick={handleDeleteAccount}
                >
                  Delete Account
                </button>
              ) : null}

              {(isAdmin && !isOwner && !author.is_suspended) && (
                <button
                  className="profole-header-btn warning-btn"
                  onClick={handleSuspend}
                >
                  Suspend User
                </button>
              )}

              {(isAdmin && !isOwner && author.is_suspended) && (
                <button
                  className="profole-header-btn warning-btn"
                  onClick={handleSuspend}
                >
                  remove suspention
                </button>
              )}

            </div>

          </div>
        </div>

        {/* User Details */}
        <section className="profile-details">
          <h3>User Information</h3>

          {isOwner && (
            <div className="detail-row">
              <span>Email:</span>
              <span>{user.email}</span>
            </div>
          )}

          <div className="detail-row">
            <span>Member Since:</span>
            <span>{format(new Date(author.created_at), 'yyyy-MM-dd')}</span>
          </div>

          <div className="detail-row">
            <span>Articles Published:</span>
            <span>{postsData && postsData.total}</span>
          </div>
        </section>

        {/* Articles List */}
        <section className="profile-articles">
          <h3>{isOwner ? "Your Articles" : "Articles by this Author"}</h3>
          {articles && articles.length > 0 ? (
            <>
              {articles.map((item) => (
                <ProfileArticleCard key={item.id} title={item.title} content={item.content} id={item.id} />
              ))}
              <Link className="show-articles" to={`/authors/${author.id}/articles`} >go to articles</Link>
            </>
          ) : (
            <div className="no-articles-message">
              <p>{isOwner ? "You haven't published any articles yet." : "This author haven't published any articles yet."}</p>
              {isOwner && (
                <Link className="profole-header-btn" to="/articles/create-article">
                  Create a new article
                </Link>
              )}
            </div>
          )}
        </section>


        {showModal && (
          <ConfirmationModal
            onConfirm={confirm}
            onCancel={cancelModal}
            mainText={modalText}
            confirmText={"confirm"}
            cancelText={"cancel"}
          />
        )}

      </div>

      <Footer />

    </div>
  );
}

export default ProfilePage;