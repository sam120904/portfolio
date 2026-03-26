import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import TechStack from "./components/TechStack";
import TrophyRoom from "./components/TrophyRoom";
import Projects from "./components/Projects";
import LearningLog from "./components/LearningLog";
import Certificates from "./components/Certificates";
import Footer from "./components/Footer";

export default function App() {
  return (
    <div className="min-h-screen">
      <Navbar />
      <Hero />
      <TechStack />
      <TrophyRoom />
      <Projects />
      <LearningLog />
      <Certificates />
      <Footer />
    </div>
  );
}
