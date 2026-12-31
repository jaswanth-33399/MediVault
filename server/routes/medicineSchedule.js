
const express = require("express");
const MedicineSchedule = require("../models/MedicineSchedule");
const MyMedicine = require("../models/MyMedicine");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// Create a medicine schedule
router.post("/", authMiddleware, async (req, res) => {
    try {
        const {
            myMedicineId,
            dosage,
            reminderTimes,
            startDate,
            endDate,
            instructions
        } = req.body;

        if (
            !myMedicineId ||
            !dosage ||
            !Array.isArray(reminderTimes) ||
            reminderTimes.length === 0 ||
            !startDate
        ) {
            return res.status(400).json({
                message: "Please provide all required schedule details."
            });
        }

        const validTimes = reminderTimes.every((time) =>
            typeof time === "string" &&
            /^([01]\d|2[0-3]):[0-5]\d$/.test(time)
        );

        if (!validTimes) {
            return res.status(400).json({
                message: "Reminder times must use HH:mm format."
            });
        }

        const medicine = await MyMedicine.findOne({
            _id: myMedicineId,
            userId: req.user.userId,
            isActive: true
        });

        if (!medicine) {
            return res.status(404).json({
                message: "Active medicine not found."
            });
        }

        const schedule = new MedicineSchedule({
            userId: req.user.userId,
            myMedicineId,
            dosage,
            reminderTimes,
            startDate,
            endDate,
            instructions
        });

        await schedule.save();

        res.status(201).json({
            message: "Medicine schedule created successfully.",
            schedule
        });

    } catch (error) {
        console.error("Create schedule error:", error.message);

        res.status(500).json({
            message: "Server error"
        });
    }
});

// Get all schedules for the logged-in user
router.get("/", authMiddleware, async (req, res) => {
    try {
        const schedules = await MedicineSchedule.find({
            userId: req.user.userId
        })
            .populate({
                path: "myMedicineId",
                populate: {
                    path: "medicineId"
                }
            })
            .sort({ startDate: 1 });

        res.status(200).json({
            schedules
        });

    } catch (error) {
        console.error("Get schedules error:", error.message);

        res.status(500).json({
            message: "Server error"
        });
    }
});


// Update or deactivate a medicine schedule
router.put("/:id", authMiddleware, async (req, res) => {
    try {
        const {
            dosage,
            reminderTimes,
            startDate,
            endDate,
            instructions,
            isActive
        } = req.body;

        const schedule = await MedicineSchedule.findOne({
            _id: req.params.id,
            userId: req.user.userId
        });

        if (!schedule) {
            return res.status(404).json({
                message: "Medicine schedule not found."
            });
        }

        if (dosage !== undefined) {
            if (typeof dosage !== "string" || !dosage.trim()) {
                return res.status(400).json({
                    message: "Dosage cannot be empty."
                });
            }

            schedule.dosage = dosage.trim();
        }

        if (reminderTimes !== undefined) {
            const validTimes =
                Array.isArray(reminderTimes) &&
                reminderTimes.length > 0 &&
                reminderTimes.every(time =>
                    typeof time === "string" &&
                    /^([01]\d|2[0-3]):[0-5]\d$/.test(time)
                );

            if (!validTimes) {
                return res.status(400).json({
                    message: "Reminder times must use HH:mm format."
                });
            }

            schedule.reminderTimes = reminderTimes;
        }

        if (startDate !== undefined) {
            if (isNaN(Date.parse(startDate))) {
                return res.status(400).json({
                    message: "Invalid start date."
                });
            }

            schedule.startDate = startDate;
        }

        if (endDate !== undefined) {
            if (endDate === null || endDate === "") {
                schedule.endDate = undefined;
            } else {
                if (isNaN(Date.parse(endDate))) {
                    return res.status(400).json({
                        message: "Invalid end date."
                    });
                }

                schedule.endDate = endDate;
            }
        }

        if (
            schedule.endDate &&
            new Date(schedule.endDate) < new Date(schedule.startDate)
        ) {
            return res.status(400).json({
                message: "End date cannot be before start date."
            });
        }

        if (instructions !== undefined) {
            schedule.instructions = instructions;
        }

        if (isActive !== undefined) {
            if (typeof isActive !== "boolean") {
                return res.status(400).json({
                    message: "isActive must be true or false."
                });
            }

            schedule.isActive = isActive;
        }

        await schedule.save();

        res.status(200).json({
            message: "Medicine schedule updated successfully.",
            schedule
        });

    } catch (error) {
        console.error("Update schedule error:", error.message);

        res.status(500).json({
            message: "Server error"
        });
    }
});

// Delete a medicine schedule
router.delete("/:id", authMiddleware, async (req, res) => {
    try {
        const schedule = await MedicineSchedule.findOneAndDelete({
            _id: req.params.id,
            userId: req.user.userId
        });

        if (!schedule) {
            return res.status(404).json({
                message: "Medicine schedule not found."
            });
        }

        res.status(200).json({
            message: "Medicine schedule deleted successfully."
        });

    } catch (error) {
        console.error("Delete schedule error:", error.message);

        res.status(500).json({
            message: "Server error"
        });
    }
});
module.exports = router;
