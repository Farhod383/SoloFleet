import { BrowserRouter, Routes, Route } from "react-router-dom";
import Campaigns from "./pages/Campaigns";
import CampaignDetail from "./pages/CampaignDetail";
import TokenForm from "./pages/TokenForm";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* Kampaniyalar ro'yxati */}
        <Route path="/" element={<Campaigns />} />

        {/* Kampaniya ichidagi submissions */}
        <Route path="/campaign/:slug" element={<CampaignDetail />} />

        {/* Driver application form */}
        <Route path="/t/:token" element={<TokenForm />} />

      </Routes>
    </BrowserRouter>
  );
}