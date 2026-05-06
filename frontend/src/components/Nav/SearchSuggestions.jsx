import { Link } from "react-router-dom";



function SearchSuggestions({ suggestions}) {

  
 
  return (
    <div className="suggestions-dropdown">
      {suggestions.map((article) => (
        <Link
          to={`/articles/${article.id}`} 
          key={article.id}
          className="suggestion-item"
        >
          {article.title}
        </Link>
      ))}
    </div>
  );
}

export default SearchSuggestions;
