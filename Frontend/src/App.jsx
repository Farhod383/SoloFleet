import { BrowserRouter, Routes, Route } from "react-router-dom";
import Campaigns from "./pages/Campaigns";
import Form from "./pages/Form";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Campaigns />} />
        <Route path="/form/:slug" element={<Form />} />
      </Routes>
    </BrowserRouter>
  );
}