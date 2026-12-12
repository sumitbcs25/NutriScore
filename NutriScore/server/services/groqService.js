
const Groq = require("groq-sdk");

const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY
});

const validFoodTypes = [
    "solid",
    "liquid",
    "fruit",
    "vegetable",
    "dairy",
    "oil",
    "mixed-dish"
];

// =====================================================
// FUNCTION 1: GENERATE FOOD NUTRITION
// =====================================================

async function generateFoodNutrition(foodName) {
    if (!process.env.GROQ_API_KEY) {
        throw new Error("Groq API key is missing from .env");
    }

    if (!foodName || typeof foodName !== "string") {
        throw new Error("Please provide a valid food name.");
    }

    const completion = await groq.chat.completions.create({
        model: "openai/gpt-oss-120b",

        messages: [
            {
                role: "system",
                content: `
You are a food nutrition estimation assistant for NutriScore.

Estimate nutrition values per 100 grams of edible food.

Use typical Indian preparation methods and recipes
when the food is Indian.

Return ONLY a valid JSON object.

Use exactly this structure:

{
    "name": "Food name",
    "category": "Food category",
    "foodType": "mixed-dish",
    "servingSize": 100,
    "servingUnit": "g",
    "typicalServingSize": 150,
    "typicalServingUnit": "g",
    "calories": 0,
    "protein": 0,
    "carbohydrates": 0,
    "fats": 0,
    "saturatedFat": null,
    "sodium": null,
    "sugar": 0,
    "addedSugar": null,
    "fibre": 0,
    "fruitVegetableNutLegumePercentage": null,
    "ingredients": [],
    "preparationNotes": "",
    "confidence": "low"
}

RULES:

1. Nutrition values must be per 100 grams.
2. servingSize must always be 100.
3. servingUnit must always be "g".
4. Use realistic typical serving sizes.
5. Use grams for solid foods and millilitres for liquids.
6. Calories, protein, carbohydrates, fats, sugar and fibre
   must be numbers or null when information is unavailable.
7. saturatedFat and sodium must be numbers or null.
8. addedSugar must be numbers or null.
9. FVNL percentage must be between 0 and 100 or null.
10. Never use zero to represent missing information.
11. Never invent precise laboratory measurements.
12. Use null when a value cannot be reasonably estimated.
13. Total sugar and added sugar are different values.
14. Do not assume all sugar is added sugar.
15. Do not assume sodium is zero when salt information is missing.
16. Confidence must be low, medium or high.
17. All AI-generated nutrition values are estimates.

FOOD TYPES:

- solid: individual solid foods
- liquid: beverages
- fruit: whole fruits
- vegetable: individual vegetables
- dairy: milk, curd, cheese and similar foods
- oil: cooking oils and fats
- mixed-dish: meals containing multiple ingredients

Always return a valid foodType.
Do not claim that AI estimates are verified.
`
            },
            {
                role: "user",
                content: `Estimate nutrition information for: ${foodName}`
            }
        ],

        response_format: {
            type: "json_object"
        },

        temperature: 0.2,
        max_completion_tokens: 1000
    });

    const result = completion.choices[0].message.content;

    if (!result) {
        throw new Error("Groq returned an empty response.");
    }

    const foodData = JSON.parse(result);

    const requiredNumbers = [
        "servingSize",
        "typicalServingSize"
    ];

    for (const field of requiredNumbers) {
        if (
            typeof foodData[field] !== "number" ||
            !Number.isFinite(foodData[field]) ||
            foodData[field] <= 0
        ) {
            throw new Error(`Invalid serving information: ${field}`);
        }
    }

    const nutritionFields = [
        "calories",
        "protein",
        "carbohydrates",
        "fats",
        "saturatedFat",
        "sodium",
        "sugar",
        "addedSugar",
        "fibre",
        "fruitVegetableNutLegumePercentage"
    ];

    for (const field of nutritionFields) {
        const value = foodData[field];

        if (
            value !== null &&
            (
                typeof value !== "number" ||
                !Number.isFinite(value) ||
                value < 0
            )
        ) {
            throw new Error(`Invalid nutrition value: ${field}`);
        }
    }

    if (
        foodData.fruitVegetableNutLegumePercentage !== null &&
        foodData.fruitVegetableNutLegumePercentage > 100
    ) {
        throw new Error("Invalid FVNL percentage.");
    }

    if (
        !foodData.name ||
        !foodData.category ||
        !validFoodTypes.includes(foodData.foodType) ||
        foodData.servingSize !== 100 ||
        foodData.servingUnit !== "g" ||
        !["g", "ml"].includes(foodData.typicalServingUnit)
    ) {
        throw new Error("Groq returned incomplete food information.");
    }

    if (
        !Array.isArray(foodData.ingredients) ||
        typeof foodData.preparationNotes !== "string" ||
        !["low", "medium", "high"].includes(foodData.confidence)
    ) {
        throw new Error("Groq returned invalid additional food information.");
    }

    foodData.ratingStatus = "estimated";

    return foodData;
}


// =====================================================
// FUNCTION 2: GENERATE HEALTHIER FOOD ALTERNATIVE
// =====================================================

async function generateHealthierAlternative(foodName) {
    if (!process.env.GROQ_API_KEY) {
        throw new Error("Groq API key is missing from .env");
    }

    if (!foodName || typeof foodName !== "string") {
        throw new Error("Please provide a valid food name.");
    }

    const completion = await groq.chat.completions.create({
        model: "openai/gpt-oss-120b",

        messages: [
            {
                role: "system",
                content: `
You are a nutrition assistant for NutriScore.

Your task is to suggest ONE practical, nutritionally
better alternative to the food supplied by the user.

Prefer alternatives that are:
- Commonly available in India when appropriate.
- Similar in purpose or meal category.
- Lower in excessive calories, saturated fat, added sugar
  or sodium when relevant.
- Higher in protein, fibre or fruit/vegetable content
  when relevant.
- Realistic and practical to prepare or purchase.

Do not automatically suggest a salad or fruit for every food.

Consider the actual ingredients and typical preparation
of the original food.

Return ONLY a valid JSON object with this exact structure:

{
    "name": "Alternative food name",
    "category": "Food category",
    "foodType": "mixed-dish",
    "servingSize": 100,
    "servingUnit": "g",
    "typicalServingSize": 150,
    "typicalServingUnit": "g",
    "calories": 0,
    "protein": 0,
    "carbohydrates": 0,
    "fats": 0,
    "saturatedFat": null,
    "sodium": null,
    "sugar": null,
    "addedSugar": null,
    "fibre": null,
    "fruitVegetableNutLegumePercentage": null,
    "reason": "Explain why this alternative may be a better choice.",
    "preparationTip": "Give one practical preparation tip.",
    "confidence": "medium"
}

RULES:

1. All nutrition values must be estimated per 100 grams.
2. servingSize must be 100.
3. servingUnit must be "g".
4. Use realistic typicalServingSize.
5. Use "ml" for typicalServingUnit only when appropriate
   for liquids; otherwise use "g".
6. Use only these foodType values:
   solid, liquid, fruit, vegetable, dairy, oil, mixed-dish.
7. Nutrition values must be numbers or null.
8. Never use zero to represent missing information.
9. FVNL percentage must be between 0 and 100 or null.
10. Do not invent precise laboratory measurements.
11. Do not claim that the alternative is guaranteed healthier.
12. Explain the nutritional advantages specifically.
13. Do not invent medical or disease-related benefits.
14. Confidence must be low, medium or high.
15. All nutrition values are estimates, not verified data.
`
            },
            {
                role: "user",
                content: `
Suggest one nutritionally better alternative to:

${foodName}

Return the alternative's nutrition information and
a practical explanation.
`
            }
        ],

        response_format: {
            type: "json_object"
        },

        temperature: 0.3,
        max_completion_tokens: 1000
    });

    const result = completion.choices[0].message.content;

    if (!result) {
        throw new Error("Groq returned an empty alternative response.");
    }

    const alternative = JSON.parse(result);

    // Validate food identity and serving information
    if (
        !alternative.name ||
        !alternative.category ||
        !validFoodTypes.includes(alternative.foodType) ||
        alternative.servingSize !== 100 ||
        alternative.servingUnit !== "g" ||
        typeof alternative.typicalServingSize !== "number" ||
        !Number.isFinite(alternative.typicalServingSize) ||
        alternative.typicalServingSize <= 0 ||
        !["g", "ml"].includes(alternative.typicalServingUnit)
    ) {
        throw new Error("Groq returned incomplete alternative information.");
    }

    // Validate nutrition values
    const nutritionFields = [
        "calories",
        "protein",
        "carbohydrates",
        "fats",
        "saturatedFat",
        "sodium",
        "sugar",
        "addedSugar",
        "fibre",
        "fruitVegetableNutLegumePercentage"
    ];

    for (const field of nutritionFields) {
        const value = alternative[field];

        if (
            value !== null &&
            (
                typeof value !== "number" ||
                !Number.isFinite(value) ||
                value < 0
            )
        ) {
            throw new Error(
                `Invalid alternative nutrition value: ${field}`
            );
        }
    }

    if (
        alternative.fruitVegetableNutLegumePercentage !== null &&
        alternative.fruitVegetableNutLegumePercentage > 100
    ) {
        throw new Error("Invalid alternative FVNL percentage.");
    }

    if (
        typeof alternative.reason !== "string" ||
        !alternative.reason.trim() ||
        typeof alternative.preparationTip !== "string" ||
        !["low", "medium", "high"].includes(alternative.confidence)
    ) {
        throw new Error("Groq returned invalid alternative explanation.");
    }

    alternative.ratingStatus = "estimated";

    return alternative;
}


// =====================================================
// EXPORT BOTH FUNCTIONS
// =====================================================

// Keep the original export compatible with existing code.
module.exports = generateFoodNutrition;

// Attach the new function without breaking existing imports.
module.exports.generateHealthierAlternative =
    generateHealthierAlternative;
