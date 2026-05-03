import './home.css';
import Nav from "../../components/Nav/Nav"
import AboutSection from './AboutSection';
import HereSection from './HereSection';
import SpotLight from './SpotLight';
import Footer from '../../components/Footer/Footer';




function Home() {
  return (
    <div>

      <Nav />

      <HereSection />
     
      <AboutSection />

      <SpotLight />

      <Footer />


    </div>
  );
}

export default Home;
