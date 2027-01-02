
const express = require("express");
const mongoose = require("mongoose");

const DoseHistory = require("../models/DoseHistory");
const MedicineSchedule = require("../models/MedicineSchedule");
const MyMedicine = require("../models/MyMedicine");
const StockHistory = require("../models/StockHistory");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// Record a dose as taken or skipped
router.post("/:scheduleId/record", authMiddleware, async (req, res) => {
    const session = await mongoose.startSession();

    try {
        const { status, reminderDate, reminderTime, quantityUsed } = req.body;

        if (!["taken", "skipped"].includes(status)) {
            return res.status(400).json({
                message: "Status must be taken or skipped."
            });
        }

        if (
            typeof reminderDate !== "string" ||
            !/^\d{4}-\d{2}-\d{2}$/.test(reminderDate) ||
            typeof reminderTime !== "string" ||
            !/^([01]\d|2[0-3]):[0-5]\d$/.test(reminderTime)
        ) {
            return res.status(400).json({
                message: "Valid reminder date and time are required."
            });
        }

        if (
            status === "taken" &&
            (!Number.isSafeInteger(quantityUsed) || quantityUsed <= 0)
        ) {
            return res.status(400).json({
                message: "Enter a valid quantity consumed."
            });
        }

        if (status === "skipped" && quantityUsed !== undefined && quantityUsed !== 0) {
            return res.status(400).json({
                message: "Skipped doses cannot consume stock."
            });
        }

        let savedDose;

        await session.withTransaction(async () => {
            const schedule = await MedicineSchedule.findOne({
                _id: req.params.scheduleId,
                userId: req.user.userId
            }).session(session);

            if (!schedule) {
                throw new Error("SCHEDULE_NOT_FOUND");
            }

            const myMedicine = await MyMedicine.findOne({
                _id: schedule.myMedicineId,
                userId: req.user.userId
            }).session(session);

            if (!myMedicine) {
                throw new Error("MEDICINE_NOT_FOUND");
            }

            if (status === "taken") {
                const result = await MyMedicine.updateOne(
                    {
                        _id: myMedicine._id,
                        userId: req.user.userId,
                        quantity: { $gte: quantityUsed }
                    },
                    {
                        $inc: { quantity: -quantityUsed }
                    },
                    { session }
                );

                if (result.modifiedCount !== 1) {
                    throw new Error("INSUFFICIENT_STOCK");
                }

                await StockHistory.create(
                    [{
                        userId: req.user.userId,
                        myMedicineId: myMedicine._id,
                        action: "used",
                        quantity: quantityUsed,
                        notes: `Dose recorded for ${reminderDate} at ${reminderTime}`
                    }],
                    { session }
                );
            }

            const records = await DoseHistory.create(
                [{
                    userId: req.user.userId,
                    scheduleId: schedule._id,
                    myMedicineId: myMedicine._id,
                    reminderDate,
                    reminderTime,
                    status,
                    quantityUsed: status === "taken" ? quantityUsed : 0
                }],
                { session }
            );

            savedDose = records[0];
        });

        res.status(201).json({
            message: status === "taken"
                ? "Dose recorded and stock updated successfully."
                : "Dose marked as skipped.",
            dose: savedDose
        });

    } catch (error) {
        if (error.message === "SCHEDULE_NOT_FOUND") {
            return res.status(404).json({ message: "Schedule not found." });
        }

        if (error.message === "MEDICINE_NOT_FOUND") {
            return res.status(404).json({ message: "Medicine not found." });
        }

        if (error.message === "INSUFFICIENT_STOCK") {
            return res.status(400).json({
                message: "Not enough medicine in stock."
            });
        }

        if (error.code === 11000) {
            return res.status(409).json({
                message: "This dose has already been recorded."
            });
        }

        console.error("Dose recording error:", error.message);

        res.status(500).json({
            message: "Unable to record dose. Please try again."
        });

    } finally {
        await session.endSession();
    }
});

// Get dose history
router.get("/history", authMiddleware, async (req, res) => {
    try {
        const history = await DoseHistory.find({
            userId: req.user.userId
        })
            .populate("myMedicineId")
            .sort({ createdAt: -1 });

        res.status(200).json({ history });

    } catch (error) {
        console.error("Dose history error:", error.message);
        res.status(500).json({ message: "Server error." });
    }
});

module.exports = router;
