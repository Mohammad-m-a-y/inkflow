import { useState } from "react"





export default function AddCategoryModal({oncancel , addCategory}){

    const [name , setName] = useState('')
    const [slug , setSlug] = useState('')


    const handleAddCAtegory = ()=>{
        addCategory(name,slug)
    }

    return(

        <div className="modal-overlay">

            <div className="category-modal-container">

                <div className="category-modal-input-box">
                    <input type="text" 
                    placeholder="category name" 
                    value={name}
                    onChange={(e) => setName(e.target.value)} 
                    />
                    <input type="text" 
                    placeholder="category slug"
                    value={slug}
                    onChange={(e) => setSlug(e.target.value)} 
                    />
                </div>

                <div className="category-modal-btn-box">
                    <button onClick={handleAddCAtegory}>Add Catergory</button>
                    <button onClick={oncancel}>Cancel</button>
                </div>

            </div>

        </div>

    )



}