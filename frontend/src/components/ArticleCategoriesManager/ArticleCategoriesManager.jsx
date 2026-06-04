import { useMemo, useState } from "react";
import "./ArticleCategoriesManager.css";





export default function ArticleCategoriesManager({
  allCategories,
  selectedCategories,
  setSelectedCategories,
}) {
  const [mode, setMode] = useState(null); // "add" | "remove" | null

  const availableToAdd = useMemo(() => {
    if(allCategories){
      
          return allCategories.filter(
      (cat) => !selectedCategories.some((selected) => selected.id === cat.id)
    );

    }

  }, [allCategories, selectedCategories]);

  const availableToRemove = useMemo(() => {
    return selectedCategories;
  }, [selectedCategories]);

  const handleAddCategory = (category) => {
    setSelectedCategories((prev) => [...prev, category]);
  };

  const handleRemoveCategory = (categoryId) => {
    setSelectedCategories((prev) =>
      prev.filter((cat) => cat.id !== categoryId)
    );
  };

  const categoriesToShow = mode === "add" ? availableToAdd : mode === "remove" ? availableToRemove : [];

  return (
    <div className="category-manager">
      <label className="form-label">categories</label>

      <div className="selected-categories">
        {selectedCategories.length > 0 ? (
          selectedCategories.map((cat) => (
            <span key={cat.id} className="category-badge">
              {cat.name}
            </span>
          ))
        ) : (
          <p className="empty-text">No category selected yet</p>
        )}
      </div>

      <div className="category-actions">
        <button
          type="button"
          className={`category-action-btn ${mode === "add" ? "active" : ""}`}
          onClick={() => setMode("add")}
        >
          Add Category
        </button>

        <button
          type="button"
          className={`category-action-btn ${mode === "remove" ? "active" : ""}`}
          onClick={() => setMode("remove")}
        >
          Remove Category
        </button>
      </div>

      {mode && (
        <div className="category-list-box">
          <p className="category-list-title">
            {mode === "add"
              ? "Categories you can add"
              : "Categories you can remove"}
          </p>

          {categoriesToShow.length === 0 ? (
            <p className="empty-text">
              {mode === "add"
                ? "There is no category left to add."
                : "There is no category to remove."}
            </p>
          ) : (
            <div className="category-list">
              {categoriesToShow.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  className={mode === "add" ? "category-item add" : "category-item remove"}
                  onClick={() =>
                    mode === "add"
                      ? handleAddCategory(cat)
                      : handleRemoveCategory(cat.id)
                  }
                >
                  {cat.name}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
