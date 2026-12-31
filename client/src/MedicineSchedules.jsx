
import { useEffect, useState } from "react";

function MedicineSchedules() {
    const [medicines, setMedicines] = useState([]);
    const [schedules, setSchedules] = useState([]);

    const [myMedicineId, setMyMedicineId] = useState("");
    const [dosage, setDosage] = useState("");
    const [reminderTimes, setReminderTimes] = useState(["08:00"]);
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");
    const [instructions, setInstructions] = useState("");

    const [editingId, setEditingId] = useState(null);
    const [filter, setFilter] = useState("all");

    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const token = localStorage.getItem("token");

    useEffect(() => {
        fetchMedicines();
        fetchSchedules();
    }, []);

    const fetchMedicines = async () => {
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

            if (!response.ok) {
                throw new Error(data.message || "Failed to load medicines");
            }

            setMedicines(data.myMedicines || data.medicines || []);
        } catch (err) {
            setError(err.message);
        }
    };

    const fetchSchedules = async () => {
        try {
            const response = await fetch(
                "http://localhost:5000/api/medicine-schedules",
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Failed to load schedules");
            }

            setSchedules(data.schedules || []);
        } catch (err) {
            setError(err.message);
        }
    };

    const resetForm = () => {
        setEditingId(null);
        setMyMedicineId("");
        setDosage("");
        setReminderTimes(["08:00"]);
        setStartDate("");
        setEndDate("");
        setInstructions("");
    };

    const addReminderTime = () => {
        setReminderTimes([...reminderTimes, ""]);
    };

    const updateReminderTime = (index, value) => {
        const updatedTimes = [...reminderTimes];
        updatedTimes[index] = value;
        setReminderTimes(updatedTimes);
    };

    const removeReminderTime = (index) => {
        if (reminderTimes.length === 1) return;

        setReminderTimes(
            reminderTimes.filter((_, i) => i !== index)
        );
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setMessage("");
        setError("");

        if (!editingId && !myMedicineId) {
            setError("Please select a medicine.");
            return;
        }

        if (!dosage.trim() || !startDate) {
            setError("Please enter dosage and start date.");
            return;
        }

        if (reminderTimes.length === 0 ||
            reminderTimes.some(time => !time)) {
            setError("Please enter valid reminder times.");
            return;
        }

        if (endDate && endDate < startDate) {
            setError("End date cannot be before start date.");
            return;
        }

        try {
            setLoading(true);

            const body = {
                dosage,
                reminderTimes,
                startDate,
                endDate: endDate || null,
                instructions
            };

            if (!editingId) {
                body.myMedicineId = myMedicineId;
            }

            const response = await fetch(
                editingId
                    ? `http://localhost:5000/api/medicine-schedules/${editingId}`
                    : "http://localhost:5000/api/medicine-schedules",
                {
                    method: editingId ? "PUT" : "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify(body)
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Failed to save schedule");
            }

            setMessage(
                editingId
                    ? "Schedule updated successfully!"
                    : "Schedule created successfully!"
            );

            resetForm();
            await fetchSchedules();

        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleEdit = (schedule) => {
        setEditingId(schedule._id);
        setMyMedicineId(schedule.myMedicineId?._id || "");
        setDosage(schedule.dosage);
        setReminderTimes([...schedule.reminderTimes]);

        setStartDate(
            schedule.startDate
                ? schedule.startDate.substring(0, 10)
                : ""
        );

        setEndDate(
            schedule.endDate
                ? schedule.endDate.substring(0, 10)
                : ""
        );

        setInstructions(schedule.instructions || "");

        setMessage("");
        setError("");

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    };

    const toggleScheduleStatus = async (schedule) => {
        setMessage("");
        setError("");

        try {
            const response = await fetch(
                `http://localhost:5000/api/medicine-schedules/${schedule._id}`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        isActive: !schedule.isActive
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Failed to update status");
            }

            setMessage(
                schedule.isActive
                    ? "Schedule deactivated successfully!"
                    : "Schedule reactivated successfully!"
            );

            await fetchSchedules();

        } catch (err) {
            setError(err.message);
        }
    };

    const getMedicineName = (schedule) => {
        return (
            schedule.myMedicineId?.medicineId?.name ||
            schedule.myMedicineId?.medicineId?.medicineName ||
            "Medicine"
        );
    };

    const filteredSchedules = schedules.filter(schedule => {
        if (filter === "active") return schedule.isActive;
        if (filter === "inactive") return !schedule.isActive;
        return true;
    });

    return (
        <div className="schedule-page">

            <h1>Medicine Schedules</h1>
            <p>Manage your medicine timings and reminders.</p>

            {message && <p style={{ color: "green" }}>{message}</p>}
            {error && <p style={{ color: "red" }}>{error}</p>}

            <div className="schedule-form">

                <h2>
                    {editingId ? "Edit Schedule" : "Create New Schedule"}
                </h2>

                <form onSubmit={handleSubmit}>

                    {!editingId && (
                        <>
                            <label>Select Medicine</label>

                            <select
                                value={myMedicineId}
                                onChange={(e) => setMyMedicineId(e.target.value)}
                                required
                            >
                                <option value="">Choose medicine</option>

                                {medicines
                                    .filter(medicine => medicine.isActive)
                                    .map(medicine => (
                                        <option
                                            key={medicine._id}
                                            value={medicine._id}
                                        >
                                            {medicine.medicineId?.name ||
                                                medicine.medicineId?.medicineName ||
                                                "Medicine"}
                                        </option>
                                    ))}
                            </select>
                        </>
                    )}

                    <label>Dosage</label>

                    <input
                        type="text"
                        placeholder="Example: 500 mg"
                        value={dosage}
                        onChange={(e) => setDosage(e.target.value)}
                        required
                    />

                    <label>Reminder Times</label>

                    {reminderTimes.map((time, index) => (
                        <div key={index} className="reminder-time">

                            <input
                                type="time"
                                value={time}
                                onChange={(e) =>
                                    updateReminderTime(index, e.target.value)
                                }
                                required
                            />

                            <button
                                type="button"
                                onClick={() => removeReminderTime(index)}
                            >
                                Remove
                            </button>

                        </div>
                    ))}

                    <button type="button" onClick={addReminderTime}>
                        + Add Reminder Time
                    </button>

                    <label>Start Date</label>

                    <input
                        type="date"
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                        required
                    />

                    <label>End Date</label>

                    <input
                        type="date"
                        value={endDate}
                        min={startDate || undefined}
                        onChange={(e) => setEndDate(e.target.value)}
                    />

                    <label>Instructions</label>

                    <textarea
                        placeholder="Example: After food"
                        value={instructions}
                        onChange={(e) => setInstructions(e.target.value)}
                    />

                    <button type="submit" disabled={loading}>
                        {loading
                            ? "Saving..."
                            : editingId
                                ? "Update Schedule"
                                : "Create Schedule"}
                    </button>

                    {editingId && (
                        <button
                            type="button"
                            onClick={resetForm}
                        >
                            Cancel Editing
                        </button>
                    )}

                </form>
            </div>

            <div className="saved-schedules">

                <h2>Saved Schedules</h2>

                <div className="schedule-filters">

                    <button onClick={() => setFilter("all")}>
                        All ({schedules.length})
                    </button>

                    <button onClick={() => setFilter("active")}>
                        Active ({schedules.filter(s => s.isActive).length})
                    </button>

                    <button onClick={() => setFilter("inactive")}>
                        Inactive ({schedules.filter(s => !s.isActive).length})
                    </button>

                </div>

                {filteredSchedules.length === 0 ? (
                    <p>No schedules found.</p>
                ) : (
                    filteredSchedules.map(schedule => (

                        <div className="schedule-card" key={schedule._id}>

                            <h3>{getMedicineName(schedule)}</h3>

                            <p>
                                <strong>Dosage:</strong> {schedule.dosage}
                            </p>

                            <p>
                                <strong>Reminder Times:</strong>{" "}
                                {schedule.reminderTimes.join(", ")}
                            </p>

                            <p>
                                <strong>Start Date:</strong>{" "}
                                {new Date(schedule.startDate).toLocaleDateString()}
                            </p>

                            <p>
                                <strong>End Date:</strong>{" "}
                                {schedule.endDate
                                    ? new Date(schedule.endDate).toLocaleDateString()
                                    : "Not specified"}
                            </p>

                            <p>
                                <strong>Instructions:</strong>{" "}
                                {schedule.instructions || "None"}
                            </p>

                            <p>
                                <strong>Status:</strong>{" "}
                                {schedule.isActive ? "Active" : "Inactive"}
                            </p>

                            <div className="schedule-actions">

                                <button
                                    type="button"
                                    onClick={() => handleEdit(schedule)}
                                    disabled={!schedule.isActive}
                                >
                                    Edit
                                </button>

                                <button
                                    type="button"
                                    onClick={() => toggleScheduleStatus(schedule)}
                                >
                                    {schedule.isActive
                                        ? "Deactivate"
                                        : "Reactivate"}
                                </button>

                            </div>

                        </div>

                    ))
                )}

            </div>

        </div>
    );
}

export default MedicineSchedules;
