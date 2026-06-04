import './articles.css';
import Nav from '../../components/Nav/Nav';
import Footer from '../../components/Footer/Footer';
import ArticleCard from './ArticleCard';
import api from "../../api/axios"
import { useEffect, useState, useCallback } from 'react';
import Pagination from '../../components/Pagination/Pagination';
import { useParams, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/useAuth';
import DateRangePicker from '../../components/DateRangePicker/DateRangePicker';
import CategoryFilter from '../../components/CategoryFilter/CategoryFilter';





function Articles() {

    const { authorId } = useParams();
    const [searchParams] = useSearchParams();
    const query = searchParams.get('query') || '';

    const [articlesData, setArticlesData] = useState();
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)
    const [currentPage, setCurrentPage] = useState(1)

    const [author, setAuthor] = useState(null);

    const { user, logout, loading: authLoading } = useAuth();

    const [selectedCategories, setSelectedCategories] = useState([]);
    const [categories, setCategories] = useState([])


    // for date filtering
    const [startDate, setStartDate] = useState(null);
    const [endDate, setEndDate] = useState(null);


const fetchArticles = useCallback(async (page = 1) => {
    setLoading(true);
    setError(null);
    try {

        const queryParams = new URLSearchParams();

        queryParams.append("page", page);
        queryParams.append("page_size", 12);

        if (startDate) {
            queryParams.append("start_date", startDate.toISOString());
        }

        if (endDate) {
            queryParams.append("end_date", endDate.toISOString());
        }

        // Correctly append each category ID
        if (selectedCategories.length > 0) {
            selectedCategories.forEach(cat => {
                queryParams.append("category_ids", cat.id);
            });
        }

        if (authorId) {
            queryParams.append("author_id", authorId);
        }

        let url = `/posts?${queryParams.toString()}`;
        let response;

        if (query) {

            const searchParams = new URLSearchParams();
            searchParams.append("query", query); 
            
            queryParams.forEach((value, key) => {
                if (!searchParams.has(key)) { 
                    searchParams.append(key, value);
                }
            });
            
            url = `/posts/search?${searchParams.toString()}`;
            
            response = await api.get(url); 

        } else {
            response = await api.get(url); 
        }

        setArticlesData(response?.data);

 
        if (authorId) {
            const authorRes = await api.get(`/users/${authorId}`);
            setAuthor(authorRes?.data);
        }

    } catch (err) {
        console.error("Failed to fetch articles:", err);
        if (err.response && err.response.status === 422) {
            setError("Validation error. Please check your filters or try again.");
        } else {
            setError("Failed to load articles. Please try again later.");
        }
    } finally {
        setLoading(false);
    }
}, [authorId, query, startDate, endDate, selectedCategories]);


    useEffect(() => {
        fetchArticles(currentPage);
    }, [currentPage, fetchArticles]);






    useEffect(() => {
        const fetchCategories = async () => {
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
        };

        fetchCategories();
    }, []);




    // Handle date change events

    const handleStartDateChange = (date) => {
        setStartDate(date);
        setCurrentPage(1);
    };


    const handleEndDateChange = (date) => {
        setEndDate(date);
        setCurrentPage(1);
    };




    const handleDeleteArticle = async (articleId) => {

        if (!user || !user.id || !articleId) {
            alert("You must be logged in to delete articles.");
            return;
        }

        const articleToDelete = articlesData?.items?.find(article => article.id === articleId);
        if (!articleToDelete) {
            setError("Article not found.");
            return;
        }

        const isAdmin = user.role === 'admin';
        const isOwnArticle = user.id === articleToDelete.author_id;

        if (!isAdmin && !isOwnArticle) {
            alert("You do not have permission to delete this article.");
            return;
        }




        // confirmation *** will be changed
        const confirmDelete = window.confirm("Are you sure you want to delete this article?");
        if (!confirmDelete) {
            return;
        }

        try {
            await api.delete(`/posts/${articleId}`);
            alert("Article deleted successfully!");

            // updating article list
            setArticlesData(prevData => {
                const updatedItems = prevData?.items?.filter(article => article.id !== articleId) || [];
                return {
                    ...prevData,
                    items: updatedItems
                };
            });

            // اگر آخرین مقاله صفحه حذف شد، به صفحه قبل برو
            const currentItems = articlesData?.items?.filter(article => article.id !== articleId) || [];
            if (currentItems.length === 0 && currentPage > 1 && articlesData?.total_pages > 1) {
                setCurrentPage(currentPage - 1);
            } else if (currentItems.length === 0 && articlesData?.total_pages === 1) {

                setArticlesData({ items: [], total_pages: 0, totalItems: 0 });
            }

        } catch (err) {
            console.error("Failed to delete article:", err);

            if (err.response && err.response.status === 403) {
                alert("You don't have permission to delete this article.");
                logout();
            } else {
                setError("Failed to delete article. Please try again later.");
            }
        }
    };




    const handlePageChange = (pageNumber) => {
        setCurrentPage(pageNumber);
    };




    if (authLoading || loading) { // منتظر هر دو loading شو
        return <div>Loading...</div>;
    }

    if (error) {
        return <div>{error}</div>;
    }

    const articles = articlesData?.items || [];
    const totalPages = articlesData?.total_pages || 1;

    let heroTitle = "Inkflow Articles";

    if (authorId) {
        heroTitle = `Articles by ${author?.username || 'Unknown Author'}`;
    }

    if (query && articlesData.items.length) {
        heroTitle = `Results For: ${query}`;
    }

    if (query && !articlesData.items.length) {
        heroTitle = `No Results for: ${query}`;
    }



    return (
        <div>
            <Nav />

            {/* Hero Section (Optional) */}
            <section className="articles-hero">
                <div className="articles-hero-content">
                    <h1 className="articles-hero-title">{heroTitle}</h1>
                    <p className="articles-hero-subtitle">
                        Discover insights, inspiration, and stories from our community.
                    </p>
                </div>
            </section>

            {/* Articles List Section */}
            <section className="articles-list-section">

                {/* date filter bar */}

                <div className='articles-filter-container'>
                    <DateRangePicker
                        startDate={startDate}
                        endDate={endDate}
                        onStartDateChange={handleStartDateChange}
                        onEndDateChange={handleEndDateChange}
                    />

                    {/* category filter */}

                    <CategoryFilter
                        selectedCategories={selectedCategories}
                        onCategoryChange={setSelectedCategories}
                        categories={categories.items}
                    />


                </div>





                {/* article cards */}
                <div className="articles-grid">
                    {(articles.length > 0) && (
                        articles.map(a => {

                            const isOwnArticle = user && user.id === a.author.id;
                            const isAdmin = user && user.role === 'admin';
                            return (
                                <ArticleCard
                                    key={a.id}
                                    id={a.id}
                                    title={a.title}
                                    content={a.content}
                                    author={a.author}
                                    date={a.created_at}
                                    authorName={a.author.username}
                                    image={a.image}
                                    isOwnArticle={isOwnArticle}
                                    isAdmin={isAdmin}
                                    onDelete={() => handleDeleteArticle(a.id)}
                                />
                            );
                        })
                    )}

                </div>

                {(articles.length === 0) && (<div style={{ textAlign: "center" }}>No article found.</div>)}

                {/* Pagination UI */}
                <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={handlePageChange} />

            </section>

            <Footer />
        </div>
    )
}

export default Articles;
