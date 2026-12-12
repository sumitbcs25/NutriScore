
import "./calorieTracker.css";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import API from "../services/api";

const TRACKER_STORAGE_KEY = "nutriscore-calorie-tracker";

const getTodayKey = () => {
    const today = new Date();

    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
};

// Load saved tracker information from localStorage
const loadTrackerData = () => {
    const defaultData = {
        calorieGoal: 2000,
        meals: []
    };

    try {
        const savedData = localStorage.getItem(TRACKER_STORAGE_KEY);

        if (!savedData) {
            return defaultData;
        }

        const parsedData = JSON.parse(savedData);

        // Start a fresh tracker for a new day
        if (parsedData.date !== getTodayKey()) {
            return defaultData;
        }

        return {
            calorieGoal:
                Number(parsedData.calorieGoal) > 0
                    ? Number(parsedData.calorieGoal)
                    : 2000,

            meals: Array.isArray(parsedData.meals)
                ? parsedData.meals
                : []
        };

    } catch (error) {
        console.error("Unable to load calorie tracker data:", error);
        return defaultData;
    }
};

function CalorieTracker() {

    // Load previously saved information when the page opens
    const [initialData] = useState(loadTrackerData);

    const [calorieGoal, setCalorieGoal] = useState(
        initialData.calorieGoal
    );

    const [foodName, setFoodName] = useState("");
    const [quantity, setQuantity] = useState(100);

    const [searchedFood, setSearchedFood] = useState(null);
    const [meals, setMeals] = useState(initialData.meals);

    const [activeMealType, setActiveMealType] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const mealTypes = ["Breakfast", "Lunch", "Snacks", "Dinner"];

    // Save meals and calorie goal whenever they change
    useEffect(() => {
        try {
            const trackerData = {
                date: getTodayKey(),
                calorieGoal,
                meals
            };

            localStorage.setItem(
                TRACKER_STORAGE_KEY,
                JSON.stringify(trackerData)
            );

        } catch (error) {
            console.error("Unable to save calorie tracker data:", error);
        }
    }, [calorieGoal, meals]);

    // Open the food-entry popup for a particular meal
    const openMealPopup = (type) => {
        setActiveMealType(type);
        setFoodName("");
        setQuantity(100);
        setSearchedFood(null);
        setError("");
    };

    const closeMealPopup = () => {
        setActiveMealType(null);
        setSearchedFood(null);
        setFoodName("");
        setQuantity(100);
        setError("");
    };

    // Search food using the existing backend API
    const searchFood = async (e) => {
        e.preventDefault();

        if (!foodName.trim()) {
            setError("Please enter a food name.");
            return;
        }

        try {
            setLoading(true);
            setError("");
            setSearchedFood(null);

            const response = await API.get("/foods/search", {
                params: { name: foodName.trim() }
            });

            const food = response.data.food;

            if (!food) {
                setError("Food information was not found.");
                return;
            }

            setSearchedFood(food);
            setQuantity(100);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to search food. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    // Calculate nutrition for the selected quantity
    const calculateNutrition = (value, amount) => {
        if (value === null || value === undefined || value === "") {
            return null;
        }

        const number = Number(value);

        if (!Number.isFinite(number)) {
            return null;
        }

        return (number * amount) / 100;
    };

    // Add food directly to the selected category
    const addFood = () => {
        if (!searchedFood || !activeMealType) return;

        const amount = Number(quantity);

        if (!Number.isFinite(amount) || amount <= 0) {
            setError("Please enter a valid food quantity.");
            return;
        }

        const newMeal = {
            id: `${Date.now()}-${Math.random()}`,
            name: searchedFood.name,
            mealType: activeMealType,
            quantity: amount,
            calories: calculateNutrition(searchedFood.calories, amount),
            protein: calculateNutrition(searchedFood.protein, amount),
            carbohydrates: calculateNutrition(
                searchedFood.carbohydrates,
                amount
            ),
            fats: calculateNutrition(searchedFood.fats, amount)
        };

        setMeals((previousMeals) => [...previousMeals, newMeal]);

        closeMealPopup();
    };

    // Remove food
    const removeFood = (id) => {
        setMeals((previousMeals) =>
            previousMeals.filter((meal) => meal.id !== id)
        );
    };

    // Calculate daily totals
    const getTotal = (field) => {
        return meals.reduce(
            (total, meal) => total + (meal[field] ?? 0),
            0
        );
    };

    const totalCalories = getTotal("calories");
    const totalProtein = getTotal("protein");
    const totalCarbs = getTotal("carbohydrates");
    const totalFats = getTotal("fats");

    const remainingCalories = calorieGoal - totalCalories;

    const calorieProgress = calorieGoal > 0
        ? Math.min((totalCalories / calorieGoal) * 100, 100)
        : 0;

    const formatNumber = (value) => Number(value.toFixed(1));

    const getMealFoods = (type) => {
        return meals.filter((meal) => meal.mealType === type);
    };

    const macroGoals = [
        { name: "Protein", amount: totalProtein, goal: 75, color: "#278f70" },
        { name: "Carbohydrates", amount: totalCarbs, goal: 250, color: "#e5a33d" },
        { name: "Fats", amount: totalFats, goal: 70, color: "#5986c9" }
    ];

    return (
        <div className="tracker-page">

            {/* NAVBAR */}
            <nav className="tracker-navbar">
                <Link to="/" className="tracker-logo">
                    🥗 NutriScore
                </Link>

                <div className="tracker-nav-links">
                    <Link to="/">Home</Link>
                    <Link to="/food-search">Food Search</Link>
                    <Link to="/calorie-tracker" className="active">
                        Calorie Tracker
                    </Link>
                </div>
            </nav>

            {/* PAGE HEADER */}
            <section className="tracker-header">
                <span className="tracker-label">
                    YOUR DAILY NUTRITION
                </span>

                <h1>Calorie Tracker</h1>

                <p>
                    Track your meals, monitor your calories
                    and understand your daily nutrition.
                </p>
            </section>

            <main className="tracker-container">

                {/* CALORIE SUMMARY */}
                <section className="calorie-summary">
                    <div className="summary-top">
                        <div>
                            <span className="summary-label">
                                DAILY CALORIE INTAKE
                            </span>

                            <h2>
                                {formatNumber(totalCalories)}
                                <span> kcal</span>
                            </h2>

                            <p>
                                {remainingCalories >= 0
                                    ? `${formatNumber(remainingCalories)} kcal remaining`
                                    : `${formatNumber(Math.abs(remainingCalories))} kcal over your goal`}
                            </p>
                        </div>

                        <div className="calorie-icon">🔥</div>
                    </div>

                    <div className="progress-info">
                        <span>Daily progress</span>
                        <strong>{formatNumber(calorieProgress)}%</strong>
                    </div>

                    <div className="progress-track">
                        <div
                            className="progress-fill"
                            style={{ width: `${calorieProgress}%` }}
                        />
                    </div>

                    <div className="goal-settings">
                        <label htmlFor="calorieGoal">
                            Daily calorie goal
                        </label>

                        <input
                            id="calorieGoal"
                            type="number"
                            min="1"
                            value={calorieGoal}
                            onChange={(e) =>
                                setCalorieGoal(
                                    Math.max(1, Number(e.target.value) || 1)
                                )
                            }
                        />

                        <span>kcal</span>
                    </div>
                </section>

                {/* MACRONUTRIENTS */}
                <section className="macro-section">
                    <div className="tracker-section-heading">
                        <h2>Nutrition Breakdown</h2>
                        <p>Monitor your daily macronutrients.</p>
                    </div>

                    <div className="macro-grid">
                        {macroGoals.map((macro) => {
                            const progress = Math.min(
                                (macro.amount / macro.goal) * 100,
                                100
                            );

                            return (
                                <div
                                    className="macro-card"
                                    key={macro.name}
                                >
                                    <h3>{macro.name}</h3>

                                    <div className="macro-amount">
                                        {formatNumber(macro.amount)}
                                        <span> / {macro.goal} g</span>
                                    </div>

                                    <div className="macro-progress-track">
                                        <div
                                            className="macro-progress-fill"
                                            style={{
                                                width: `${progress}%`,
                                                background: macro.color
                                            }}
                                        />
                                    </div>

                                    <p>
                                        {formatNumber(progress)}% of daily goal
                                    </p>
                                </div>
                            );
                        })}
                    </div>
                </section>

                {/* TODAY'S MEALS */}
                <section className="meals-section">
                    <div className="tracker-section-heading">
                        <h2>Today's Meals</h2>

                        <p>
                            Select the + button beside a meal to add food
                            to that category.
                        </p>
                    </div>

                    <div className="meal-list">
                        {mealTypes.map((type) => {
                            const mealFoods = getMealFoods(type);

                            const mealCalories = mealFoods.reduce(
                                (total, food) =>
                                    total + (food.calories ?? 0),
                                0
                            );

                            return (
                                <div className="meal-card" key={type}>

                                    <div className="meal-heading">
                                        <div>
                                            <h3>
                                                {type === "Breakfast" && "🌅 "}
                                                {type === "Lunch" && "☀️ "}
                                                {type === "Snacks" && "🍎 "}
                                                {type === "Dinner" && "🌙 "}
                                                {type}
                                            </h3>

                                            <span>
                                                {mealFoods.length} food item(s)
                                            </span>
                                        </div>

                                        <div className="meal-heading-actions">
                                            <strong>
                                                {formatNumber(mealCalories)} kcal
                                            </strong>

                                            <button
                                                type="button"
                                                className="meal-add-button"
                                                onClick={() =>
                                                    openMealPopup(type)
                                                }
                                                aria-label={`Add food to ${type}`}
                                                title={`Add food to ${type}`}
                                            >
                                                +
                                            </button>
                                        </div>
                                    </div>

                                    {mealFoods.length === 0 ? (
                                        <p className="empty-meal">
                                            No food added yet. Click + to add food.
                                        </p>
                                    ) : (
                                        <div className="meal-food-list">
                                            {mealFoods.map((food) => (
                                                <div
                                                    className="meal-food-item"
                                                    key={food.id}
                                                >
                                                    <div>
                                                        <h4>{food.name}</h4>

                                                        <span>
                                                            {food.quantity} g
                                                        </span>

                                                        {/* VIEW FULL FOOD DETAILS */}
                                                        <Link
                                                            to={`/food-search?name=${encodeURIComponent(food.name)}`}
                                                            className="view-food-details"
                                                        >
                                                            View full details →
                                                        </Link>
                                                    </div>

                                                    <strong>
                                                        {food.calories === null
                                                            ? "N/A"
                                                            : `${formatNumber(food.calories)} kcal`}
                                                    </strong>

                                                    <button
                                                        type="button"
                                                        className="remove-food-button"
                                                        onClick={() =>
                                                            removeFood(food.id)
                                                        }
                                                        aria-label={`Remove ${food.name}`}
                                                        title="Remove food"
                                                    >
                                                        ✕
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    )}

                                    {/* POPUP FOR THIS MEAL */}
                                    {activeMealType === type && (
                                        <div
                                            className="meal-modal-overlay"
                                            onMouseDown={(e) => {
                                                if (e.target === e.currentTarget) {
                                                    closeMealPopup();
                                                }
                                            }}
                                        >
                                            <div
                                                className="meal-modal"
                                                role="dialog"
                                                aria-modal="true"
                                                aria-labelledby="meal-modal-title"
                                            >
                                                <div className="meal-modal-heading">
                                                    <div>
                                                        <span className="tracker-label">
                                                            ADD FOOD
                                                        </span>

                                                        <h2 id="meal-modal-title">
                                                            Add to {type}
                                                        </h2>
                                                    </div>

                                                    <button
                                                        type="button"
                                                        className="meal-modal-close"
                                                        onClick={closeMealPopup}
                                                        aria-label="Close popup"
                                                    >
                                                        ✕
                                                    </button>
                                                </div>

                                                <form
                                                    className="meal-search-form"
                                                    onSubmit={searchFood}
                                                >
                                                    <div className="tracker-input-group">
                                                        <label htmlFor={`foodName-${type}`}>
                                                            Food Name
                                                        </label>

                                                        <input
                                                            id={`foodName-${type}`}
                                                            type="text"
                                                            placeholder="Example: Masala Dosa"
                                                            value={foodName}
                                                            onChange={(e) =>
                                                                setFoodName(
                                                                    e.target.value
                                                                )
                                                            }
                                                        />
                                                    </div>

                                                    <button
                                                        type="submit"
                                                        className="tracker-search-button"
                                                        disabled={loading}
                                                    >
                                                        {loading
                                                            ? "Searching..."
                                                            : "Search Food"}
                                                    </button>
                                                </form>

                                                {error && (
                                                    <p className="tracker-error">
                                                        {error}
                                                    </p>
                                                )}

                                                {searchedFood && (
                                                    <div className="searched-food-card">
                                                        <div className="searched-food-info">
                                                            <h3>
                                                                {searchedFood.name}
                                                            </h3>

                                                            <p>
                                                                {searchedFood.category}
                                                            </p>

                                                            <div className="searched-food-nutrition">
                                                                <span>
                                                                    {searchedFood.calories ?? "—"} kcal
                                                                </span>

                                                                <span>
                                                                    Protein: {searchedFood.protein ?? "—"} g
                                                                </span>

                                                                <span>
                                                                    Carbs: {searchedFood.carbohydrates ?? "—"} g
                                                                </span>

                                                                <span>
                                                                    Fats: {searchedFood.fats ?? "—"} g
                                                                </span>
                                                            </div>

                                                            <small>
                                                                Nutritional values per 100 g
                                                            </small>
                                                        </div>

                                                        <div className="add-food-controls">
                                                            <div className="tracker-input-group">
                                                                <label htmlFor={`quantity-${type}`}>
                                                                    Quantity (grams)
                                                                </label>

                                                                <input
                                                                    id={`quantity-${type}`}
                                                                    type="number"
                                                                    min="1"
                                                                    value={quantity}
                                                                    onChange={(e) =>
                                                                        setQuantity(
                                                                            e.target.value
                                                                        )
                                                                    }
                                                                />
                                                            </div>

                                                            <button
                                                                type="button"
                                                                className="add-food-button"
                                                                onClick={addFood}
                                                            >
                                                                + Add to {type}
                                                            </button>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    )}

                                </div>
                            );
                        })}
                    </div>
                </section>

            </main>

            {/* FOOTER */}
            <footer className="tracker-footer">
                <Link to="/" className="tracker-footer-logo">
                    🥗 NutriScore
                </Link>

                <p>
                    Understand your food. Make healthier choices.
                </p>
            </footer>
        </div>
    );
}

export default CalorieTracker;
