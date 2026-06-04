import './home.css';
import homepageaboutsection  from "../../assets/images/homepageaboutsection.png" 


export default function AboutSection(){
    const image = homepageaboutsection;

    return(
        
<section className="about-section">
  <div className="about-content">
    <h2 className="about-title">About Inkflow</h2>
    <p className="about-description">
      Inkflow is a creative space for writers, readers, and storytellers.  
      Our mission is to help ideas flow freely — whether you're exploring new perspectives 
      or sharing your own.
    </p>
    <p className="about-description">
      Dive into curated articles, follow your favorite writers, and become part of
      a community built around thoughtful, meaningful content.
    </p>
  </div>

  <div className="about-image-container">
    <img 
      src={image}
      alt="About Inkflow" 
      className="about-image"
    />
  </div>
</section>


    )

}