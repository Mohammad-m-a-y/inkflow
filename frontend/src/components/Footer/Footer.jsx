import "./footer.css";
import { Link } from "react-router-dom";




function Footer() {
  return (
    <footer className="footer-container">
      <div className="footer-top">

        {/* Logo */}
        <div className="footer-logo">
          <h2 className="footer-title">Inkflow</h2>
          <p className="footer-tagline">
            Where ideas flow into stories.
          </p>
        </div>

        {/* Navigation links */}
        <div className="footer-link-box">
          <Link className="footer-links" to="/" >Home</Link>
          <Link className="footer-links" to="/articles" >Articles</Link>
          <Link className="footer-links" >Categories</Link>
          <Link className="footer-links" to="/about-us">About</Link>
          <Link className="footer-links">Contact</Link>
        </div>

        {/* Social media */}
        <div className="footer-social">
          <a href="#" className="social-icon">Twitter</a>
          <a href="#" className="social-icon">Instagram</a>
          <a href="#" className="social-icon">GitHub</a>
        </div>

      </div>

      {/* Copy */}
      <div className="footer-bottom">
        <p>© {new Date().getFullYear()} Inkflow. All rights reserved.</p>
      </div>
    </footer>
  );
}

export default Footer;