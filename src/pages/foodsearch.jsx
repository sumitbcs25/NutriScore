
import { useState, useEffect, useCallback } from "react";
import { Link, useSearchParams } from "react-router-dom";

import API from "../services/api";
import FoodPhoto from "../components/FoodPhoto";
import "./foodsearch.css";
import "./foodsearch.additions.css";

function FoodSearch() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [foodName, setFoodName] = useState("");
  const [food, setFood] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [portionSize, setPortionSize] = useState("100");

  // Search food using a supplied name
  const fetchFood = useCallback(async (name) => {
    if (!name || !name.trim()) {
      setError("Please enter a food name.");
      setFood(null);
      return;
    }

    try {
      setLoading(true);
      setError("");
      setFood(null);

      const response = await API.get("/foods/search", {
        params: { name: name.trim() }
      });

      const result = response.data.food;

      if (!result) {
        throw new Error("Food information was not returned.");
      }

      setFood(result);
      setFoodName(name);
      setPortionSize(String(result.typicalServingSize || 100));

    } catch (err) {
      console.error("Food search error:", err);

      setError(
        err.response?.data?.message ||
        err.message ||
        "Unable to find this food. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // Automatically search when arriving from the Calorie Tracker
  useEffect(() => {
    const nameFromUrl = searchParams.get("name");

    if (nameFromUrl) {
      setFoodName(nameFromUrl);
      fetchFood(nameFromUrl);
    }
  }, [searchParams, fetchFood]);

  const searchFood = async (e) => {
    if (e) e.preventDefault();

    await fetchFood(foodName);
  };

  const getRatingDescription = (rating) => {
    if (rating === null || rating === undefined) return "Rating unavailable";
    if (rating <= 1) return "Very Poor";
    if (rating <= 2) return "Poor";
    if (rating <= 3) return "Average";
    if (rating <= 4) return "Good";
    return "Excellent";
  };

  const getStars = (rating) => {
    if (rating === null || rating === undefined) {
      return <span className="fs-no-rating">Rating unavailable</span>;
    }

    return Array.from({ length: 5 }, (_, index) => {
      const fill = Math.min(Math.max(rating - index, 0), 1);

      return (
        <span className="fs-star" key={index}>
          <span
            className="fs-star-fill"
            style={{ width: `${fill * 100}%` }}
          >
            ★
          </span>

          <span className="fs-star-empty">★</span>
        </span>
      );
    });
  };

  const amount = Number(portionSize);
  const validPortion = Number.isFinite(amount) && amount > 0;

  const calculatePortionNutrition = (value) => {
    if (value === null || value === undefined || value === "") return null;

    const number = Number(value);

    if (!Number.isFinite(number) || !validPortion) return null;

    return (number * amount) / 100;
  };

  const nutrition = food ? {
    calories: calculatePortionNutrition(food.calories),
    protein: calculatePortionNutrition(food.protein),
    carbohydrates: calculatePortionNutrition(food.carbohydrates),
    fats: calculatePortionNutrition(food.fats),
    sugar: calculatePortionNutrition(food.sugar),
    addedSugar: calculatePortionNutrition(food.addedSugar),
    fibre: calculatePortionNutrition(food.fibre),
    saturatedFat: calculatePortionNutrition(food.saturatedFat),
    sodium: calculatePortionNutrition(food.sodium)
  } : null;

  const displayNutrition = (value, unit) => {
    if (value === null || value === undefined) return "Unknown";
    return `${Number(value).toFixed(1)} ${unit}`;
  };

  const formatRating = (rating) => {
    if (rating === null || rating === undefined) return "N/A";
    return Number(rating).toFixed(1);
  };

  const clearSearch = () => {
    setFood(null);
    setFoodName("");
    setError("");
    setPortionSize("100");

    // Remove the food name from the URL as well
    setSearchParams({});
  };

  return (
    <div className="fs-page">

      {/* NAVIGATION */}
      <nav className="fs-navbar">
        <Link to="/" className="fs-logo">🥗 NutriScore</Link>

        <div className="fs-nav-links">
          <Link to="/">Home</Link>
          <Link to="/food-search" className="fs-active-link">
            Search Food
          </Link>
          <Link to="/calorie-tracker">Calorie Tracker</Link>
        </div>
      </nav>

      {/* HERO SECTION */}
      <header className="fs-hero">
        <div className="fs-hero-content">
          <span className="fs-eyebrow">
            YOUR PERSONAL FOOD NUTRITION GUIDE
          </span>

          <h1>
            Understand what<span> you eat.</span>
          </h1>

          <p>
            Search for any food item and explore its nutritional information,
            health rating and portion-based values.
          </p>

          <form className="fs-search-box" onSubmit={searchFood}>
            <span className="fs-search-icon">🔍</span>

            <input
              type="text"
              placeholder="Search food... e.g. Masala Dosa"
              value={foodName}
              onChange={(e) => setFoodName(e.target.value)}
            />

            <button type="submit" disabled={loading}>
              {loading ? "Searching..." : "Search Food"}
            </button>
          </form>

          <div className="fs-search-hint">
            Try searching for Indian dishes, fruits, vegetables or other food items.
          </div>
        </div>
      </header>

      {error && (
        <div className="fs-status fs-error">
          <span>⚠️</span>
          <p>{error}</p>
        </div>
      )}

      {loading && (
        <div className="fs-loading">
          <div className="fs-spinner"></div>
          <p>Finding nutritional information...</p>
        </div>
      )}

      {food && !loading && (
        <main className="fs-results">

          <div className="fs-result-heading">
            <div>
              <span className="fs-eyebrow">SEARCH RESULT</span>

              <h2>{food.name}</h2>

              <p>
                {food.category || "Food item"}
                {food.foodType ? ` · ${food.foodType}` : ""}
              </p>
            </div>

            <button
              className="fs-clear-button"
              onClick={clearSearch}
              type="button"
            >
              ✕ Clear Search
            </button>
          </div>

          {/* FOOD PHOTOGRAPH */}
          <div className="fs-search-food-photo">
            <FoodPhoto
              name={food.name}
              alt={`Photo of ${food.name}`}
            />
          </div>

          {/* HEALTH RATING */}
          <section className="fs-rating-card">
            <div className="fs-rating-main">
              <div className="fs-rating-icon">🌿</div>

              <div>
                <span className="fs-section-label">
                  NUTRISCORE HEALTH RATING
                </span>

                <div className="fs-stars">
                  {getStars(food.healthRating)}
                </div>

                <p className="fs-rating-description">
                  {getRatingDescription(food.healthRating)}
                </p>
              </div>
            </div>

            <div className="fs-rating-score">
              <strong>{formatRating(food.healthRating)}</strong>
              <span>/ 5</span>
            </div>
          </section>

          {/* DATA STATUS */}
          {(food.ratingStatus || food.confidence) && (
            <div className="fs-data-status">

              {food.ratingStatus === "estimated" && (
                <p className="fs-warning">
                  ⚠️ This food contains AI-estimated nutritional information.
                </p>
              )}

              {food.ratingStatus === "provisional" && (
                <p className="fs-warning">
                  ⚠️ A reliable health rating could not be calculated from the available data.
                </p>
              )}

              {food.confidence && (
                <p className="fs-confidence">
                  Data confidence: <strong>{food.confidence}</strong>
                </p>
              )}

            </div>
          )}

          {/* NUTRITION OVERVIEW */}
          <section className="fs-section">
            <div className="fs-section-heading">
              <div>
                <span className="fs-eyebrow">NUTRITION OVERVIEW</span>

                <h2>Nutrition Breakdown</h2>

                <p>
                  Explore the nutritional composition of your selected food.
                </p>
              </div>

              <span className="fs-per-100">Values per 100 g</span>
            </div>

            <div className="fs-nutrition-grid">

              <div className="fs-nutrition-card fs-calorie-card">
                <span className="fs-nutrition-icon">🔥</span>
                <span>Calories</span>
                <strong>{displayNutrition(food.calories, "kcal")}</strong>
                <small>Energy</small>
              </div>

              <div className="fs-nutrition-card">
                <span className="fs-nutrition-icon">💪</span>
                <span>Protein</span>
                <strong>{displayNutrition(food.protein, "g")}</strong>
                <small>Muscle support</small>
              </div>

              <div className="fs-nutrition-card">
                <span className="fs-nutrition-icon">🌾</span>
                <span>Carbohydrates</span>
                <strong>{displayNutrition(food.carbohydrates, "g")}</strong>
                <small>Energy source</small>
              </div>

              <div className="fs-nutrition-card">
                <span className="fs-nutrition-icon">🥑</span>
                <span>Fats</span>
                <strong>{displayNutrition(food.fats, "g")}</strong>
                <small>Dietary fat</small>
              </div>

            </div>
          </section>

          {/* PORTION CALCULATOR */}
          <section className="fs-portion-section">

            <div className="fs-portion-info">
              <span className="fs-eyebrow">
                PERSONALIZED NUTRITION
              </span>

              <h2>Portion Calculator</h2>

              <p>
                Adjust the quantity to calculate how much nutrition you consume.
              </p>

              <label htmlFor="fs-portion-input">
                Select food quantity (grams)
              </label>

              <div className="fs-portion-input">

                <button
                  type="button"
                  onClick={() =>
                    setPortionSize(
                      String(Math.max(1, (validPortion ? amount : 100) - 10))
                    )
                  }
                >
                  −
                </button>

                <input
                  id="fs-portion-input"
                  type="number"
                  min="1"
                  max="10000"
                  value={portionSize}
                  onChange={(e) => setPortionSize(e.target.value)}
                />

                <button
                  type="button"
                  onClick={() =>
                    setPortionSize(
                      String(Math.min(10000, (validPortion ? amount : 100) + 10))
                    )
                  }
                >
                  +
                </button>

                <span>grams</span>
              </div>
            </div>

            <div className="fs-portion-result">
              <span>
                Nutrition for {validPortion ? amount : "—"} g
              </span>

              <strong>
                {nutrition?.calories == null
                  ? "Unknown"
                  : `${nutrition.calories.toFixed(1)} kcal`}
              </strong>

              <div className="fs-portion-macros">

                <div>
                  <span>Protein</span>
                  <strong>
                    {displayNutrition(nutrition?.protein, "g")}
                  </strong>
                </div>

                <div>
                  <span>Carbs</span>
                  <strong>
                    {displayNutrition(nutrition?.carbohydrates, "g")}
                  </strong>
                </div>

                <div>
                  <span>Fats</span>
                  <strong>
                    {displayNutrition(nutrition?.fats, "g")}
                  </strong>
                </div>

              </div>
            </div>

          </section>

          {/* ACTION CARDS */}
          <section className="fs-action-section">

            <div className="fs-action-card">
              <div className="fs-action-icon">📊</div>

              <div className="fs-action-content">
                <h3>Explore Complete Nutrition</h3>

                <p>
                  View all nutritional values, interactive charts, portion
                  calculations and detailed food insights.
                </p>

                <Link
                  to={`/food-details/${encodeURIComponent(food.name)}`}
                  className="fs-action-link"
                >
                  View Detailed Nutrition <span>→</span>
                </Link>
              </div>
            </div>

            <div className="fs-action-card fs-alternative-action">
              <div className="fs-action-icon">🌱</div>

              <div className="fs-action-content">
                <h3>Find a Healthier Alternative</h3>

                <p>
                  Compare this food with a suggested alternative and explore
                  its nutritional values.
                </p>

                <Link
                  to={`/healthier-alternatives/${encodeURIComponent(food.name)}`}
                  className="fs-action-link"
                >
                  Explore Alternative <span>→</span>
                </Link>
              </div>
            </div>

            <div className="fs-action-card fs-tracker-action">
              <div className="fs-action-icon">📅</div>

              <div className="fs-action-content">
                <h3>Track Your Food Intake</h3>

                <p>
                  Keep track of your meals and monitor your daily calorie intake.
                </p>

                <Link to="/calorie-tracker" className="fs-action-link">
                  Open Calorie Tracker <span>→</span>
                </Link>
              </div>
            </div>

          </section>

          {/* INFORMATION NOTE */}
          <section className="fs-info-note">
            <span>ℹ️</span>

            <p>
              Nutritional values are provided per 100 g. Estimated values may
              differ depending on ingredients, recipes and preparation methods.
              NutriScore ratings are intended for general nutritional awareness
              and are not medical advice.
            </p>
          </section>

        </main>
      )}

      {!food && !loading && !error && (
        <section className="fs-empty-state">
          <div className="fs-empty-icon">🥗</div>

          <h2>Start exploring your food</h2>

          <p>
            Search for a food item to discover its nutritional values and
            NutriScore rating.
          </p>
        </section>
      )}

      {/* FOOTER */}
      <footer className="fs-footer">
        <Link to="/">NutriScore</Link>
        <p>Eat Smart. Live Healthy.</p>
      </footer>

    </div>
  );
}

export default FoodSearch;
