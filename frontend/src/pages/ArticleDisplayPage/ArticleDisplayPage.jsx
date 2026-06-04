import './articledisplaypage.css';
import Nav from '../../components/Nav/Nav';
import Footer from '../../components/Footer/Footer';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useEffect, useState } from 'react';
import api from "../../api/axios";
import { useAuth } from '../../context/useAuth';
import Comments from '../../components/Comments/Comments';
import UserProfileImage from '../../components/UserProfileImage/UserProfileImage';
import OtherArticles from './OtherArticles';
import { format } from 'date-fns';
import ConfirmationModal from '../../components/ConfirmationModal/ConfirmationModal';
import { BASE_BIO_TEXT, getImageUrl } from '../../config/config';




function ArticleDisplayPage() {

  const { articleId } = useParams();
  const { user } = useAuth();

  const [article, setArticle] = useState(null);
  const [author, setAuthor] = useState(null);
  const [otherArticles, setOtherArticles] = useState(null)
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [showModal, setShowModal] = useState(false)
  const [modalText, setModalText] = useState('')

  const navigate = useNavigate();


  useEffect(() => {
    const fetchArticleAndAuthor = async () => {
      setLoading(true);
      setError(null);
      setArticle(null);
      setAuthor(null);


      try {

        const articleUrl = `/posts/${articleId}`;


        // 1. Fetch Article and comments
        const articlePromise = api.get(articleUrl);

        const [articleResponse] = await Promise.all([
          articlePromise,
        ]);

        const fetchedArticle = articleResponse.data;
        setArticle(fetchedArticle);


        // 2. Fetch Author using author_id from the fetched article
        if (fetchedArticle && fetchedArticle.author_id) {
          const authorResponse = await api.get(`/users/${fetchedArticle.author_id}`);
          setAuthor(authorResponse.data);
        } else {
          setError("Author information is missing for this article.");
        }

      } catch (err) {
        console.error("Failed to fetch article or author:", err);
        if (err.response && err.response.status === 404) {
          setError("Article not found.");
        } else {
          setError("Could not load content. Please try again later.");
        }
        setArticle(null); // Clear data on error
        setAuthor(null);

      } finally {
        setLoading(false);
      }
    };

    if (articleId) {
      fetchArticleAndAuthor();
    } else {
      setLoading(false);
      setError("No article selected.");
    }



  }, [articleId]);




  useEffect(() => {
    const fetchOtherArticles = async () => {
      if (author && author.id) {
        try {
          const otherArticleRes = await api.get("/posts", {
            params: {
              author_id: author.id,
              page: 1,
              page_size: 10
            }
          });

          setOtherArticles(otherArticleRes.data);

        } catch (err) {
          console.error("Failed to fetch other articles by the author:", err);

        }
      } else if (author && Object.keys(author).length === 0) {
        setOtherArticles([]);
      }
    };

    fetchOtherArticles();
  }, [author]);




  const handleDelete = () => {
    setModalText('Are you sure you want to delete this article?')
    setShowModal(true)

  }




  const cancelDelete = () => {
    setShowModal(false)
    setModalText('')
  }



  const confirmDelete = async () => {

    try {
      setModalText('deleting...')

      await api.delete(`/posts/${articleId}`);

      alert("article deleted successfuly!")
      navigate('/profile')

    } catch (err) {
      console.error("Failed to deleted the article:", err)
      alert("Fialed to delete the article.")
      setShowModal(false)
      setModalText('')
    }

  }



  if (loading) {
    return <div>Loading article...</div>;
  }

  if (error) {
    return <div>{error}</div>;
  }

  if (!article) {
    return <div>No article data available.</div>;
  }


  const isOwner = user && user.id === author.id;
  const isAdmin = user && user.role === 'admin';


  const imageUrl = getImageUrl(article.image)

  return (
    <div className="article-page-container">
      <Nav />

      <header className="article-header-img-container"> {/* یک div wrapper برای هدر */}
        {imageUrl && (
          <img
            src={imageUrl}
            alt={article.title || 'Article Cover Image'}

            className="article-header-actual-image"
          />
        )}
        <div className="article-header-overlay">
          <h1 className="article-title">{article.title}</h1>
          <div className="article-date">
            {format(new Date(article.created_at), 'yyyy-MM-dd')}
          </div>
        </div>
      </header>


      {/* 

      <header className="article-header" style={{ backgroundImage: imageUrl ? `url(${imageUrl})`: "none" }}>
        <div className="article-header-overlay">
          <h1 className="article-title">{article.title}</h1>

            <div className="article-date">
              {format(new Date(article.created_at), 'yyyy-MM-dd')} 
            </div>
        </div>
      </header>
 */}


      <main className="article-content-section">
        <div className="article-body" dangerouslySetInnerHTML={{ __html: article.content }} />

        {/* buttons for responsive mode */}
        {(isOwner || isAdmin) && (
          <div className="edit-button-container-responsive"> {/* Wrapper for styling */}

            {isOwner && (
              <Link className="edit-button-final" to={`/articles/edit-article/${article.id}`}> {/* New class name */}
                Edit article
              </Link>
            )}

            <button className='delete-article-display-page' onClick={handleDelete}>Delete article</button>
          </div>
        )}



        <aside className="article-sidebar">
          {/* Author Spotlight Card */}
          <div className="author-spotlight-card-article-page">
            <UserProfileImage
              user={author}
              imageClass="author-profile-spotlight-image-article"
            />
            <h3 className="author-name-article-page">{article.author.username}</h3>
            <p className="author-bio-article-page">{article?.author?.bio ? article.author.bio : BASE_BIO_TEXT}</p>
            <Link className="author-link-article-page" to={`/authors/${article.author.id}/profile`}>View Profile →</Link>
          </div>


          {/* Other Articles by the Author */}
          {OtherArticles.length > 0 && <OtherArticles articles={otherArticles} />}

          {/* categories */}

          <div className='article-display-categories-container'>
            <h3>Categories</h3>
            <div className='article-display-categories-box'>

              {article?.categories.length > 0 ? (
                article.categories.map((cat) => <span key={cat.id}>{cat.name}</span>)

              ) :(
                 <p>No category added!</p>
              )}

            </div>
          </div>


        </aside>
      </main>

      {/* ---  Edit Button --- */}
      {(isOwner || isAdmin) && (
        <div className="edit-button-container"> {/* Wrapper for styling */}

          {isOwner && (
            <Link className="edit-button-final" to={`/articles/edit-article/${article.id}`}> {/* New class name */}
              Edit article
            </Link>
          )}

          <button className='delete-article-display-page' onClick={handleDelete}>Delete article</button>
        </div>
      )}

      <Comments articleId={articleId} user={user} />

      {showModal && (
        <ConfirmationModal
          onConfirm={confirmDelete}
          onCancel={cancelDelete}
          mainText={modalText}
          confirmText={"confirm"}
          cancelText={"cancel"}
        />

      )}

      <Footer />
    </div>
  );
}

export default ArticleDisplayPage;

