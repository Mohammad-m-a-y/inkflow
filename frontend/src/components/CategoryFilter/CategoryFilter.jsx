import { useEffect, useRef, useState } from "react";
import "./CategoryFilter.css";

function CategoryFilter({ categories = [], selectedCategories = [], onCategoryChange }) {
    const [isOpen, setIsOpen] = useState(false);
    const containerRef = useRef(null);

    const [tempSelectedCategories, setTempSelectedCategories] = useState(selectedCategories);

    // Close dropdown when clicking outside
    useEffect(() => {
        function handleClickOutside(event) {
            if (containerRef.current && !containerRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        }

        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

 
    useEffect(() => {
        setTempSelectedCategories(selectedCategories);
    }, [selectedCategories]);

    const toggleCategory = (category) => {
        setTempSelectedCategories((prev) => {
            const exists = prev.some((item) => item.id === category.id);

            if (exists) {
                return prev.filter((item) => item.id !== category.id);
            }

            return [...prev, category];
        });
    };

    const clearCategories = () => {
        setTempSelectedCategories([]);
        onCategoryChange([]);
    };

    const applyFilters = () => {
        onCategoryChange(tempSelectedCategories);
        setIsOpen(false);
    };

    const formattedCategories = () => {
        if (!selectedCategories || selectedCategories.length === 0) {
            return "Filter Category";
        }

        if (selectedCategories.length === 1) {
            return selectedCategories[0].name;
        }

        return `${selectedCategories[0].name} +${selectedCategories.length - 1}`;
    };

    return (
        <div className="category-filter-container" ref={containerRef}>
            <button
                className="category-filter-trigger"
                onClick={() => setIsOpen((prev) => !prev)}
            >
                🏷️ {formattedCategories()}
            </button>

            <div className={`category-filter-dropdown ${isOpen ? "open" : ""}`}>
                <div className="category-fields">
                    {categories.map((category) => (
                        <label key={category.id} className="category-option">
                            <input
                                type="checkbox"
                                checked={tempSelectedCategories.some((item) => item.id === category.id)}
                                onChange={() => toggleCategory(category)}
                            />
                            <span>{category.name}</span>
                        </label>
                    ))}
                </div>

                <div className="category-actions">
                    <button className="clear-btn" onClick={clearCategories}>
                        Clear
                    </button>
                    <button className="apply-btn" onClick={applyFilters}>
                        Apply Filters
                    </button>
                </div>
            </div>
        </div>
    );
}

export default CategoryFilter;
