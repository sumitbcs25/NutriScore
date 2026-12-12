import { BrowserRouter, Routes, Route } from "react-router-dom";

import Home from "./pages/Home.jsx";
import FoodSearch from "./pages/foodsearch.jsx";
import CalorieTracker from "./pages/calorieTracker.jsx";
import FoodDetails from "./pages/FoodDetails.jsx";
import HealthierAlternatives from "./pages/HealthierAlternatives.jsx";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Existing pages are preserved */}
        <Route path="/" element={<Home />} />
        <Route path="/food-search" element={<FoodSearch />} />
        <Route path="/calorie-tracker" element={<CalorieTracker />} />

        {/* New nutrition and healthier-alternative pages */}
        <Route path="/food-details/:foodName" element={<FoodDetails />} />
        <Route
          path="/healthier-alternatives/:foodName"
          element={<HealthierAlternatives />}
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
