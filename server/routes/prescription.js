
const express = require("express");
const Prescription = require("../models/Prescription");
const PrescriptionMedicine = require("../models/PrescriptionMedicine");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// Create a new prescription
router.post("/", authMiddleware, async (req, res) => {
    try {
        const {
            prescriptionDate,
            doctorName,
            notes
        } = req.body;

        if (!prescriptionDate) {
            return res.status(400).json({
                message: "Prescription date is required."
            });
        }

        const prescription = new Prescription({
            userId: req.user.userId,
            prescriptionDate,
            doctorName,
            notes
        });

        await prescription.save();

        res.status(201).json({
            message: "Prescription created successfully.",
            prescription
        });

    } catch (error) {
        console.error("Create prescription error:", error.message);

        res.status(500).json({
            message: "Server error"
        });
    }
});

// Get all prescriptions for the logged-in user
router.get("/", authMiddleware, async (req, res) => {
    try {
        const prescriptions = await Prescription.find({
            userId: req.user.userId
        }).sort({ prescriptionDate: -1 });

        res.status(200).json({
            prescriptions
        });

    } catch (error) {
        console.error("Get prescriptions error:", error.message);

        res.status(500).json({
            message: "Server error"
        });
    }
});

// Update prescription details
router.put("/:id", authMiddleware, async (req, res) => {
    try {
        const {
            prescriptionDate,
            doctorName,
            notes
        } = req.body;

        const updates = {};

        if (prescriptionDate !== undefined) {
            if (
                !prescriptionDate ||
                isNaN(Date.parse(prescriptionDate))
            ) {
                return res.status(400).json({
                    message: "Please provide a valid prescription date."
                });
            }

            updates.prescriptionDate = prescriptionDate;
        }

        if (doctorName !== undefined) {
            updates.doctorName = doctorName;
        }

        if (notes !== undefined) {
            updates.notes = notes;
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                message: "No prescription details provided to update."
            });
        }

        const prescription = await Prescription.findOneAndUpdate(
            {
                _id: req.params.id,
                userId: req.user.userId
            },
            {
                $set: updates
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!prescription) {
            return res.status(404).json({
                message: "Prescription not found."
            });
        }

        res.status(200).json({
            message: "Prescription updated successfully.",
            prescription
        });

    } catch (error) {
        console.error("Update prescription error:", error.message);

        res.status(500).json({
            message: "Server error"
        });
    }
});

// Delete prescription and its medicine entries
router.delete("/:id", authMiddleware, async (req, res) => {
    try {
        const prescription = await Prescription.findOneAndDelete({
            _id: req.params.id,
            userId: req.user.userId
        });

        if (!prescription) {
            return res.status(404).json({
                message: "Prescription not found."
            });
        }

        await PrescriptionMedicine.deleteMany({
            prescriptionId: prescription._id
        });

        res.status(200).json({
            message: "Prescription and its medicine entries deleted successfully."
        });

    } catch (error) {
        console.error("Delete prescription error:", error.message);

        res.status(500).json({
            message: "Server error"
        });
    }
});

// Get one prescription with its medicines
router.get("/:id", authMiddleware, async (req, res) => {
    try {
        const prescription = await Prescription.findOne({
            _id: req.params.id,
            userId: req.user.userId
        });

        if (!prescription) {
            return res.status(404).json({
                message: "Prescription not found."
            });
        }

        const medicines = await PrescriptionMedicine.find({
            prescriptionId: prescription._id
        }).populate("medicineId");

        res.status(200).json({
            prescription,
            medicines
        });

    } catch (error) {
        console.error("Get prescription details error:", error.message);

        res.status(500).json({
            message: "Server error"
        });
    }
});

module.exports = router;
