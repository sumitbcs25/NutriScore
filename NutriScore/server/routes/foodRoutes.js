
const express = require("express");
const router = express.Router();

const Food = require("../models/Food");

const generateFoodNutrition = require("../services/groqService");

const calculateHealthRating = require("../services/ratingService");

// Escape special characters in food names before using them in regex
function escapeRegex(value) {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}


// =====================================================
// GENERATE AND RATE A HEALTHIER ALTERNATIVE
// =====================================================

async function createHealthierAlternative(food) {
    try {
        const generateAlternative =
            generateFoodNutrition.generateHealthierAlternative;

        if (typeof generateAlternative !== "function") {
            throw new Error(
                "Healthier alternative function is not available."
            );
        }

        // Generate alternative using Groq
        const alternative = await generateAlternative(food.name);

        // Avoid recommending the same food
        if (
            alternative.name.trim().toLowerCase() ===
            food.name.trim().toLowerCase()
        ) {
            throw new Error(
                "Groq suggested the original food instead of an alternative."
            );
        }

        // Calculate alternative's NutriScore
        const ratingResult = calculateHealthRating(alternative);

        alternative.healthRating = ratingResult.rating;

        alternative.ratingStatus =
            ratingResult.rating !== null
                ? "estimated"
                : "provisional";

        return alternative;

    } catch (error) {
        console.error(
            "Healthier alternative generation failed:",
            error.message
        );

        // Do not fail the original food search
        return null;
    }
}


// =====================================================
// FOOD SEARCH ROUTE
// =====================================================

router.get("/search", async (req, res) => {
    try {
        const foodName = req.query.name;

        // Step 1: Validate search input
        if (
            !foodName ||
            typeof foodName !== "string" ||
            !foodName.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid food name."
            });
        }

        const searchName = foodName.trim();

        // Step 2: Check MongoDB first
        const existingFood = await Food.findOne({
            name: {
                $regex: `^${escapeRegex(searchName)}$`,
                $options: "i"
            }
        });

        // =================================================
        // CASE A: FOOD ALREADY EXISTS IN DATABASE
        // =================================================

        if (existingFood) {
            let needsUpdate = false;

            // Repair older records missing serving information
            if (
                existingFood.typicalServingSize === null ||
                existingFood.typicalServingSize === undefined
            ) {
                existingFood.typicalServingSize = 150;
                existingFood.typicalServingUnit = "g";
                needsUpdate = true;
            }

            if (!existingFood.typicalServingUnit) {
                existingFood.typicalServingUnit = "g";
                needsUpdate = true;
            }

            // Calculate original food rating if missing
            if (
                existingFood.healthRating === null ||
                existingFood.healthRating === undefined
            ) {
                const ratingResult = calculateHealthRating(
                    existingFood.toObject()
                );

                if (ratingResult.rating !== null) {
                    existingFood.healthRating = ratingResult.rating;

                    existingFood.ratingStatus = "estimated";

                    needsUpdate = true;
                }
            }

            // Generate alternative only if one is not already saved
            if (!existingFood.healthierAlternative) {
                const alternative = await createHealthierAlternative(
                    existingFood.toObject()
                );

                if (alternative) {
                    existingFood.healthierAlternative = alternative;
                    needsUpdate = true;
                }
            }

            // Save updated food and alternative
            if (needsUpdate) {
                await existingFood.save();
            }

            return res.status(200).json({
                success: true,
                source: "database",
                message: "Food found in database.",
                food: existingFood
            });
        }


        // =================================================
        // CASE B: NEW FOOD
        // =================================================

        // Step 3: Generate nutrition information using Groq
        const generatedFood = await generateFoodNutrition(searchName);

        console.log("Generated serving information:", {
            servingSize: generatedFood.servingSize,
            servingUnit: generatedFood.servingUnit,
            typicalServingSize: generatedFood.typicalServingSize,
            typicalServingUnit: generatedFood.typicalServingUnit
        });

        // Step 4: Calculate original food rating
        const ratingResult = calculateHealthRating(generatedFood);

        // Step 5: Generate healthier alternative
        const alternative = await createHealthierAlternative(
            generatedFood
        );

        // Step 6: Save original food and alternative in MongoDB
        const newFood = await Food.create({
            ...generatedFood,

            healthRating: ratingResult.rating,

            ratingStatus:
                ratingResult.rating !== null
                    ? "estimated"
                    : "provisional",

            healthierAlternative: alternative
        });

        // Step 7: Return saved food
        return res.status(201).json({
            success: true,
            source: "groq-ai",
            message: "Food and alternative saved successfully.",
            food: newFood
        });

    } catch (error) {
        console.error("Food search error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to search for food.",
            error: error.message
        });
    }
});

module.exports = router;
