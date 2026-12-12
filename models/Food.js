
const mongoose = require("mongoose");

const healthierAlternativeSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            trim: true
        },

        category: String,

        foodType: {
            type: String,
            enum: [
                "solid",
                "liquid",
                "fruit",
                "vegetable",
                "dairy",
                "oil",
                "mixed-dish"
            ]
        },

        servingSize: Number,
        servingUnit: String,
        typicalServingSize: Number,
        typicalServingUnit: String,

        calories: Number,
        protein: Number,
        carbohydrates: Number,
        fats: Number,
        saturatedFat: Number,
        sodium: Number,
        sugar: Number,
        addedSugar: Number,
        fibre: Number,

        fruitVegetableNutLegumePercentage: {
            type: Number,
            min: 0,
            max: 100
        },

        healthRating: {
            type: Number,
            default: null,
            min: 0.5,
            max: 5,
            validate: {
                validator: value =>
                    value === null ||
                    value * 2 === Math.round(value * 2),
                message: "Rating must use 0.5 increments"
            }
        },

        ratingStatus: {
            type: String,
            enum: ["verified", "estimated", "provisional"],
            default: "provisional"
        },

        reason: {
            type: String,
            default: ""
        },

        preparationTip: {
            type: String,
            default: ""
        },

        confidence: {
            type: String,
            enum: ["low", "medium", "high"],
            default: "low"
        }
    },
    {
        _id: false
    }
);

const foodSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },

        category: {
            type: String,
            required: true
        },

        foodType: {
            type: String,
            enum: [
                "solid",
                "liquid",
                "fruit",
                "vegetable",
                "dairy",
                "oil",
                "mixed-dish"
            ],
            default: "solid"
        },

        servingSize: {
            type: Number,
            required: true
        },

        servingUnit: {
            type: String,
            default: "g"
        },

        typicalServingSize: {
            type: Number,
            required: true,
            min: 1
        },

        typicalServingUnit: {
            type: String,
            default: "g"
        },

        calories: {
            type: Number,
            default: null,
            min: 0
        },

        protein: {
            type: Number,
            default: null,
            min: 0
        },

        carbohydrates: {
            type: Number,
            default: null,
            min: 0
        },

        fats: {
            type: Number,
            default: null,
            min: 0
        },

        saturatedFat: {
            type: Number,
            default: null,
            min: 0
        },

        sodium: {
            type: Number,
            default: null,
            min: 0
        },

        sugar: {
            type: Number,
            default: null,
            min: 0
        },

        addedSugar: {
            type: Number,
            default: null,
            min: 0
        },

        fibre: {
            type: Number,
            default: null,
            min: 0
        },

        fruitVegetableNutLegumePercentage: {
            type: Number,
            default: null,
            min: 0,
            max: 100
        },

        ingredients: {
            type: [String],
            default: []
        },

        preparationNotes: {
            type: String,
            default: ""
        },

        confidence: {
            type: String,
            enum: ["low", "medium", "high"],
            default: "low"
        },

        healthRating: {
            type: Number,
            default: null,
            min: 0.5,
            max: 5,
            validate: {
                validator: value =>
                    value === null ||
                    value * 2 === Math.round(value * 2),
                message: "Rating must use 0.5 increments"
            }
        },

        ratingStatus: {
            type: String,
            enum: [
                "verified",
                "estimated",
                "provisional"
            ],
            default: "provisional"
        },

        healthierAlternative: {
            type: healthierAlternativeSchema,
            default: null
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Food", foodSchema);
