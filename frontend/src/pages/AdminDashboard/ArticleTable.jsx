import { format } from 'date-fns';
import { Link } from 'react-router-dom';



export default function ArticleTable({ articlesData }) {

    if (articlesData?.total == 0) {
        return (
            <div>No articles published.</div>
        )
    }




    return (
        <section className="articles-section">
            <h2>Recent Articles</h2>
            <table className="articles-table">
                <thead>
                    <tr>
                        <th>Title</th>
                        <th>Author</th>
                        {/* <th>Status</th> */}
                        <th>Date</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {articlesData?.items.map((a) => {
                        return(
                            <tr key={a.id}>
                                <td>{a.title}</td>
                                <td>{a.author.username}</td>
                                {/* <td className="status published">Published</td> */}
                                <td>{format(new Date(a.created_at), 'yyyy-MM-dd')}</td>
                                <td className='table-btn-box'>
                                    {/* <button className="btn-edit">Edit</button>
                                    <button className="btn-delete">Delete</button> */}

                                    <Link className='btn-delete' to={`/articles/${a.id}`}>View</Link>
                                </td>
                            </tr>

                        )

                    })}


                </tbody>
            </table>
        </section>
    )

}