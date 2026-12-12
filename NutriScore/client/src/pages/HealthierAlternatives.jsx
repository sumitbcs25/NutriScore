import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import API from "../services/api";
import FoodPhoto from "../components/FoodPhoto";
import "./HealthierAlternatives.css";

const nutrientFields = [
  { key: "calories", label: "Calories", unit: "kcal" },
  { key: "protein", label: "Protein", unit: "g" },
  { key: "carbohydrates", label: "Carbohydrates", unit: "g" },
  { key: "fats", label: "Total fat", unit: "g" },
  { key: "sugar", label: "Total sugar", unit: "g" },
  { key: "addedSugar", label: "Added sugar", unit: "g" },
  { key: "fibre", label: "Fibre", unit: "g" },
  { key: "saturatedFat", label: "Saturated fat", unit: "g" },
  { key: "sodium", label: "Sodium", unit: "mg" }
];

function formatValue(value, unit = "") {
  if (value === null || value === undefined || value === "") return "Not available";
  const number = Number(value);
  return Number.isFinite(number) ? `${number.toFixed(1)} ${unit}`.trim() : "Not available";
}

function HealthierAlternatives() {
  const { foodName } = useParams();
  const navigate = useNavigate();

  const [originalFood, setOriginalFood] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const fetchFoodAndAlternative = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await API.get("/foods/search", {
          params: { name: decodeURIComponent(foodName) }
        });

        const result = response.data.food || response.data.data || response.data;

        if (!result || !result.name) {
          throw new Error("The requested food could not be found.");
        }

        if (active) setOriginalFood(result);
      } catch (err) {
        console.error("Healthier alternative error:", err);
        if (active) {
          setError(
            err.response?.data?.message ||
            err.message ||
            "Unable to load the healthier alternative."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    if (foodName) fetchFoodAndAlternative();

    return () => {
      active = false;
    };
  }, [foodName]);

  const alternative = originalFood?.healthierAlternative || null;

  const comparison = useMemo(() => {
    if (!originalFood || !alternative) return [];

    return nutrientFields.map((field) => {
      const original = originalFood[field.key];
      const suggested = alternative[field.key];

      let difference = null;
      if (
        original !== null && original !== undefined && original !== "" &&
        suggested !== null && suggested !== undefined && suggested !== ""
      ) {
        const a = Number(original);
        const b = Number(suggested);
        if (Number.isFinite(a) && Number.isFinite(b)) difference = b - a;
      }

      return { ...field, original, suggested, difference };
    });
  }, [originalFood, alternative]);

  if (loading) {
    return <div className="ha-message">Loading healthier alternative...</div>;
  }

  if (error || !originalFood) {
    return (
      <div className="ha-message">
        <h2>Unable to load this food</h2>
        <p>{error}</p>
        <button onClick={() => navigate("/food-search")}>Back to Food Search</button>
      </div>
    );
  }

  if (!alternative) {
    return (
      <div className="ha-page">
        <header className="ha-header">
          <button onClick={() => navigate(-1)}>← Back</button>
          <Link to="/" className="ha-brand">NutriScore</Link>
        </header>
        <main className="ha-container">
          <div className="ha-empty">
            <span>🌱</span>
            <p className="ha-eyebrow">HEALTHIER CHOICE</p>
            <h1>No alternative is available yet</h1>
            <p>
              NutriScore could not generate a healthier alternative for
              {` ${originalFood.name}`} at the moment. Your original food
              information is still available.
            </p>
            <Link
              to={`/food-details/${encodeURIComponent(originalFood.name)}`}
              className="ha-primary-link"
            >
              View {originalFood.name} nutrition
            </Link>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="ha-page">
      <header className="ha-header">
        <button onClick={() => navigate(-1)}>← Back</button>
        <Link to="/" className="ha-brand">NutriScore</Link>
      </header>

      <main className="ha-container">
        <section className="ha-intro">
          <span className="ha-eyebrow">MAKE A MORE INFORMED CHOICE</span>
          <h1>Healthier Food Alternative</h1>
          <p>
            Compare the nutrition estimates for your searched food and the
            suggested alternative. The alternative is a suggestion, not a
            guarantee that it is healthier for every person or serving.
          </p>
        </section>

        <section className="ha-food-comparison">
          <article className="ha-food-card">
            <div className="ha-photo">
              <FoodPhoto name={originalFood.name} alt={`Photo of ${originalFood.name}`} />
            </div>
            <div className="ha-food-content">
              <span className="ha-card-label">YOUR SEARCHED FOOD</span>
              <h2>{originalFood.name}</h2>
              <p>{originalFood.category || "Food item"}</p>
              <div className="ha-rating">
                <strong>{originalFood.healthRating ?? "N/A"}</strong>
                <span>/ 5 NutriScore</span>
              </div>
              <Link
                to={`/food-details/${encodeURIComponent(originalFood.name)}`}
                className="ha-text-link"
              >
                View its detailed nutrition →
              </Link>
            </div>
          </article>

          <div className="ha-versus">VS</div>

          <article className="ha-food-card ha-suggested-card">
            <div className="ha-photo">
              <FoodPhoto name={alternative.name} alt={`Photo of ${alternative.name}`} />
            </div>
            <div className="ha-food-content">
              <span className="ha-card-label">SUGGESTED ALTERNATIVE</span>
              <h2>{alternative.name}</h2>
              <p>{alternative.category || "Food item"}</p>
              <div className="ha-rating">
                <strong>{alternative.healthRating ?? "N/A"}</strong>
                <span>/ 5 NutriScore</span>
              </div>
              <Link
                to={`/food-details/${encodeURIComponent(alternative.name)}`}
                className="ha-primary-link"
              >
                Explore alternative nutrition →
              </Link>
            </div>
          </article>
        </section>

        <section className="ha-reason-grid">
          <article className="ha-info-card">
            <span className="ha-info-icon">💡</span>
            <h3>Why this alternative?</h3>
            <p>{alternative.reason || "No explanation was provided."}</p>
          </article>
          <article className="ha-info-card">
            <span className="ha-info-icon">👨‍🍳</span>
            <h3>Preparation tip</h3>
            <p>{alternative.preparationTip || "No preparation tip was provided."}</p>
          </article>
        </section>

        <section className="ha-comparison-section">
          <div className="ha-section-heading">
            <div>
              <span className="ha-eyebrow">NUTRITION COMPARISON</span>
              <h2>Compare nutritional values</h2>
              <p>All values below are estimates per 100 g.</p>
            </div>
          </div>

          <div className="ha-table-wrap">
            <table className="ha-table">
              <thead>
                <tr>
                  <th>Nutrient</th>
                  <th>{originalFood.name}</th>
                  <th>{alternative.name}</th>
                  <th>Difference</th>
                </tr>
              </thead>
              <tbody>
                {comparison.map((item) => (
                  <tr key={item.key}>
                    <td>{item.label}</td>
                    <td>{formatValue(item.original, item.unit)}</td>
                    <td>{formatValue(item.suggested, item.unit)}</td>
                    <td>
                      {item.difference === null
                        ? "Not available"
                        : `${item.difference > 0 ? "+" : ""}${item.difference.toFixed(1)} ${item.unit}`}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="ha-alternative-footer">
          <div>
            <span className="ha-eyebrow">EXPLORE THE SUGGESTION</span>
            <h2>{alternative.name}</h2>
            <p>
              Open its dedicated nutrition page to calculate portions,
              inspect its nutrient profile and view its rating.
            </p>
          </div>
          <Link
            to={`/food-details/${encodeURIComponent(alternative.name)}`}
            className="ha-primary-link"
          >
            View Detailed Nutrition →
          </Link>
        </section>

        <p className="ha-disclaimer">
          Nutrition and ratings for AI-generated foods are estimates and may
          differ according to ingredients, recipe and preparation. A lower
          value for one nutrient does not automatically make a food healthier
          overall. This information is for general awareness, not medical advice.
        </p>
      </main>
    </div>
  );
}

export default HealthierAlternatives;
