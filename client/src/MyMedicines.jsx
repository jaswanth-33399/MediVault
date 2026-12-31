
import { useEffect, useState } from "react";

function MyMedicines() {
    const [medicines, setMedicines] = useState([]);
    const [error, setError] = useState("");
    const [editingMedicine, setEditingMedicine] = useState(null);
    const [message, setMessage] = useState("");
    const [filter, setFilter] = useState("all");

    const fetchMyMedicines = async () => {
        const token = localStorage.getItem("token");

        if (!token) {
            setError("Please login first.");
            return;
        }

        try {
            const response = await fetch(
                "http://localhost:5000/api/my-medicines",
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (response.ok) {
                setMedicines(data.medicines);
                setError("");
            } else {
                setError(data.message);
            }
        } catch (error) {
            console.error(error);
            setError("Unable to connect to server.");
        }
    };

    useEffect(() => {
        fetchMyMedicines();
    }, []);

    const startEditing = (item) => {
        setEditingMedicine({
            _id: item._id,
            quantity: item.quantity,
            lowStockThreshold: item.lowStockThreshold,
            expiryDate: item.expiryDate
                ? item.expiryDate.split("T")[0]
                : "",
            notes: item.notes || ""
        });

        setMessage("");
        setError("");
    };

    const handleChange = (event) => {
        const { name, value } = event.target;

        setEditingMedicine((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    const saveChanges = async (event) => {
        event.preventDefault();

        const token = localStorage.getItem("token");

        const updateBody = {
            quantity: Number(editingMedicine.quantity),
            lowStockThreshold: Number(
                editingMedicine.lowStockThreshold
            ),
            expiryDate: editingMedicine.expiryDate || null,
            notes: editingMedicine.notes
        };

        try {
            const response = await fetch(
                `http://localhost:5000/api/my-medicines/${editingMedicine._id}`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify(updateBody)
                }
            );

            const data = await response.json();

            if (response.ok) {
                setMessage("Medicine updated successfully!");
                setEditingMedicine(null);
                await fetchMyMedicines();
            } else {
                setError(data.message);
            }
        } catch (error) {
            console.error(error);
            setError("Unable to update medicine.");
        }
    };

    const toggleMedicineStatus = async (item) => {
        const token = localStorage.getItem("token");

        try {
            const response = await fetch(
                `http://localhost:5000/api/my-medicines/${item._id}`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        isActive: !item.isActive
                    })
                }
            );

            const data = await response.json();

            if (response.ok) {
                setMessage(
                    item.isActive
                        ? "Medicine deactivated successfully!"
                        : "Medicine reactivated successfully!"
                );

                setError("");
                await fetchMyMedicines();
            } else {
                setError(data.message);
            }
        } catch (error) {
            console.error(error);
            setError("Unable to update medicine status.");
        }
    };

    const filteredMedicines = medicines.filter((item) => {
        if (filter === "active") {
            return item.isActive;
        }

        if (filter === "inactive") {
            return !item.isActive;
        }

        return true;
    });

    const activeCount = medicines.filter(
        (item) => item.isActive
    ).length;

    const inactiveCount = medicines.filter(
        (item) => !item.isActive
    ).length;

    return (
        <div>
            <h2>My Medicines</h2>

            {error && <p>{error}</p>}
            {message && <p>{message}</p>}

            <h3>Medicine Overview</h3>

            <p>Total Medicines: {medicines.length}</p>
            <p>Active Medicines: {activeCount}</p>
            <p>Inactive Medicines: {inactiveCount}</p>

            <hr />

            <h3>Filter Medicines</h3>

            <button onClick={() => setFilter("all")}>
                All Medicines
            </button>

            {" "}

            <button onClick={() => setFilter("active")}>
                Active Medicines
            </button>

            {" "}

            <button onClick={() => setFilter("inactive")}>
                Inactive Medicines
            </button>

            <hr />

            {filteredMedicines.length === 0 && (
                <p>No medicines found in this category.</p>
            )}

            {filteredMedicines.map((item) => (
                <div key={item._id}>
                    <h3>{item.medicineId.name}</h3>

                    <p>
                        <strong>Common Uses:</strong>{" "}
                        {item.medicineId.commonUses}
                    </p>

                    <p>
                        <strong>Quantity:</strong>{" "}
                        {item.quantity}
                    </p>

                    <p>
                        <strong>Low-stock Threshold:</strong>{" "}
                        {item.lowStockThreshold}
                    </p>

                    <p>
                        <strong>Stock Status:</strong>{" "}
                        {item.stockStatus === "low"
                            ? "⚠️ Low Stock"
                            : "✅ Normal"}
                    </p>

                    <p>
                        <strong>Expiry Date:</strong>{" "}
                        {item.expiryDate
                            ? new Date(
                                  item.expiryDate
                              ).toLocaleDateString()
                            : "Not provided"}
                    </p>

                    <p>
                        <strong>Expiry Status:</strong>{" "}
                        {item.expiryStatus === "expired"
                            ? "🔴 Expired"
                            : item.expiryStatus === "expiring-soon"
                            ? "🟠 Expiring Soon"
                            : "🟢 Normal"}
                    </p>

                    <p>
                        <strong>Source:</strong>{" "}
                        {item.source}
                    </p>

                    <p>
                        <strong>Medicine Status:</strong>{" "}
                        {item.isActive
                            ? "🟢 Active"
                            : "⚪ Inactive"}
                    </p>

                    {item.notes && (
                        <p>
                            <strong>Notes:</strong>{" "}
                            {item.notes}
                        </p>
                    )}

                    <button
                        onClick={() => startEditing(item)}
                    >
                        Edit Medicine
                    </button>

                    {" "}

                    <button
                        onClick={() => toggleMedicineStatus(item)}
                    >
                        {item.isActive
                            ? "Deactivate"
                            : "Reactivate"}
                    </button>

                    <hr />
                </div>
            ))}

            {editingMedicine && (
                <div>
                    <h2>Edit Medicine</h2>

                    <form onSubmit={saveChanges}>
                        <label>Quantity:</label>

                        <input
                            type="number"
                            name="quantity"
                            min="0"
                            value={editingMedicine.quantity}
                            onChange={handleChange}
                            required
                        />

                        <br /><br />

                        <label>Low-stock Threshold:</label>

                        <input
                            type="number"
                            name="lowStockThreshold"
                            min="0"
                            value={editingMedicine.lowStockThreshold}
                            onChange={handleChange}
                            required
                        />

                        <br /><br />

                        <label>Expiry Date:</label>

                        <input
                            type="date"
                            name="expiryDate"
                            value={editingMedicine.expiryDate}
                            onChange={handleChange}
                        />

                        <br /><br />

                        <label>Notes:</label>

                        <textarea
                            name="notes"
                            value={editingMedicine.notes}
                            onChange={handleChange}
                        />

                        <br /><br />

                        <button type="submit">
                            Save Changes
                        </button>

                        {" "}

                        <button
                            type="button"
                            onClick={() =>
                                setEditingMedicine(null)
                            }
                        >
                            Cancel
                        </button>
                    </form>
                </div>
            )}
        </div>
    );
}

export default MyMedicines;
