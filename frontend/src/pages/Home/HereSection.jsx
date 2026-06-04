import { Link } from 'react-router-dom';
import './home.css';
import homepageheresection  from "../../assets/images/homepageheresection.svg" 


export default function HereSection(){

    const image = homepageheresection;

    return(
              
              <section className="hero-section">
                <div className="hero-content">
                  <h1 className="hero-title">flow of ideas in Inkflow</h1>
                  <p className="hero-subtitle">
                   a platform for readers and lean content enthusiasts
                    <br />
                   discover, write and inspire
                  </p>
                  <div className="hero-cta-buttons">
                    <Link className="btn btn-primary" to="/articles">
                     latest articles
                    </Link>
                    <Link className="btn btn-secondary" to="/about-us">
                     know more about us
                    </Link>
                  </div>
                </div>
                <div className="hero-image-container">

                  <img  alt="Inkflow Hero" className="hero-illustration" src={image} />
                </div>
              </section>
        
    )

}

