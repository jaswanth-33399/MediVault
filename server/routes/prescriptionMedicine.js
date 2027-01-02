
const express = require("express");
const PrescriptionMedicine = require("../models/PrescriptionMedicine");
const Prescription = require("../models/Prescription");
const Medicine = require("../models/Medicine");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// Add medicine to a prescription
router.post("/", authMiddleware, async (req, res) => {
    try {
        const {
            prescriptionId,
            medicineId,
            dosage,
            frequency,
            duration,
            quantity,
            instructions
        } = req.body;

        if (!prescriptionId || !medicineId || !dosage?.trim() ||
            !frequency?.trim() || quantity === undefined) {
            return res.status(400).json({
                message: "Please provide all required medicine details."
            });
        }

        if (!Number.isSafeInteger(Number(quantity)) || Number(quantity) < 0) {
            return res.status(400).json({
                message: "Quantity must be a valid non-negative whole number."
            });
        }

        const prescription = await Prescription.findOne({
            _id: prescriptionId,
            userId: req.user.userId
        });

        if (!prescription) {
            return res.status(404).json({
                message: "Prescription not found."
            });
        }

        const medicine = await Medicine.findById(medicineId);

        if (!medicine) {
            return res.status(404).json({
                message: "Medicine not found."
            });
        }

        const prescriptionMedicine = new PrescriptionMedicine({
            prescriptionId,
            medicineId,
            dosage,
            frequency,
            duration,
            quantity: Number(quantity),
            instructions
        });

        await prescriptionMedicine.save();

        res.status(201).json({
            message: "Medicine added to prescription successfully.",
            prescriptionMedicine
        });

    } catch (error) {
        console.error("Add prescription medicine error:", error.message);
        res.status(500).json({ message: "Server error" });
    }
});

// Update medicine entry in a prescription
router.put("/:id", authMiddleware, async (req, res) => {
    try {
        const item = await PrescriptionMedicine.findById(req.params.id);

        if (!item) {
            return res.status(404).json({
                message: "Prescription medicine entry not found."
            });
        }

        const prescription = await Prescription.findOne({
            _id: item.prescriptionId,
            userId: req.user.userId
        });

        if (!prescription) {
            return res.status(404).json({
                message: "Prescription not found."
            });
        }

        const {
            medicineId,
            dosage,
            frequency,
            duration,
            quantity,
            instructions
        } = req.body;

        const updates = {};

        if (medicineId !== undefined) {
            const medicine = await Medicine.findById(medicineId);

            if (!medicine) {
                return res.status(404).json({
                    message: "Medicine not found."
                });
            }

            updates.medicineId = medicineId;
        }

        if (dosage !== undefined) updates.dosage = dosage;
        if (frequency !== undefined) updates.frequency = frequency;
        if (duration !== undefined) updates.duration = duration;
        if (instructions !== undefined) updates.instructions = instructions;

        if (quantity !== undefined) {
            if (!Number.isSafeInteger(Number(quantity)) || Number(quantity) < 0) {
                return res.status(400).json({
                    message: "Quantity must be a valid non-negative whole number."
                });
            }

            updates.quantity = Number(quantity);
        }

        const updatedItem = await PrescriptionMedicine.findByIdAndUpdate(
            req.params.id,
            { $set: updates },
            { new: true, runValidators: true }
        ).populate("medicineId");

        res.status(200).json({
            message: "Prescription medicine updated successfully.",
            prescriptionMedicine: updatedItem
        });

    } catch (error) {
        console.error("Update prescription medicine error:", error.message);
        res.status(500).json({ message: "Server error" });
    }
});

// Delete a medicine entry from a prescription
router.delete("/:id", authMiddleware, async (req, res) => {
    try {
        const item = await PrescriptionMedicine.findById(req.params.id);

        if (!item) {
            return res.status(404).json({
                message: "Prescription medicine entry not found."
            });
        }

        const prescription = await Prescription.findOne({
            _id: item.prescriptionId,
            userId: req.user.userId
        });

        if (!prescription) {
            return res.status(404).json({
                message: "Prescription not found."
            });
        }

        await PrescriptionMedicine.findByIdAndDelete(req.params.id);

        res.status(200).json({
            message: "Medicine removed from prescription successfully."
        });

    } catch (error) {
        console.error("Delete prescription medicine error:", error.message);
        res.status(500).json({ message: "Server error" });
    }
});

module.exports = router;
