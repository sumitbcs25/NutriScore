
const calculateHealthRating = require("./services/ratingService");

const testFood = {
    name: "Masala Dosa",
    foodType: "mixed-dish",

    servingSize: 100,
    servingUnit: "g",

    calories: 160,
    protein: 4.2,
    carbohydrates: 26.5,
    fats: 5.1,

    saturatedFat: 1.5,
    sodium: 350,
    sugar: 2.1,
    addedSugar: 0,
    fibre: 2.3,

    fruitVegetableNutLegumePercentage: 15
};

const result = calculateHealthRating(testFood);

console.log("NutriScore Rating Test");
console.log("----------------------");
console.log("Food:", testFood.name);
console.log("Rating:", result.rating);
console.log("Score:", result.score);
console.log("Status:", result.status);
console.log("Data completeness:", result.dataCompleteness);
console.log("Message:", result.message);
