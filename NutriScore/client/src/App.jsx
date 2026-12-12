import { BrowserRouter, Routes, Route } from "react-router-dom";

// Match the actual filename exactly (important on Linux/Vercel).
import Home from "./pages/home.jsx";
import FoodSearch from "./pages/foodsearch.jsx";
import CalorieTracker from "./pages/calorieTracker.jsx";
import FoodDetails from "./pages/FoodDetails.jsx";
import HealthierAlternatives from "./pages/HealthierAlternatives.jsx";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/food-search" element={<FoodSearch />} />
        <Route path="/calorie-tracker" element={<CalorieTracker />} />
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
