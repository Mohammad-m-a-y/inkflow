import { Link } from 'react-router-dom';
import './home.css';


export default function HereSection(){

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
                  {/* می‌تونید اینجا یه تصویر یا انیمیشن مرتبط قرار بدید */}
                  {/* مثلاً یه تصویر از قلم و جوهر یا جریان نور */}
                  <img  alt="Inkflow Hero" className="hero-illustration" />
                </div>
              </section>
        
    )

}

