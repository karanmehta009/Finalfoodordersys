import { useLocation } from "react-router-dom";
import Navbar from "../components/Navbar";
import AppRoutes from "../routes/AppRoutes";
import Footer from "../components/Footer";

function App() {
  const location = useLocation();

  // Hide Navbar on these routes
  const noNavbarPaths = ["/admin/login", "/login", "/register"];
  const hideNavbar = noNavbarPaths.includes(location.pathname);

  // Hide Footer on these routes
  const noFooterPaths = ["/admin/login", "/login", "/register"];
  const hideFooter = noFooterPaths.includes(location.pathname);

  return (
    <div>
      {!hideNavbar && <Navbar />}

      <AppRoutes />

      {!hideFooter && <Footer />}
    </div>
  );
}

export default App;