import Contact from "../components/Contact";
import Home from "../components/Home";
import Method from "../components/Method";
import Projects from "../components/Projects";
import usePageTitle from "../hooks/usePageTitle";

// Home breve: presentazione, progetti in evidenza, metodo di lavoro e contatti
export default function HomePage() {
  usePageTitle();
  return (
    <>
      <Home />
      <Projects variant="home" />
      <Method variant="home" />
      <Contact />
    </>
  );
}
