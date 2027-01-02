
const mongoose = require("mongoose");

const doseHistorySchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        scheduleId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "MedicineSchedule",
            required: true
        },

        myMedicineId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "MyMedicine",
            required: true
        },

        reminderDate: {
            type: String,
            required: true
        },

        reminderTime: {
            type: String,
            required: true
        },

        status: {
            type: String,
            enum: ["taken", "skipped"],
            required: true
        },

        quantityUsed: {
            type: Number,
            min: 0,
            default: 0
        }
    },
    {
        timestamps: true
    }
);

// Prevent recording the same scheduled dose twice.
doseHistorySchema.index(
    {
        scheduleId: 1,
        reminderDate: 1,
        reminderTime: 1
    },
    {
        unique: true
    }
);

module.exports = mongoose.model("DoseHistory", doseHistorySchema);
