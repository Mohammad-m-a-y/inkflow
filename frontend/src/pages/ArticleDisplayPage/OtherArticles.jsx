import { Link } from 'react-router-dom';



export default function OtherArticles({articles}){

    if (!articles) {
    return <div className="other-articles-loading">Loading...</div>;
  }

  if (articles.items.length === 0) {
  
    return <div className="other-articles-empty">No other articles by this author.</div>;
  }


    return(
    <div className="other-articles-section">
      <h3 className="other-articles-title">More by This Author</h3>
      <ul className="other-articles-list">
        {articles.items.map(a => (
          <li key={a.id} className="other-articles-list-item">
            <Link to={`/articles/${a.id}`} className="other-articles-link">{a.title}</Link>          
          </li>
        ))}
      </ul>
    </div>
    )


}