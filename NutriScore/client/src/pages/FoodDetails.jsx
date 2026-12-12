import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip
} from "recharts";

import API from "../services/api";
import FoodPhoto from "../components/FoodPhoto";
import "./FoodDetails.css";
import "./FoodDetails.additions.css";

function FoodDetails() {
  const { foodName } = useParams();
  const navigate = useNavigate();

  const [food, setFood] = useState(null);
  const [quantity, setQuantity] = useState(100);
  const [unit, setUnit] = useState("g");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchFood = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await API.get("/foods/search", {
          params: { name: decodeURIComponent(foodName) }
        });

        const result = response.data.food || response.data.data || response.data;

        if (!result || !result.name) {
          throw new Error("Food information was not found.");
        }

        setFood(result);
        setQuantity(Number(result.typicalServingSize) || 100);
      } catch (err) {
        console.error("Food details error:", err);
        setError(
          err.response?.data?.message ||
          err.message ||
          "Unable to load food details."
        );
      } finally {
        setLoading(false);
      }
    };

    if (foodName) fetchFood();
  }, [foodName]);

  // Null, undefined and empty values remain unavailable; Number(null) is avoided.
  const nutrition = useMemo(() => {
    if (!food) return {};

    const fields = [
      "calories", "protein", "carbohydrates", "fats", "sugar",
      "addedSugar", "fibre", "saturatedFat", "sodium"
    ];

    const result = {};
    fields.forEach((field) => {
      const rawValue = food[field];
      if (rawValue === null || rawValue === undefined || rawValue === "") {
        result[field] = null;
        return;
      }

      const value = Number(rawValue);
      result[field] = Number.isFinite(value)
        ? (value * quantity) / 100
        : null;
    });

    return result;
  }, [food, quantity]);

  const macroData = useMemo(() => {
    if (!nutrition) return [];
    return [
      { name: "Protein", value: Math.max(0, nutrition.protein ?? 0), color: "#278f70" },
      { name: "Carbohydrates", value: Math.max(0, nutrition.carbohydrates ?? 0), color: "#f0a43c" },
      { name: "Fats", value: Math.max(0, nutrition.fats ?? 0), color: "#4788d8" }
    ].filter((item) => item.value > 0);
  }, [nutrition]);

  const changeQuantity = (amount) => {
    setQuantity((previous) => Math.min(10000, Math.max(1, previous + amount)));
  };

  const formatValue = (value) => {
    if (value === null || value === undefined || value === "") return "Not available";
    const number = Number(value);
    return Number.isFinite(number) ? number.toFixed(1) : "Not available";
  };

  if (loading) {
    return <div className="details-message">Loading nutritional information...</div>;
  }

  if (error || !food) {
    return (
      <div className="details-message">
        <h2>Unable to load food details</h2>
        <p>{error}</p>
        <button onClick={() => navigate("/food-search")}>Back to Food Search</button>
      </div>
    );
  }

  const nutrientRows = [
    ["Calories", nutrition.calories, "kcal", "🔥"],
    ["Protein", nutrition.protein, "g", "💪"],
    ["Carbohydrates", nutrition.carbohydrates, "g", "🌾"],
    ["Total Fat", nutrition.fats, "g", "🥑"],
    ["Sugar", nutrition.sugar, "g", "🍬"],
    ["Added Sugar", nutrition.addedSugar, "g", "🍯"],
    ["Fibre", nutrition.fibre, "g", "🥬"],
    ["Saturated Fat", nutrition.saturatedFat, "g", "🧈"],
    ["Sodium", nutrition.sodium, "mg", "🧂"]
  ];

  return (
    <div className="food-details-page">
      <header className="details-header">
        <button className="back-button" onClick={() => navigate(-1)}>
          ← Back
        </button>
        <span className="details-brand">NutriScore</span>
      </header>

      <main className="details-container">
        <section className="food-overview">
          <div className="food-image-placeholder">
            <FoodPhoto name={food.name} alt={`Photo of ${food.name}`} />
          </div>

          <div className="food-overview-info">
            <p className="details-label">FOOD NUTRITION PROFILE</p>
            <h1>{food.name}</h1>

            <div className="rating-badge">
              ⭐ {food.healthRating ?? "N/A"} / 5
              <span>NutriScore Rating</span>
            </div>

            <p className="food-category">
              {food.category || "Food item"} · {food.foodType || "Food"}
            </p>

            <div className="food-stat-grid">
              <div className="food-stat">
                <strong>{formatValue(food.calories)}</strong>
                <span>Calories / 100 g</span>
              </div>
              <div className="food-stat">
                <strong>100 g</strong>
                <span>Reference quantity</span>
              </div>
              <div className="food-stat">
                <strong>{food.confidence || "N/A"}</strong>
                <span>Data confidence</span>
              </div>
            </div>
          </div>
        </section>

        {food.healthierAlternative && (
          <section className="details-alternative-banner">
            <div>
              <span className="details-label">MAKE AN INFORMED FOOD CHOICE</span>
              <h2>Want to explore a suggested alternative?</h2>
              <p>
                Compare {food.name} with {food.healthierAlternative.name}.
                Review the nutritional estimates before deciding.
              </p>
            </div>
            <Link
              to={`/healthier-alternatives/${encodeURIComponent(food.name)}`}
              className="details-alternative-link"
            >
              View Healthier Alternative →
            </Link>
          </section>
        )}

        <section className="details-grid">
          <div className="details-card nutrition-card">
            <div className="card-heading">
              <h2>📊 Complete Nutrition Facts</h2>
              <span>For selected portion: {quantity} {unit}</span>
            </div>

            <div className="nutrition-list">
              {nutrientRows.map(([name, value, rowUnit, icon]) => (
                <div className="nutrient-row" key={name}>
                  <span className="nutrient-name">
                    <span>{icon}</span>{name}
                  </span>
                  <strong>
                    {formatValue(value)}
                    {value !== null && value !== undefined ? ` ${rowUnit}` : ""}
                  </strong>
                </div>
              ))}
            </div>
          </div>

          <div className="details-card macro-card">
            <h2>🥗 Macronutrient Breakdown</h2>
            {macroData.length > 0 ? (
              <>
                <div className="macro-chart">
                  <ResponsiveContainer width="100%" height={240}>
                    <PieChart>
                      <Pie
                        data={macroData}
                        dataKey="value"
                        nameKey="name"
                        innerRadius={65}
                        outerRadius={95}
                        paddingAngle={4}
                      >
                        {macroData.map((entry) => (
                          <Cell key={entry.name} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="macro-legend">
                  {macroData.map((item) => (
                    <div key={item.name}>
                      <span style={{ backgroundColor: item.color }} />
                      {item.name}: {item.value.toFixed(1)} g
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <p>Macronutrient information is unavailable.</p>
            )}
            <p className="chart-note">
              Distribution is based on protein, carbohydrates and fats by
              weight, not calorie contribution.
            </p>
          </div>
        </section>

        <section className="details-card portion-card">
          <div>
            <h2>⚖️ Portion Calculator</h2>
            <p>
              Change the quantity to calculate the nutritional values for
              your selected portion.
            </p>
          </div>

          <div className="portion-controls">
            <button onClick={() => changeQuantity(-10)} type="button">−</button>
            <input
              type="number"
              min="1"
              max="10000"
              value={quantity}
              onChange={(e) =>
                setQuantity(Math.min(10000, Math.max(1, Number(e.target.value) || 1)))
              }
            />
            <button onClick={() => changeQuantity(10)} type="button">+</button>
            <select value={unit} onChange={(e) => setUnit(e.target.value)}>
              <option value="g">grams (g)</option>
            </select>
          </div>

          <div className="portion-result">
            <span>Calories for {quantity} {unit}</span>
            <strong>
              {nutrition.calories === null
                ? "Not available"
                : `${formatValue(nutrition.calories)} kcal`}
            </strong>
            <div className="portion-macros">
              <span>Protein: {formatValue(nutrition.protein)} g</span>
              <span>Carbs: {formatValue(nutrition.carbohydrates)} g</span>
              <span>Fat: {formatValue(nutrition.fats)} g</span>
            </div>
          </div>
        </section>

        <section className="details-card insights-card">
          <h2>💡 Understanding Your Food</h2>
          <div className="insight-item">
            <strong>Health Rating</strong>
            <p>
              {food.healthRating !== null && food.healthRating !== undefined
                ? `This food has a NutriScore rating of ${food.healthRating} out of 5.`
                : "A health rating is not available for this food."}
            </p>
          </div>
          <div className="insight-item">
            <strong>Food Category</strong>
            <p>{food.category || "Category not available"}</p>
          </div>
          <div className="insight-item">
            <strong>Nutrition Data</strong>
            <p>
              Nutritional values are provided per 100 g. Actual values can
              vary depending on ingredients and preparation methods.
            </p>
          </div>
          {food.ratingStatus && (
            <div className="insight-item">
              <strong>Rating Status</strong>
              <p>{food.ratingStatus}</p>
            </div>
          )}
        </section>

        <div className="details-disclaimer">
          Note: AI-estimated nutritional information may differ from
          laboratory-tested values. NutriScore ratings are intended for
          general awareness and are not medical advice.
        </div>
      </main>
    </div>
  );
}

export default FoodDetails;
