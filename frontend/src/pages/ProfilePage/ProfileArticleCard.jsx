import { Link } from "react-router-dom";



export default function ProfileArticleCard(props){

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


    return(

        <div className="article-card">
          <h4>{props.title}</h4>

          {/* <div className="article-content" dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(firstTwoParagraphs(props.content))}}>
          </div> */}

          <p>{shortText(props.content, 200)}</p>

          <Link to={`/articles/${props.id}`} className="read-more">Read more →</Link>
        </div>


    )

}