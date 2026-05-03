import { Link } from "react-router-dom"
import { format } from 'date-fns';



export default function ArticleCard(props){


    // const firstTwoParagraphs = (html) => {
    //     const parts = html.split("</p>");
    //     return parts.slice(0, 2).join("</p>") + "</p>";
    // };

    const plainText = (html) => {
        const div = document.createElement("div");
        div.innerHTML = html;
        return div.textContent || div.innerText || "";
    };

    const shortText = (html, limit = 100) => {
        const text = plainText(html);
        return text.length > limit ? text.slice(0, limit) + "..." : text;
    };

    const imageUrl = props.image
  ? `http://localhost:8000/${props.image}`
  : "/default.jpg"; 



    return(

        <div className="articles-article-card" key={props.id}>

                {(props.isOwnArticle || props.isAdmin) && (
                <button onClick={props.onDelete} className="delete-article-card-button" >
                    Delete
                </button>
            )}

              <img src={imageUrl} alt={props.title} className="articles-article-card-image" />
              <div className="articles-article-card-content">
                <h3 className="articles-article-card-title">{props.title}</h3>
                <p className="articles-article-card-excerpt">{shortText(props.content, 200)}</p>
                <div className="articles-article-card-meta">
                  <span className="articles-article-card-author">{props.authorName}</span> |
                  <span className="articles-article-card-date">{format(new Date(props.date), 'yyyy-MM-dd')}</span>
                </div>
                <Link className="articles-article-card-readmore" to={`/articles/${props.id}`}>Read More →</Link>
              </div>
        </div>

    )


}