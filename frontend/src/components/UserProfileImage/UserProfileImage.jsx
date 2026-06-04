import defaultprofileimage from "../../assets/images/defaultprofileimage.png" 
import { getImageUrl } from "../../config/config";



const UserProfileImage = ({ user , imageClass }) => {

  const defaultProfilePic = defaultprofileimage;


  const profileImageUrl = user?.image
    ? getImageUrl(user.image)
    : defaultProfilePic;


  const handleImageError = (e) => {
    console.log("Failed to load:", e.target.src);
    e.target.src = defaultProfilePic; 
  };

  return (
    <img
      src={profileImageUrl}
      alt={user?.username ? `${user.username}'s profile picture` : 'User profile picture'}
      onError={handleImageError} 
      className={imageClass} 
    />
  );
};

export default UserProfileImage;



