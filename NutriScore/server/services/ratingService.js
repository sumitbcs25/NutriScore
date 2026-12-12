
const validFoodTypes = [
    "solid",
    "liquid",
    "fruit",
    "vegetable",
    "dairy",
    "oil",
    "mixed-dish"
];

const referencePortions = {
    solid: 100,
    liquid: 200,
    fruit: 150,
    vegetable: 150,
    dairy: 150,
    oil: 10,
    "mixed-dish": 250
};

function clamp(value, min, max) {
    return Math.min(Math.max(value, min), max);
}

function proportionalScore(value, threshold, maximumPoints) {
    return clamp(value / threshold, 0, 1) * maximumPoints;
}

function calculateHealthRating(food) {

    // Step 1: Validate food type
    if (!food || !validFoodTypes.includes(food.foodType)) {
        return {
            rating: null,
            score: null,
            status: "insufficient_data",
            message: "Invalid food type.",
            scoringBreakdown: []
        };
    }

    // Step 2: Validate essential nutrition values
    const essentialFields = [
        "calories",
        "protein",
        "carbohydrates",
        "fats"
    ];

    for (const field of essentialFields) {
        if (
            typeof food[field] !== "number" ||
            !Number.isFinite(food[field]) ||
            food[field] < 0
        ) {
            return {
                rating: null,
                score: null,
                status: "insufficient_data",
                message: `Missing essential information: ${field}`,
                scoringBreakdown: []
            };
        }
    }

    // Step 3: Validate nutrition reference
    if (food.servingSize !== 100 || food.servingUnit !== "g") {
        return {
            rating: null,
            score: null,
            status: "insufficient_data",
            message: "Nutrition information must be per 100 grams.",
            scoringBreakdown: []
        };
    }

    // Step 4: Liquids are not supported yet
    if (food.foodType === "liquid") {
        return {
            rating: null,
            score: null,
            status: "insufficient_data",
            message: "Liquid rating is not yet supported.",
            scoringBreakdown: []
        };
    }

    // Step 5: Convert nutrients to reference portion
    const portion = referencePortions[food.foodType];
    const multiplier = portion / 100;

    const nutrients = {};

    const nutritionFields = [
        "calories",
        "protein",
        "carbohydrates",
        "fats",
        "saturatedFat",
        "sodium",
        "sugar",
        "addedSugar",
        "fibre"
    ];

    for (const field of nutritionFields) {
        if (
            typeof food[field] === "number" &&
            Number.isFinite(food[field]) &&
            food[field] >= 0
        ) {
            nutrients[field] = food[field] * multiplier;
        } else {
            nutrients[field] = null;
        }
    }

    // Step 6: Store scoring details
    const scoringBreakdown = [];

    let positivePoints = 0;
    let positiveMaximum = 0;

    let negativePoints = 0;
    let negativeMaximum = 0;

    // Helper for positive scoring factors
    function addPositiveFactor(name, value, threshold, maximumPoints) {

        if (value === null) {
            scoringBreakdown.push({
                factor: name,
                type: "positive",
                points: null,
                maximumPoints,
                status: "missing"
            });
            return;
        }

        const points = proportionalScore(
            value,
            threshold,
            maximumPoints
        );

        positivePoints += points;
        positiveMaximum += maximumPoints;

        scoringBreakdown.push({
            factor: name,
            type: "positive",
            points: Number(points.toFixed(2)),
            maximumPoints,
            status: "available"
        });
    }

    // Helper for negative scoring factors
    function addNegativeFactor(name, value, threshold, maximumPoints) {

        if (value === null) {
            scoringBreakdown.push({
                factor: name,
                type: "negative",
                points: null,
                maximumPoints,
                status: "missing"
            });
            return;
        }

        const points = proportionalScore(
            value,
            threshold,
            maximumPoints
        );

        negativePoints += points;
        negativeMaximum += maximumPoints;

        scoringBreakdown.push({
            factor: name,
            type: "negative",
            points: Number(points.toFixed(2)),
            maximumPoints,
            status: "available"
        });
    }

    // Step 7: Positive factors
    addPositiveFactor(
        "Protein",
        nutrients.protein,
        10,
        15
    );

    addPositiveFactor(
        "Fibre",
        nutrients.fibre,
        5,
        15
    );

    const fvnl = food.fruitVegetableNutLegumePercentage;

    const validFVNL =
        typeof fvnl === "number" &&
        Number.isFinite(fvnl) &&
        fvnl >= 0 &&
        fvnl <= 100;

    addPositiveFactor(
        "Fruit, Vegetable, Nut and Legume Content",
        validFVNL ? fvnl : null,
        80,
        20
    );

    // Step 8: Negative factors
    const calorieLimits = {
        solid: 500,
        fruit: 150,
        vegetable: 150,
        dairy: 250,
        oil: 100,
        "mixed-dish": 500
    };

    const calorieLimit = calorieLimits[food.foodType] || 500;

    addNegativeFactor(
        "Calories",
        nutrients.calories,
        calorieLimit,
        15
    );

    addNegativeFactor(
        "Saturated Fat",
        nutrients.saturatedFat,
        5,
        10
    );

    // Prefer added sugar when available.
    const sugarValue =
        nutrients.addedSugar !== null
            ? nutrients.addedSugar
            : nutrients.sugar;

    addNegativeFactor(
        nutrients.addedSugar !== null
            ? "Added Sugar"
            : "Total Sugar",
        sugarValue,
        20,
        10
    );

    addNegativeFactor(
        "Sodium",
        nutrients.sodium,
        1000,
        15
    );

    // Step 9: Calculate data completeness
    const availableMaximum =
        positiveMaximum + negativeMaximum;

    const totalMaximum = 100;

    const dataCompleteness =
        (availableMaximum / totalMaximum) * 100;

    if (dataCompleteness < 60) {
        return {
            rating: null,
            score: null,
            status: "insufficient_data",
            dataCompleteness: Math.round(dataCompleteness),
            scoringBreakdown,
            message: "Not enough nutrition information for a reliable rating."
        };
    }

    // Step 10: Calculate score using available information
    //
    // Positive points improve the score.
    // Unused negative points represent the remaining score.
    //
    // Missing factors are excluded from the calculation,
    // rather than being treated as zero.

    const rawScore =
        positivePoints +
        (negativeMaximum - negativePoints);

    const score = clamp(
        (rawScore / availableMaximum) * 100,
        0,
        100
    );

    // Step 11: Convert score into 0.5 to 5.0 stars
    const rating = clamp(
        Math.round(score / 10) * 0.5,
        0.5,
        5
    );

    // Step 12: Return complete rating information
    return {
        rating,

        score: Number(score.toFixed(1)),

        status: "experimental",

        dataCompleteness: Math.round(dataCompleteness),

        referencePortion: portion,

        referenceUnit: "g",

        positivePoints: Number(positivePoints.toFixed(2)),

        negativePoints: Number(negativePoints.toFixed(2)),

        scoringBreakdown,

        message:
            "Experimental NutriScore rating. " +
            "Missing nutrition information may affect accuracy."
    };
}

module.exports = calculateHealthRating;
