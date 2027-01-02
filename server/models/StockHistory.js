
const mongoose = require("mongoose");

const stockHistorySchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        myMedicineId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "MyMedicine",
            required: true
        },

        action: {
            type: String,
            enum: ["used", "restocked"],
            required: true
        },

        quantity: {
            type: Number,
            required: true,
            min: 1
        },

        notes: {
            type: String,
            trim: true
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("StockHistory", stockHistorySchema);
