
const express = require("express");
const MyMedicine = require("../models/MyMedicine");
const Medicine = require("../models/Medicine");
const StockHistory = require("../models/StockHistory");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// Add medicine to My Medicines
router.post("/", authMiddleware, async (req, res) => {
    try {
        const {
            medicineId,
            quantity,
            expiryDate,
            source,
            notes
        } = req.body;

        if (!Number.isInteger(quantity) || quantity <= 0) {
            return res.status(400).json({
                message: "Quantity must be a positive whole number"
            });
        }

        const medicine = await Medicine.findById(medicineId);

        if (!medicine) {
            return res.status(404).json({
                message: "Medicine not found"
            });
        }

        const existingMedicine = await MyMedicine.findOne({
            userId: req.user.userId,
            medicineId
        });

        if (existingMedicine) {
            existingMedicine.quantity += quantity;

            if (expiryDate) existingMedicine.expiryDate = expiryDate;
            if (source) existingMedicine.source = source;
            if (notes) existingMedicine.notes = notes;

            await existingMedicine.save();

            await StockHistory.create({
                userId: req.user.userId,
                myMedicineId: existingMedicine._id,
                action: "restocked",
                quantity,
                notes: "Medicine added through My Medicines"
            });

            return res.status(200).json({
                message: "Medicine quantity updated successfully",
                myMedicine: existingMedicine
            });
        }

        const myMedicine = new MyMedicine({
            userId: req.user.userId,
            medicineId,
            quantity,
            expiryDate,
            source,
            notes
        });

        await myMedicine.save();

        await StockHistory.create({
            userId: req.user.userId,
            myMedicineId: myMedicine._id,
            action: "restocked",
            quantity,
            notes: "Initial medicine stock"
        });

        res.status(201).json({
            message: "Medicine added successfully",
            myMedicine
        });

    } catch (error) {
        console.error("Add my medicine error:", error.message);
        res.status(500).json({ message: "Server error" });
    }
});

// Get all medicines belonging to logged-in user
router.get("/", authMiddleware, async (req, res) => {
    try {
        const medicines = await MyMedicine.find({
            userId: req.user.userId
        })
            .populate("medicineId")
            .sort({ createdAt: -1 });

        const today = new Date();

        const medicinesWithStatus = medicines.map((medicine) => {
            let expiryStatus = "normal";

            if (medicine.expiryDate) {
                const expiryDate = new Date(medicine.expiryDate);

                if (expiryDate < today) {
                    expiryStatus = "expired";
                } else {
                    const differenceInDays =
                        (expiryDate.getTime() - today.getTime()) /
                        (1000 * 60 * 60 * 24);

                    if (differenceInDays <= 30) {
                        expiryStatus = "expiring-soon";
                    }
                }
            }

            return {
                ...medicine.toObject(),

                stockStatus:
                    medicine.quantity <= medicine.lowStockThreshold
                        ? "low"
                        : "normal",

                expiryStatus
            };
        });

        res.status(200).json({
            medicines: medicinesWithStatus
        });

    } catch (error) {
        console.error("Get my medicines error:", error.message);
        res.status(500).json({ message: "Server error" });
    }
});

// Use medicine and record stock history
router.put("/:id/use", authMiddleware, async (req, res) => {
    try {
        const { quantity, notes } = req.body;

        if (!Number.isInteger(quantity) || quantity <= 0) {
            return res.status(400).json({
                message: "Quantity must be a positive whole number"
            });
        }

        const myMedicine = await MyMedicine.findOne({
            _id: req.params.id,
            userId: req.user.userId
        });

        if (!myMedicine) {
            return res.status(404).json({
                message: "Medicine not found"
            });
        }

        if (quantity > myMedicine.quantity) {
            return res.status(400).json({
                message: "Not enough medicine in stock"
            });
        }

        myMedicine.quantity -= quantity;
        await myMedicine.save();

        await StockHistory.create({
            userId: req.user.userId,
            myMedicineId: myMedicine._id,
            action: "used",
            quantity,
            notes
        });

        res.status(200).json({
            message: "Medicine usage recorded successfully",
            myMedicine
        });

    } catch (error) {
        console.error("Use medicine error:", error.message);
        res.status(500).json({ message: "Server error" });
    }
});

// Restock medicine
router.put("/:id/restock", authMiddleware, async (req, res) => {
    try {
        const { quantity, expiryDate, notes } = req.body;

        if (!Number.isInteger(quantity) || quantity <= 0) {
            return res.status(400).json({
                message: "Quantity must be a positive whole number"
            });
        }

        const myMedicine = await MyMedicine.findOne({
            _id: req.params.id,
            userId: req.user.userId
        });

        if (!myMedicine) {
            return res.status(404).json({
                message: "Medicine not found"
            });
        }

        myMedicine.quantity += quantity;

        if (expiryDate !== undefined) {
            myMedicine.expiryDate = expiryDate || null;
        }

        await myMedicine.save();

        await StockHistory.create({
            userId: req.user.userId,
            myMedicineId: myMedicine._id,
            action: "restocked",
            quantity,
            notes
        });

        res.status(200).json({
            message: "Medicine restocked successfully",
            myMedicine
        });

    } catch (error) {
        console.error("Restock medicine error:", error.message);
        res.status(500).json({ message: "Server error" });
    }
});

// Get stock history for a particular medicine
router.get("/:id/history", authMiddleware, async (req, res) => {
    try {
        const myMedicine = await MyMedicine.findOne({
            _id: req.params.id,
            userId: req.user.userId
        });

        if (!myMedicine) {
            return res.status(404).json({
                message: "Medicine not found"
            });
        }

        const history = await StockHistory.find({
            myMedicineId: myMedicine._id,
            userId: req.user.userId
        }).sort({ createdAt: -1 });

        res.status(200).json({ history });

    } catch (error) {
        console.error("Stock history error:", error.message);
        res.status(500).json({ message: "Server error" });
    }
});

// Update medicine details
router.put("/:id", authMiddleware, async (req, res) => {
    try {
        const {
            quantity,
            expiryDate,
            lowStockThreshold,
            notes,
            isActive
        } = req.body;

        const myMedicine = await MyMedicine.findOne({
            _id: req.params.id,
            userId: req.user.userId
        });

        if (!myMedicine) {
            return res.status(404).json({
                message: "Medicine not found"
            });
        }

        if (quantity !== undefined) {
            if (!Number.isFinite(quantity) || quantity < 0) {
                return res.status(400).json({
                    message: "Invalid quantity"
                });
            }
            myMedicine.quantity = quantity;
        }

        if (lowStockThreshold !== undefined) {
            if (
                !Number.isFinite(lowStockThreshold) ||
                lowStockThreshold < 0
            ) {
                return res.status(400).json({
                    message: "Invalid low-stock threshold"
                });
            }
            myMedicine.lowStockThreshold = lowStockThreshold;
        }

        if (expiryDate !== undefined) {
            const date = expiryDate ? new Date(expiryDate) : null;

            if (date && Number.isNaN(date.getTime())) {
                return res.status(400).json({
                    message: "Invalid expiry date"
                });
            }

            myMedicine.expiryDate = date;
        }

        if (notes !== undefined) myMedicine.notes = notes;
        if (isActive !== undefined) myMedicine.isActive = isActive;

        await myMedicine.save();

        res.status(200).json({
            message: "Medicine details updated successfully",
            myMedicine
        });

    } catch (error) {
        console.error("Update medicine error:", error.message);
        res.status(500).json({ message: "Server error" });
    }
});

module.exports = router;
