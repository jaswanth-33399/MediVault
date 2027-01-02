
import { useEffect, useState } from "react";

function MyMedicines() {
    const [medicines, setMedicines] = useState([]);
    const [error, setError] = useState("");
    const [editingMedicine, setEditingMedicine] = useState(null);
    const [message, setMessage] = useState("");
    const [filter, setFilter] = useState("all");
    const [saving, setSaving] = useState(false);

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
                setMedicines(data.medicines || []);
                setError("");
            } else {
                setError(data.message || "Unable to fetch medicines.");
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

        setEditingMedicine(previous => ({
            ...previous,
            [name]: value
        }));
    };

    const saveChanges = async (event) => {
        event.preventDefault();

        const token = localStorage.getItem("token");
        setSaving(true);
        setError("");
        setMessage("");

        try {
            const response = await fetch(
                `http://localhost:5000/api/my-medicines/${editingMedicine._id}`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        quantity: Number(editingMedicine.quantity),
                        lowStockThreshold: Number(
                            editingMedicine.lowStockThreshold
                        ),
                        expiryDate: editingMedicine.expiryDate || null,
                        notes: editingMedicine.notes
                    })
                }
            );

            const data = await response.json();

            if (response.ok) {
                setMessage("Medicine updated successfully!");
                setEditingMedicine(null);
                await fetchMyMedicines();
            } else {
                setError(data.message || "Unable to update medicine.");
            }
        } catch (error) {
            console.error(error);
            setError("Unable to update medicine.");
        } finally {
            setSaving(false);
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
                setError(data.message || "Unable to update medicine status.");
            }
        } catch (error) {
            console.error(error);
            setError("Unable to update medicine status.");
        }
    };

    const filteredMedicines = medicines.filter(item => {
        if (filter === "active") return item.isActive;
        if (filter === "inactive") return !item.isActive;
        return true;
    });

    const activeCount = medicines.filter(item => item.isActive).length;
    const inactiveCount = medicines.length - activeCount;
    const lowStockCount = medicines.filter(
        item => item.stockStatus === "low" && item.isActive
    ).length;
    const expiredCount = medicines.filter(
        item => item.expiryStatus === "expired" && item.isActive
    ).length;

    return (
        <div className="my-medicines-page">

            <div className="my-medicines-heading">
                <div>
                    <span className="medicines-eyebrow">YOUR HEALTH INVENTORY</span>
                    <h1>My Medicines</h1>
                    <p>Keep track of your medicines, stock and expiry dates.</p>
                </div>
                <div className="medicines-heading-icon">✚</div>
            </div>

            {error && <div className="medicines-alert error">{error}</div>}
            {message && <div className="medicines-alert success">{message}</div>}

            <section className="medicine-overview">
                <div className="overview-heading">
                    <div>
                        <h2>Medicine Overview</h2>
                        <p>A quick summary of your medicine inventory</p>
                    </div>
                </div>

                <div className="medicine-stat-grid">
                    <div className="medicine-stat-card">
                        <span className="stat-icon blue">▣</span>
                        <span className="stat-label">Total Medicines</span>
                        <strong>{medicines.length}</strong>
                    </div>

                    <div className="medicine-stat-card">
                        <span className="stat-icon green">✓</span>
                        <span className="stat-label">Active Medicines</span>
                        <strong>{activeCount}</strong>
                    </div>

                    <div className="medicine-stat-card">
                        <span className="stat-icon grey">○</span>
                        <span className="stat-label">Inactive Medicines</span>
                        <strong>{inactiveCount}</strong>
                    </div>

                    <div className="medicine-stat-card">
                        <span className="stat-icon orange">!</span>
                        <span className="stat-label">Low Stock</span>
                        <strong>{lowStockCount}</strong>
                    </div>

                    <div className="medicine-stat-card">
                        <span className="stat-icon red">⌛</span>
                        <span className="stat-label">Expired</span>
                        <strong>{expiredCount}</strong>
                    </div>
                </div>
            </section>

            <section className="medicine-list-section">
                <div className="medicine-list-heading">
                    <div>
                        <h2>Your Medicine Collection</h2>
                        <p>Manage and monitor your available medicines.</p>
                    </div>

                    <span className="medicine-count">
                        {filteredMedicines.length} medicines
                    </span>
                </div>

                <div className="medicine-filter-bar">
                    <button
                        className={filter === "all" ? "active" : ""}
                        onClick={() => setFilter("all")}
                    >
                        All Medicines
                    </button>

                    <button
                        className={filter === "active" ? "active" : ""}
                        onClick={() => setFilter("active")}
                    >
                        Active
                    </button>

                    <button
                        className={filter === "inactive" ? "active" : ""}
                        onClick={() => setFilter("inactive")}
                    >
                        Inactive
                    </button>
                </div>

                {filteredMedicines.length === 0 && (
                    <div className="medicines-empty">
                        <div className="empty-icon">▣</div>
                        <h3>No medicines found</h3>
                        <p>No medicines are available in this category.</p>
                    </div>
                )}

                <div className="medicine-card-grid">
                    {filteredMedicines.map(item => (
                        <div className="my-medicine-card" key={item._id}>

                            <div className="medicine-card-top">
                                <div className="medicine-card-icon">✚</div>

                                <span className={
                                    item.isActive
                                        ? "medicine-status active-status"
                                        : "medicine-status inactive-status"
                                }>
                                    {item.isActive ? "Active" : "Inactive"}
                                </span>
                            </div>

                            <h3>{item.medicineId?.name || "Medicine"}</h3>

                            <p className="medicine-common-uses">
                                {item.medicineId?.commonUses || "No description available"}
                            </p>

                            <div className="medicine-card-details">
                                <div className="medicine-detail-row">
                                    <span>Available quantity</span>
                                    <strong>{item.quantity}</strong>
                                </div>

                                <div className="medicine-detail-row">
                                    <span>Low-stock threshold</span>
                                    <strong>{item.lowStockThreshold}</strong>
                                </div>

                                <div className="medicine-detail-row">
                                    <span>Stock status</span>
                                    <span className={
                                        item.stockStatus === "low"
                                            ? "detail-warning"
                                            : "detail-normal"
                                    }>
                                        {item.stockStatus === "low"
                                            ? "⚠ Low Stock"
                                            : "✓ Normal"}
                                    </span>
                                </div>

                                <div className="medicine-detail-row">
                                    <span>Expiry date</span>
                                    <strong>
                                        {item.expiryDate
                                            ? new Date(item.expiryDate).toLocaleDateString()
                                            : "Not provided"}
                                    </strong>
                                </div>

                                <div className="medicine-detail-row">
                                    <span>Expiry status</span>
                                    <span className={
                                        item.expiryStatus === "expired"
                                            ? "detail-danger"
                                            : item.expiryStatus === "expiring-soon"
                                            ? "detail-warning"
                                            : "detail-normal"
                                    }>
                                        {item.expiryStatus === "expired"
                                            ? "● Expired"
                                            : item.expiryStatus === "expiring-soon"
                                            ? "● Expiring Soon"
                                            : "● Normal"}
                                    </span>
                                </div>

                                <div className="medicine-detail-row">
                                    <span>Source</span>
                                    <strong className="source-value">
                                        {item.source || "other"}
                                    </strong>
                                </div>
                            </div>

                            {item.notes && (
                                <div className="medicine-notes">
                                    <strong>Notes</strong>
                                    <p>{item.notes}</p>
                                </div>
                            )}

                            <div className="medicine-card-actions">
                                <button
                                    className="medicine-edit-button"
                                    onClick={() => startEditing(item)}
                                >
                                    Edit Medicine
                                </button>

                                <button
                                    className="medicine-toggle-button"
                                    onClick={() => toggleMedicineStatus(item)}
                                >
                                    {item.isActive ? "Deactivate" : "Reactivate"}
                                </button>
                            </div>

                        </div>
                    ))}
                </div>
            </section>

            {editingMedicine && (
                <div className="medicine-modal-overlay">
                    <div className="medicine-edit-modal">

                        <div className="medicine-modal-heading">
                            <div>
                                <span className="medicines-eyebrow">INVENTORY SETTINGS</span>
                                <h2>Edit Medicine</h2>
                                <p>Update your medicine details below.</p>
                            </div>

                            <button
                                type="button"
                                className="medicine-modal-close"
                                onClick={() => setEditingMedicine(null)}
                            >
                                ×
                            </button>
                        </div>

                        <form onSubmit={saveChanges}>
                            <div className="medicine-form-group">
                                <label>Available Quantity</label>
                                <input
                                    type="number"
                                    name="quantity"
                                    min="0"
                                    value={editingMedicine.quantity}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="medicine-form-group">
                                <label>Low-stock Threshold</label>
                                <input
                                    type="number"
                                    name="lowStockThreshold"
                                    min="0"
                                    value={editingMedicine.lowStockThreshold}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="medicine-form-group">
                                <label>Expiry Date</label>
                                <input
                                    type="date"
                                    name="expiryDate"
                                    value={editingMedicine.expiryDate}
                                    onChange={handleChange}
                                />
                            </div>

                            <div className="medicine-form-group">
                                <label>Notes</label>
                                <textarea
                                    name="notes"
                                    rows="3"
                                    value={editingMedicine.notes}
                                    onChange={handleChange}
                                    placeholder="Add any useful notes..."
                                />
                            </div>

                            <div className="medicine-modal-actions">
                                <button
                                    type="button"
                                    className="medicine-cancel-button"
                                    onClick={() => setEditingMedicine(null)}
                                    disabled={saving}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="medicine-save-button"
                                    disabled={saving}
                                >
                                    {saving ? "Saving..." : "Save Changes"}
                                </button>
                            </div>
                        </form>

                    </div>
                </div>
            )}

        </div>
    );
}

export default MyMedicines;
