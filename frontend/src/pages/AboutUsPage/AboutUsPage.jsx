import './aboutUs.css';
import Nav from '../../components/Nav/Nav';
import Footer from '../../components/Footer/Footer';




function AboutUs() {
  return (
    <div>
      <Nav />

      {/* بخش Hero */}
      <section className="about-us-hero">
        <div className="about-us-hero-content">
          <h1 className="about-us-hero-title">About Inkflow</h1>
          <p className="about-us-hero-subtitle">
            Where ideas meet inspiration, and stories find their voice.
          </p>
        </div>
        <div className="about-us-hero-image-container">
          {/* می‌تونید یک تصویر یا انیمیشن مرتبط با "درباره ما" قرار بدید */}
          <img src="/images/about-hero-illustration.svg" alt="About Inkflow Hero" className="about-us-hero-illustration" />
        </div>
      </section>

      {/* بخش معرفی (Mission & Vision) */}
      <section className="about-us-mission-vision">
        <div className="about-us-mission-content">
          <h2 className="about-us-section-title">Our Mission</h2>
          <p className="about-us-description">
            At Inkflow, we are dedicated to fostering a vibrant ecosystem for creative minds. Our mission is to empower individuals to share their unique perspectives, discover diverse narratives, and connect through the power of thoughtful content.
          </p>
        </div>
        <div className="about-us-vision-content">
          <h2 className="about-us-section-title">Our Vision</h2>
          <p className="about-us-description">
            We envision a world where every idea has the potential to flow freely, reaching and inspiring a global audience. Inkflow aims to be the go-to platform for meaningful reads and authentic self-expression.
          </p>
        </div>
      </section>

      {/* بخش تیم (مثال) */}
      <section className="about-us-team">
        <h2 className="about-us-section-title">Meet the Team</h2>
        <div className="about-us-team-cards">
          {/* مثال برای یک کارت عضو تیم */}
          <div className="about-us-team-card">
            <img src="/images/team-member-1.jpg" alt="Team Member 1" className="about-us-team-avatar" />
            <h3 className="about-us-team-name">Jane Doe</h3>
            <p className="about-us-team-role">Founder & CEO</p>
          </div>
          <div className="about-us-team-card">
            <img src="/images/team-member-2.jpg" alt="Team Member 2" className="about-us-team-avatar" />
            <h3 className="about-us-team-name">John Smith</h3>
            <p className="about-us-team-role">Lead Developer</p>
          </div>
          {/* ... اعضای بیشتر */}
        </div>
      </section>

      <Footer />
    </div>
  );
}

export default AboutUs;
