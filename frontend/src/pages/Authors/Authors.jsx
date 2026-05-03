import Nav from "../../components/Nav/Nav";
import Footer from "../../components/Footer/Footer";
import AuthorCard from "./AuthorCard";
import './Authors.css'; 
import { useEffect, useState } from "react";
import api from "../../api/axios";
import Pagination from "../../components/Pagination/Pagination";
import { useLocation } from 'react-router-dom';



function Authors() {

    const location = useLocation();
    const currentPath = location.pathname;

     const [authors, setAuthors] = useState(null);
     const [loading, setLoading] = useState(true);
     const [error, setError] = useState(null);

     const [currentPage, setCurrentPage] = useState(1)


     useEffect(()=>{

        const fetchAuthors = async(page = 1)=>{
            setAuthors(null)
            setLoading(true)
            setError(null)

            try{
                if(currentPath == '/authors'){

                    const res = await api.get('/users/paginated',{
                    params:{
                        page: page,
                        page_size: 12
                    }
                })
                    if (res) { setAuthors(res?.data) } else{ setAuthors([]) }

                } else if(currentPath == '/authors/suspended-authors') {
                    const res = await api.get('/users/paginated',{
                    params:{
                        page: page,
                        page_size: 12,
                        suspension: true
                    }
                })
                    if (res) { setAuthors(res?.data) } else{ setAuthors([]) }

                }


            } catch(err){
                setError("Failed to load the page please try again later.")
                console.error(err)
            } finally{
                setLoading(false)
            }
            
        }

        fetchAuthors(currentPage)

     },[currentPage, currentPath])



    

    if (loading) return <div>Loading authors...</div>;
    if (error) return <div>Error loading authors: {error}</div>;


    const handlePageChange = (pageNumber) => {
        setCurrentPage(pageNumber);
    };


    const authorItems = authors?.items || [];
    const totalPages = authors?.total_pages || 1;

    return (
        <div>
            <Nav />

            {/* Hero Section */}
            <section className="authors-hero">
                <div className="authors-hero-content">
                    <h1 className="authors-hero-title">{currentPath == '/authors/suspended-authors'? "Suspended Authors" : "Our Authors"}</h1>
                    <p className="authors-hero-subtitle">Meet our creative and talented authors and benefit from their knowledge.</p>
                </div>
            </section>

            {/* Authors List Section */}
            <section className="authors-list-section">
                <div className="authors-grid">
                    {/* Map over the fetched authors state */}
                    {( authorItems.length > 0) && (
                        authorItems.map(author => (
                            <AuthorCard key={author.id} author={author} />
                        ))
                    )}
                </div>

                    {!authorItems.length && (<div style={{textAlign:"center"}}>No author found.</div>)}

            </section>

            {/* pagination */}
            <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={handlePageChange} />

            <Footer />
        </div>
    );
}

export default Authors;