import { BrowserRouter, Routes, Route } from "react-router-dom";
import Campaigns from "./pages/Campaigns";
import CampaignDetail from "./pages/CampaignDetail";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Campaigns />} />
        <Route path="/campaign/:slug" element={<CampaignDetail />} />
      </Routes>
    </BrowserRouter>
  );
}