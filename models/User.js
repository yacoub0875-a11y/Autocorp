const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
    {
        nom: {
            type: String,
            required: true,
            trim: true
        },

        prenom: {
            type: String,
            required: true,
            trim: true
        },

        ville: {
            type: String,
            required: true,
            trim: true
        },

        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true
        },

        telephone: {
            type: String,
            required: true,
            trim: true
        },

        password: {
            type: String,
            required: true
        },

        role: {
            type: String,
            enum: ["client", "admin"],
            default: "client"
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("User", userSchema);
