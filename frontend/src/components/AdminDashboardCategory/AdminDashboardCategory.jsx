import { useRef, useState, useEffect } from "react";
import "./CategoryCards.css";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faChevronLeft, faChevronRight, faTrash, faPlus  } from "@fortawesome/free-solid-svg-icons";
import AddCategoryModal from "./AddCategoryModal";
import api from "../../api/axios";
import ConfirmationModal from "../ConfirmationModal/ConfirmationModal";





const AdminDashboardCategory = ({ data }) => {


  const [categories , setCategories]  = useState (data)

  const [showModal, setShowModal] = useState(false)
  const [deleteModal, setDeleteModal] = useState(false)
  const [categoryToDelete, setCategoryToDelete] = useState(null)


  const scrollRef = useRef(null);
  const [showLeftArrow, setShowLeftArrow] = useState(false);
  const [showRightArrow, setShowRightArrow] = useState(false);

  const checkArrows = () => {
    const container = scrollRef.current;
    if (!container) return;

    const { scrollLeft, scrollWidth, clientWidth } = container;

    setShowLeftArrow(scrollLeft > 0);
    setShowRightArrow(scrollLeft + clientWidth < scrollWidth - 1);
  };

  useEffect(() => {
    checkArrows();

    const container = scrollRef.current;
    if (!container) return;

    container.addEventListener("scroll", checkArrows);
    window.addEventListener("resize", checkArrows);

    return () => {
      container.removeEventListener("scroll", checkArrows);
      window.removeEventListener("resize", checkArrows);
    };
  }, [categories]);

  const scroll = (direction) => {
    const container = scrollRef.current;
    if (!container) return;

    const card = container.querySelector(".category-card");
    if (!card) return;

    const cardWidth = card.offsetWidth;
    const gap = 16; 
    const scrollAmount = (cardWidth + gap) * 2;

    container.scrollBy({
      left: direction === "left" ? -scrollAmount : scrollAmount,
      behavior: "smooth",
    });
  };



  const addCategory = async (name , slug)=>{

    try{

      const res = await api.post("/admin/create-category" ,{
        name: name,
        slug: slug
      })

      setCategories(prevCategories => [...prevCategories, res.data])

      setShowModal(false)
      alert("category added successfuliy.")

    } catch(err){
      console.error("Falied to add category:", err)
      alert("falied to add category")
    }

  }



  const confirmDelete = async ()=>{

    try{
      api.delete( `/admin/delete-category/${categoryToDelete}`)

      setCategories(prevCategories =>
      prevCategories.filter(category => category.id !== categoryToDelete)
      );

      alert("Category deleted successfuly.")
      setDeleteModal(false)
      setCategoryToDelete(null)
    } catch(err){
      console.error("Failed to delete category", err)
      alert("Failed to deleted category.")
    }

  }




  const cancelAddCategory = ()=>{
    setShowModal(false)
  }


  const handledelete = (categoryId)=>{
    setDeleteModal(true)
    setCategoryToDelete(categoryId)
  }

  const cancelDelet= ()=>{
    setDeleteModal(false)
    setCategoryToDelete(null)
  }

 

  return (
    <section className="category-section-for-admin">
      <div className="category-section-header">
        <h2>Categories</h2>
        <p>Manage article categories</p>
      </div>

      <div className="category-carousel-wrapper">
        {showLeftArrow && (
          <button
            className="category-arrow category-arrow-left"
            onClick={() => scroll("left")}
            aria-label="Scroll left"
          >
            <FontAwesomeIcon icon={faChevronLeft} />
          </button>
        )}

        <div className="category-carousel" ref={scrollRef}>
          {categories && categories.map((category) => (
            <div className="category-card" key={category.id}>
              <div className="category-card-content">
                <h3 className="category-name">{category.name}</h3>
                <span className="category-count">
                  {category.posts_count} articles
                </span>
              </div>

              <button
                className="category-delete-btn"
                onClick={()=>handledelete(category.id)}
                title="Delete category"
              >
                <FontAwesomeIcon icon={faTrash} />
              </button>
            </div>
          ))}
        </div>

        {showRightArrow && (
          <button
            className="category-arrow category-arrow-right"
            onClick={() => scroll("right")}
            aria-label="Scroll right"
          >
            
            <FontAwesomeIcon icon={faChevronRight} /> 
          </button>
        )}
      </div>


        <div className="add-category-btn-box-admin">
            
            <button onClick={()=> setShowModal(true)}>
              <FontAwesomeIcon icon={faPlus} />
              Add a new category
            </button>
        </div>


        {deleteModal && 
        <ConfirmationModal
        onConfirm={confirmDelete}
          onCancel={cancelDelet}
          mainText='Are you sure you want to delete this category permanetly?'
          confirmText= 'Confirm'
          cancelText= 'Cancel'
        />}

        {showModal && <AddCategoryModal oncancel={cancelAddCategory} addCategory={addCategory} />}
        
    </section>
  );
};

export default AdminDashboardCategory;
