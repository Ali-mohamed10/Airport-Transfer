import { Outlet } from "react-router-dom";
import Navbar from "./Navbar";
import Footer from "./Footer";
import WhatsAppButton from "../components/WhatsAppButton";

export default function Layout() {
  return (
    <>
      <Navbar />
      <main className="min-h-[calc(100dvh-64px)]">
        <Outlet />
      </main>
      <Footer />
      <WhatsAppButton />
    </>
  );
}
