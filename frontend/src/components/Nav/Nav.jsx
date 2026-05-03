import { Link, useNavigate  } from "react-router-dom";
import "./nav.css"
import { useAuth } from "../../context/useAuth";
import { useState, useRef ,useEffect } from "react";
import SearchSuggestions from "./SearchSuggestions";
import api from "../../api/axios";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faSearch } from "@fortawesome/free-solid-svg-icons";




export default function Nav() {

    const { user } = useAuth()
    const [searchTerm, setSearchTerm] = useState("");
    const [suggestions, setSuggestions] = useState([]); 
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const searchContainerRef = useRef(null);



    

    const fetchSuggestions = async (query) => {
        setLoading(true);
        try {
  
            const response = await api.get('posts/search', {
                params: {
                    query: query,
                    limit: 5 
                    // pagination
                }
            });

            return response.data.items || response.data; 
        } catch (error) {
            console.error("Error fetching suggestions:", error);
            return []; 
        } finally {
            setLoading(false);
        }
    };


    const handleSearchChange = (e) => {
        const value = e.target.value;
        setSearchTerm(value);

        if (value.trim().length > 2) {
            fetchSuggestions(value).then(data => {
                setSuggestions(data);
            });
        } else {
            setSuggestions([]);
        }
    };


    const handleSearch = () => {
        if (!searchTerm.trim()) return;
        navigate(`/articles/search?query=${encodeURIComponent(searchTerm)}`);
        setSuggestions([]);
        setSearchTerm("");
    };


    const handleKeyDown = (e) => {
        if (e.key === "Enter") {
            handleSearch();
        }
    };



    useEffect(() => {
        const handleClickOutside = (event) => {
            if (searchContainerRef.current && !searchContainerRef.current.contains(event.target)) {
                setSuggestions([]); 
            }
        };

        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, []);




    return (
        <div className="nav_main_container">

            <div className="nav_left_side">
                <h1><Link to="/">Inkflow</Link></h1>
            </div>

            <div className="nav_right_side">

                <div className="search-container" ref={searchContainerRef}>
                    <input
                        type="text"
                        placeholder="Search articles..."
                        className="nav_search_input"
                        value={searchTerm} 
                        onChange={handleSearchChange}
                        onKeyDown={handleKeyDown} 
                    />
                    {/* <button className="nav_search_button" onClick={handleSearch}> 
                    <FaSearch />
                     </button>  */}


                    {/* search suggestions */}

                    {loading && <div className="search-loading">Loading...</div>}
                    {!loading && suggestions.length > 0 && (
                        <SearchSuggestions suggestions={suggestions} />
                    )}

                    <button className="nav_search_button" onClick={handleSearch}>
                       <FontAwesomeIcon icon={faSearch} />
                    </button>
                </div>

                <Link to="/" className="nav_links">Home</Link>
                <Link to="/articles" className="nav_links">Articles</Link>
                <Link to="/authors" className="nav_links">Authors</Link>

                {(user && user.role === 'admin') && <Link to="/admin-dashboard" className="nav_links">Admin Dashboard</Link>}

                {user ? <Link to="/profile" className="nav_links">Profile</Link> : <Link to="/login" className="nav_links">Login</Link>}
            </div>

        </div>
    )

}

