import { Outlet, ScrollRestoration } from "react-router-dom";
import Header from "./Header";
import Footer from "./Footer";

/** Shared by every page, so the header stays still while the page under it changes. */
const Layout = () => (
  <main className="relative">
    {/* New pages open at the top, Back returns to the same spot. Keep it above the page content. */}
    <ScrollRestoration />
    <Header />
    <Outlet />
    <Footer />
  </main>
);

export default Layout;
