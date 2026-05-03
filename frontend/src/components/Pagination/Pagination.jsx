import './pagination.css'; 





function Pagination({ currentPage, totalPages, onPageChange }) {


    const generatePageNumbers = () => {
        const total = totalPages;
        const current = currentPage;

        // اگر تعداد صفحات کمتر یا مساوی 5 باشد، همه را نمایش بده
        if (total <= 5) {
            return [...Array(total).keys()].map(i => i + 1);
        }

        // اگر در ابتدای صفحات باشیم
        if (current <= 3) {
            return [1, 2, 3, 4, "...", total];
        }

        // اگر در انتهای صفحات باشیم
        if (current >= total - 2) {
            return [1, "...", total - 3, total - 2, total - 1, total];
        }

        // اگر در وسط صفحات باشیم
        return [1, "...", current, current + 1,current + 2 ,"...", total];
    };

    if (totalPages <= 1) {
        return null;
    }


    const handlePageClick = (pageNumber) => {
        onPageChange(pageNumber);
    };

    const handleNextPage = () => {
        if (currentPage < totalPages) {
            onPageChange(currentPage + 1);
        }
    };

    const handlePrevPage = () => {
        if (currentPage > 1) {
            onPageChange(currentPage - 1);
        }
    };

    return (
        <div className="pagination">
            <button onClick={handlePrevPage} disabled={currentPage === 1}>
                &#10094; 
            </button>

            <span> page {currentPage} of {totalPages} </span>

            {generatePageNumbers().map((item, index) => (
                item === "..." ? (
                    <span key={`dots-${index}`} className="dots">...</span>
                ) : (
                    <button
                        key={item}
                        onClick={() => handlePageClick(item)}
                        className={currentPage === item ? "active" : ""}
                    >
                        {item}
                    </button>
                )
            ))}

            <button onClick={handleNextPage} disabled={currentPage === totalPages}>
                &#10095;
            </button>
        </div>
    );
}

export default Pagination;


