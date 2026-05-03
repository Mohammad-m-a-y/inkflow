import { useState, useRef, useEffect } from "react";
import "./EditProfileModal.css";
import defaultprofileimage from"../../assets/images/defaultprofileimage.png" 
import { getImageUrl } from "../../config/config";




function EditProfileModal({ user, onClose, onSave }) {


    const initialImage = user.image 
    ? getImageUrl(user.image)
    : defaultprofileimage;

  const [username, setUsername] = useState(user.username);
  const [image, setImage] = useState(null); 
  const [preview, setPreview] = useState(initialImage);
  const [removeImage, setRemoveImage] = useState(false);

  const fileRef = useRef();



   useEffect(() => {
    if (image instanceof File) {
      const reader = new FileReader();
      reader.onloadend = () => setPreview(reader.result);
      reader.readAsDataURL(image);
    }
  }, [image]);



 const handleImageChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setImage(file);
      setRemoveImage(false); 
    }
  };


  const handleRemoveImage = () => {
    setRemoveImage(true);
    setImage(null);
    setPreview(defaultprofileimage);
  };


  const handleSubmit = () => {
    onSave({ username, image, removeImage });
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <h3>Edit Profile</h3>

        <div className="edit-profile-image-container">

          <img src={preview} alt="Profile Preview" className="edit-profile-image"/>
          

          <div className="profile-image-btn-box">

            <button className="profile-image-upload-btn" onClick={() => fileRef.current.click()}>
              select image
            </button>

            <button className="delete-prof-image-btn" onClick={handleRemoveImage}>
                delete image
            </button>

          </div>
            
          <input
            ref={fileRef}
            type="file"
            style={{ display: "none" }}
            accept="image/*"
            onChange={handleImageChange}
          />
        </div>

        <input
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="username"
          className="edit-profile-username-input"
        />

        <div className="edit-modal-actions">
          <button onClick={handleSubmit} className="edit-profile-submit-btn">Submit</button>
          <button onClick={onClose} className="edit-profile-cancel-btn">Cancel</button>
        </div>
      </div>
    </div>
  );
}

export default EditProfileModal;
