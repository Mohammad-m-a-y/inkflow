import { Link } from "react-router-dom";
import "./AdminDashboard.css";
import { useEffect, useState } from "react";
import ConfirmationModal from "../../components/ConfirmationModal/ConfirmationModal";
import { useAuth } from "../../context/useAuth";
import api from "../../api/axios";
import ArticleTable from "./ArticleTable";
import PasswordConfirmationModal from "../../components/ConfirmationModal/PasswordConfirmationModal";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBars } from "@fortawesome/free-solid-svg-icons";
import AdminDashboardCategory from "../../components/AdminDashboardCategory/AdminDashboardCategory";




const AdminDashboard = () => {

  const { logout } = useAuth();

  const [showModal, setShowModal] = useState(false);
  const [confirm, setConfirm] = useState(null);
  const [modalText, setModalText] = useState(null);
  const [articles, setArticles] = useState(null);
  const [suspendedAuthors, setSuspendedAuthors] = useState(0)
  const [categories, setCategories] = useState(null)

  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)

  const [showSuspension, setShowSuspension] = useState(false)
  const [showPasswordmodal, setShowPasswordmodal] = useState(false)


  const [isMenuOpen, setIsMenuOpen] = useState(false);


  useEffect(() => {

    const fetchArticles = async () => {
      setArticles(null)
      setError(null)
      setLoading(true)

      try {
        const response = await api.get("/posts", {
          params: {
            page: 1,
            page_size: 10
          }
        })

        if (response?.data) {
          setArticles(response.data)
        }


        const authorsRes = await api.get('/users/paginated', {
          params: {
            suspension: true
          }
        })

        if (authorsRes?.data?.total) {
          setSuspendedAuthors(authorsRes?.data?.total)
        }

      } catch (err) {
        console.error("Failed to fetch articles or authors:", err)
        setError(err)
      } finally {
        setLoading(false)
      }

    }

    fetchArticles()

  }, [])



   useEffect(() => {

    const fetchCategories = async () => {
      
      if (categories === null && !error) {

        setLoading(true);
        setError(null);
        try {
          const response = await api.get("/posts/categories");
          setCategories(response.data);  
        } catch (err) {
          console.error("Failed to fetch categories:", err);
          setError(err);
        } finally {
          setLoading(false);
        }
      }
    };

    fetchCategories();
  }, [categories, error]); 

  







  const handleLogout = () => {
    setModalText("are sure you want to logout?")
    setConfirm(() => logout)
    setShowModal(true)
  }



  const handleUnSuspendAll = () => {
    setModalText("are sure you want to unsuspend all suspended users?")
    setConfirm(() => removeAllSuspension)
    setShowModal(true)
  }


  const cancelModal = () => {
    setShowModal(false)
    setConfirm(null)
    setModalText(null)
  }




  // Effect for handling clicks outside the buttons
  useEffect(() => {
    const handleClickOutside = (event) => {
      const userManagementActions = document.querySelector('.user-management-actions');

      if (event.target.tagName === 'A' && event.target.textContent === 'Active Emergency Suspension') {
        return; // Do nothing if it's the suspension link
      }

      if (userManagementActions && !userManagementActions.contains(event.target)) {
        setShowSuspension(false);
      }
    };


    document.addEventListener('click', handleClickOutside);

    // Cleanup listener on component unmount
    return () => {
      document.removeEventListener('click', handleClickOutside);
    };
  }, []);


  const cancelSospension = () => {
    setShowPasswordmodal(false)
  }


  const handleSuspendAll = async (password) => {


    try {
      await api.patch('/admin/suspend-all', { password })

      alert('All users has been suspended successfuly!')
      cancelSospension(false)

    } catch (err) {

      if (err && err?.response?.status == 400) {
        alert('Invalid password!')
      } else {
        alert('Failed to suspend all users')
      }

      console.error("Failed to suspend all users:", err)

    }

  }



  const removeAllSuspension = async () => {

    try {
      api.patch('/admin/un-suspend-all')
      alert('All suspensions have been removed successfuly!')

    } catch (err) {
      console.error("Failed to remove suspension:", err)
      alert('Failed to remove suspension.')

    } finally {
      setShowModal(false)
      setConfirm(null)
      setModalText(null)
    }

  }




  const toggleMenu = () => {
    setIsMenuOpen(prev => !prev);
  };


  const closeMenu = () => {
    setIsMenuOpen(false);
  };



  const handleActiveEmergencySuspension = () => {
    setShowSuspension(true)
    setIsMenuOpen(false)

  }





  if (loading) {
    return <div>Loading...</div>
  }

  if (error) {
    return <div>{error}</div>
  }


  return (
    <div className="admin-dashboard">
      {/* Sidebar */}
      <aside className={`admin-sidebar ${isMenuOpen ? 'open-dashboard' : ''}`} >

        {/* for respomsive mode */}
        <button className="close-side-bar-icon" onClick={()=> setIsMenuOpen(false)}>
          &times;
        </button>

        <h2 className="sidebar-logo"><Link to='/'>Inkflow Admin</Link></h2>
        <nav className="sidebar-nav">
          <Link to="/profile" className="sidebar-link active">Profile</Link>
          <Link to="/articles">Articles</Link>
          <Link to="/authors">Authors</Link>
          <Link to='/authors/suspended-authors'>Suspended Authors</Link>
          <Link to='/admin/audit-logs'>Audit Logs</Link>
          <button onClick={handleLogout}>Logout</button>
          <Link onClick={handleActiveEmergencySuspension}>Active Emergency Suspension</Link>
        </nav>
      </aside>

      {/* menu fo responsive mode */}

      {isMenuOpen && <div className="menu-overlay" onClick={closeMenu}></div>}



      {/* Main content */}
      <main className="admin-main">
        <header className="admin-header">
          <h1>Welcome back, Admin!</h1>
          <div className="header-right">
            <button className="notif-btn">🔔</button>
            <img
              src="/images/admin-avatar.png"
              alt="Admin avatar"
              className="admin-avatar"
            />
          </div>

          {/* responsive mode menu */}

          <div className="dashboard-menu-icon" onClick={toggleMenu}>
            <FontAwesomeIcon icon={faBars} />
          </div>

        </header>

        {/* Stat cards */}
        <section className="stats-grid">
          <div className="stat-card">
            <h3>Total Articles</h3>
            <p>{articles?.total}</p>
          </div>
          <div className="stat-card">
            <h3>Total Views</h3>
            <p>48,920</p>
          </div>
          <div className="stat-card">
            <h3>Active Authors</h3>
            <p>12</p>
          </div>
          <div className="stat-card">
            <h3>Suspended Authors</h3>
            <p>{suspendedAuthors}</p>
          </div>
        </section>

        {/* Suspend/Unsuspend Buttons */}
        {showSuspension && (
          <section className="user-management-actions">
            <button className="btn-suspend-all" onClick={() => setShowPasswordmodal(true)}>Suspend All Users</button>
            <button className="btn-unsuspend-all" onClick={handleUnSuspendAll}>Unsuspend All Users</button>
          </section>
        )}


        {/* categories */}
        <AdminDashboardCategory data={categories?.items}/>



        {/* Article Table */}
        {articles && <ArticleTable articlesData={articles} />}


      </main>

      {/* confirmation modal */}
      {showModal && (
        <ConfirmationModal
          onConfirm={confirm}
          onCancel={cancelModal}
          mainText={modalText}
          confirmText={"confirm"}
          cancelText={"cancel"}

        />
      )}

      {/* confirmation modal for suspend all */}
      {showPasswordmodal && (
        <PasswordConfirmationModal
          title="Suspend all users"
          onClose={cancelSospension}
          onConfirm={handleSuspendAll}
        />
      )}


    </div>
  );
};

export default AdminDashboard;
