
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import AllDestinations from "./pages/AllDestinations";
import Chatbot from "./components/Chatbot";
import "./App.css";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/statiuni" element={<AllDestinations />} />
      </Routes>

      <Chatbot />
    </BrowserRouter>
  );
}
