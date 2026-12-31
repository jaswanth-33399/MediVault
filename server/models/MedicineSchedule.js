
const mongoose = require("mongoose");

const medicineScheduleSchema = new mongoose.Schema(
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

        dosage: {
            type: String,
            required: true,
            trim: true
        },

        reminderTimes: {
            type: [String],
            required: true
        },

        startDate: {
            type: Date,
            required: true
        },

        endDate: {
            type: Date
        },

        instructions: {
            type: String,
            trim: true
        },

        isActive: {
            type: Boolean,
            default: true
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model(
    "MedicineSchedule",
    medicineScheduleSchema
);
