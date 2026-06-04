import { useEffect, useState } from "react";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import "./create_article.css";
import Nav from "../../components/Nav/Nav";
import { useNavigate, useParams } from "react-router-dom";
import api from "../../api/axios";
import ConfirmationModal from "../../components/ConfirmationModal/ConfirmationModal";
import { getImageUrl } from "../../config/config";
import ArticleCategoriesManager from "../../components/ArticleCategoriesManager/ArticleCategoriesManager";





export default function CreateArticlePage() {

  const { articleId } = useParams();

  const [title, setTitle] = useState("");
  const [image, setImage] = useState(null);
  const [existingImage, setExistingImage] = useState(null);
  const [deleteImage, setDeleteImage] = useState(false)
  const [modal, setModal] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(true)

  const [selectedCategories, setSelectedCategories] = useState([]);
  const [categories, setCategories] = useState(null)

  const navigate = useNavigate()


  const editor = useEditor({
    extensions: [StarterKit],
    content: "",
    editable: true,
    editorProps: {
      attributes: {
        class: "editor-area",
      },
    },
  });





  useEffect(() => {
    const fetchArticleAndSetContent = async () => {
      if (articleId) {
        try {
          setError(null);
          setLoading(true);
          const articleResponse = await api.get(`/posts/${articleId}`);
          setTitle(articleResponse.data.title);

          if (editor && articleResponse.data.content) {

            editor.commands.setContent(articleResponse.data.content, false, { preserveWhitespace: true });

          }

          setSelectedCategories(articleResponse.data.categories)

          if (articleResponse.data.image) {
            setExistingImage(getImageUrl(articleResponse.data.image));

          } else {
            setExistingImage(null);
          }
          setImage(null);


        } catch (err) {
          setError("Failed to load the article. Please try again later.");
          console.error(err);
        } finally {
          setLoading(false);
        }
      } else {
        setLoading(false);
      }
    };

    fetchArticleAndSetContent();
  }, [articleId, editor]);


  useEffect(() => {

    const fetchCategories = async () => {

      if (categories === null && !error) {

        setLoading(true);
        setError(null);
        try {
          const response = await api.get("/posts/categories");
          setCategories(response.data);
        } catch (err) {
          console.error("Failed to fetch categories:", err);
          setError(err);
        } finally {
          setLoading(false);
        }
      }
    };

    fetchCategories();
  }, [categories, error]);




  useEffect(() => {
    if (!articleId && editor) {
      setTitle("");

    }
  }, [articleId, editor]);




  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImage(file);
      setExistingImage(null);
      setDeleteImage(false)
    }
    e.target.value = null;
  };



  const removeImage = () => {
    setImage(null);
    setExistingImage(null);

    setDeleteImage(true)

  };



  if (loading) {
    return <div>{loading}</div>
  }
  if (error) {
    return <div>{error}</div>
  }




  const submitHandler = (e) => {
    e.preventDefault();

    if (!title.trim()) {
      alert("Please enter a title for your article.");
      return;
    }


    if (!editor || editor.isDestroyed) {
      alert("Editor is not ready yet. Please try again in a moment.");
      return;
    }


    const articleContent = editor.getHTML();
    if (articleContent.trim() === "" || articleContent.trim() === "<p></p>") {
      alert("Article content cannot be empty.");
      return;
    }

    setModal(true);
  };





  const publishArticle = async () => {

    setIsSubmitting(true);
    try {
      const articleContent = editor.getHTML();

      const formData = new FormData();
      formData.append("title", title);
      formData.append("content", articleContent);

      const categoryIds = selectedCategories.map((cat) => cat.id);

      if (image) {
        formData.append("image", image);
      }

      if (articleId) {

        formData.append('remove_image', deleteImage)

        await api.put(`/posts/${articleId}`, formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });

        //  category request


        await api.put(`/posts/${articleId}/categories`, {
          category_ids: categoryIds
        })

        navigate(`/articles/${articleId}`);
        alert("Article updated successfully.");
      } else {

        categoryIds.forEach((id) => {
          formData.append("category_ids", id);
        });

        await api.post("/posts/create", formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });

        navigate('/profile');
        alert("Article published successfully.");

      }


      setModal(false);
    } catch (err) {
      console.error("Error submitting article:", err);

      let errorMessage = "An unexpected error occurred. Please try again later.";
      if (err.response) {
        errorMessage = err.response.data.message || err.response.statusText;
      } else if (err.request) {
        errorMessage = "Failed to submit article. No response from server. Please check your connection.";
      }
      alert(`Failed to ${articleId ? 'update' : 'publish'} article: ${errorMessage}`);
      setModal(false);

    } finally {
      setIsSubmitting(false);
    }

  };

  const cancelSubmit = () => {
    setModal(false)
  }

  let modalText = "are you sure of publishing this article?"
  if (articleId) {
    modalText = "are sure you want to apply the changes?"
  }
  if (isSubmitting) {
    modalText = "publishing..."
  }



  // ========================================

  return (

    <div>

      <Nav />


      <div className="card-container">
        <h1 className="page-title">{articleId ? "edit article" : "create article"}</h1>

        <form className="article-form" onSubmit={submitHandler}>

          <label className="form-label">title</label>
          <input
            className="title-input"
            type="text"
            placeholder="article title..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />

          <label className="form-label">content</label>

          <div className="editor-wrapper">
            <div className="toolbar">
              <button onClick={() => editor.chain().focus().toggleBold().run()}
                type="button"
                className={editor?.isActive("bold") ? "btn active" : "btn"}>
                <b>B</b>
              </button>

              <button onClick={() => editor.chain().focus().toggleItalic().run()}
                type="button"
                className={editor?.isActive("italic") ? "btn active" : "btn"}>
                <i>I</i>
              </button>

              <button
                onClick={() => editor.chain().focus().toggleUnderline().run()}
                type="button"
                className={editor.isActive("underline") ? "btn active" : "btn"}
                disabled={!editor.isEditable}
              >
                <u>U</u>
              </button>

              <button
                onClick={() =>
                  editor.chain().focus().toggleHeading({ level: 2 }).run()
                }
                type="button"
                className={editor?.isActive("heading", { level: 2 }) ? "btn active" : "btn"}>
                H2
              </button>

              <button
                type="button"
                onClick={() => editor.chain().focus().toggleBulletList().run()}
                className={editor?.isActive("bulletList") ? "btn active" : "btn"}>
                • list
              </button>
            </div>

            <EditorContent editor={editor} />
          </div>


          <ArticleCategoriesManager
            allCategories={categories?.items}
            selectedCategories={selectedCategories}
            setSelectedCategories={setSelectedCategories}
          />



          <label className="form-label">cover image</label>
          <div className="image-upload-wrapper">
            <input
              className="image-input"
              type="file"
              accept="image/*"
              onChange={handleImageChange}
            />

            {(image || existingImage) && (
              <div className="preview-wrapper">

                {image && (
                  <img
                    src={URL.createObjectURL(image)}
                    alt="preview"
                    className="preview-image"
                  />
                )}

                {existingImage && (
                  <img src={existingImage} alt="Article" className="preview-image" />
                )}

                <button className="remove-btn-image " onClick={removeImage}>
                  delete image
                </button>
              </div>
            )}


          </div>

          <button className="article-submit-btn" type="submit">
            {articleId ? "Edit" : "Publish"}
          </button>
        </form>
      </div>


      {/* submit modal */}
      {modal && (

        <ConfirmationModal
          onConfirm={publishArticle}
          onCancel={cancelSubmit}
          mainText={modalText}
          confirmText={"publish"}
          cancelText={"cancel"}
        />

      )}



    </div>

  );
}