
require("dotenv").config();

const generateFoodNutrition = require("./services/groqService");

async function testGroq() {
    try {
        console.log("Connecting to Groq AI...");

        const food = await generateFoodNutrition("Masala Dosa");

        console.log("\nGroq AI Response:");
        console.log(JSON.stringify(food, null, 2));

    } catch (error) {
        console.error("Groq test failed:", error.message);
    }
}

testGroq();
