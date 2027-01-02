
import { useEffect, useState } from "react";

const emptyMedicine = {
    medicineId: "",
    dosage: "",
    frequency: "",
    duration: "",
    quantity: "1",
    instructions: ""
};

function Prescriptions() {
    const [prescriptions, setPrescriptions] = useState([]);
    const [selectedPrescription, setSelectedPrescription] = useState(null);
    const [catalogue, setCatalogue] = useState([]);

    const [showNewMedicineForm, setShowNewMedicineForm] = useState(false);
    const [newMedicineForIndex, setNewMedicineForIndex] = useState(null);
    const [newMedicine, setNewMedicine] = useState({
        name: "",
        commonUses: "",
        description: ""
    });
    const [addingMedicine, setAddingMedicine] = useState(false);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [detailsLoading, setDetailsLoading] = useState(false);

    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    const [deleteConfirmation, setDeleteConfirmation] = useState(null);

    const [showForm, setShowForm] = useState(false);
    const [editingPrescriptionId, setEditingPrescriptionId] = useState(null);

    const [prescriptionDate, setPrescriptionDate] = useState(
        new Date().toISOString().split("T")[0]
    );
    const [doctorName, setDoctorName] = useState("");
    const [notes, setNotes] = useState("");
    const [medicineEntries, setMedicineEntries] = useState([
        { ...emptyMedicine }
    ]);

    const [editingMedicineId, setEditingMedicineId] = useState(null);
    const [editingMedicine, setEditingMedicine] = useState({
        ...emptyMedicine
    });

    const token = localStorage.getItem("token");

    const authHeaders = {
        Authorization: `Bearer ${token}`
    };

    const formatDate = (date) => {
        if (!date) return "Date not provided";

        return new Date(date).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    };

    const fetchPrescriptions = async () => {
        try {
            const response = await fetch(
                "http://localhost:5000/api/prescriptions",
                { headers: authHeaders }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to fetch prescriptions.");
            }

            setPrescriptions(data.prescriptions || []);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const fetchCatalogue = async () => {
        try {
            const response = await fetch(
                "http://localhost:5000/api/medicines"
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to load medicine catalogue.");
            }

            setCatalogue(data.medicines || []);
        } catch (err) {
            setError(err.message);
        }
    };

    const openNewMedicineForm = (index) => {
        setNewMedicineForIndex(index);
        setNewMedicine({
            name: "",
            commonUses: "",
            description: ""
        });
        setShowNewMedicineForm(true);
        setError("");
    };

    const saveNewMedicine = async () => {

        if (!newMedicine.name.trim()) {
            setError("Please enter a medicine name.");
            return;
        }

        setAddingMedicine(true);
        setError("");

        try {
            const response = await fetch(
                "http://localhost:5000/api/medicines",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        name: newMedicine.name.trim(),
                        commonUses: newMedicine.commonUses.trim() || "Not specified",
                        description: newMedicine.description.trim()
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Unable to add new medicine."
                );
            }

            const createdMedicine = data.medicine;

            setCatalogue(previous => {
                const alreadyExists = previous.some(
                    medicine => medicine._id === createdMedicine._id
                );

                return alreadyExists
                    ? previous
                    : [...previous, createdMedicine].sort((a, b) =>
                        a.name.localeCompare(b.name)
                    );
            });

            updateMedicineRow(
                newMedicineForIndex,
                "medicineId",
                createdMedicine._id
            );

            setShowNewMedicineForm(false);
            setNewMedicineForIndex(null);
            setMessage(`${createdMedicine.name} added to the medicine catalogue!`);

        } catch (err) {
            setError(err.message);
        } finally {
            setAddingMedicine(false);
        }
    };


    useEffect(() => {
        if (!token) {
            setError("Please login first.");
            setLoading(false);
            return;
        }

        fetchPrescriptions();
        fetchCatalogue();
    }, []);

    const viewPrescription = async (prescriptionId) => {
        setDetailsLoading(true);
        setError("");

        try {
            const response = await fetch(
                `http://localhost:5000/api/prescriptions/${prescriptionId}`,
                { headers: authHeaders }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to load prescription details.");
            }

            setSelectedPrescription(data);
        } catch (err) {
            setError(err.message);
        } finally {
            setDetailsLoading(false);
        }
    };

    const resetForm = () => {
        setPrescriptionDate(new Date().toISOString().split("T")[0]);
        setDoctorName("");
        setNotes("");
        setMedicineEntries([{ ...emptyMedicine }]);
        setEditingPrescriptionId(null);
        setShowNewMedicineForm(false);
        setNewMedicineForIndex(null);
        setShowForm(false);
    };

    const openAddForm = () => {
        setError("");
        setMessage("");
        setSelectedPrescription(null);
        setEditingPrescriptionId(null);
        setPrescriptionDate(new Date().toISOString().split("T")[0]);
        setDoctorName("");
        setNotes("");
        setMedicineEntries([{ ...emptyMedicine }]);
        setShowForm(true);
    };

    const addMedicineRow = () => {
        setMedicineEntries(previous => [
            ...previous,
            { ...emptyMedicine }
        ]);
    };

    const removeMedicineRow = (index) => {
        if (medicineEntries.length === 1) return;

        setMedicineEntries(previous =>
            previous.filter((_, i) => i !== index)
        );
    };

    const updateMedicineRow = (index, field, value) => {
        setMedicineEntries(previous =>
            previous.map((item, i) =>
                i === index
                    ? { ...item, [field]: value }
                    : item
            )
        );
    };

    const validateMedicine = (item) => {
        if (
            !item.medicineId ||
            !item.dosage.trim() ||
            !item.frequency.trim() ||
            item.quantity === ""
        ) {
            return "Select a medicine and fill in its dosage, frequency and quantity.";
        }

        const quantity = Number(item.quantity);

        if (!Number.isSafeInteger(quantity) || quantity < 0) {
            return "Medicine quantity must be a non-negative whole number.";
        }

        return "";
    };

    const savePrescription = async (event) => {
        event.preventDefault();

        setError("");
        setMessage("");

        if (!prescriptionDate) {
            setError("Please select a prescription date.");
            return;
        }

        const isEditing = Boolean(editingPrescriptionId);

        // Medicine fields are required only when creating a new prescription.
        // Existing prescription medicines are edited separately in the details view.
        if (!isEditing) {
            if (medicineEntries.length === 0) {
                setError("Please add at least one medicine.");
                return;
            }

            for (const item of medicineEntries) {
                const validationError = validateMedicine(item);

                if (validationError) {
                    setError(validationError);
                    return;
                }
            }
        }

        setSaving(true);

        try {
            let prescriptionId = editingPrescriptionId;

            if (!editingPrescriptionId) {
                // Create prescription first
                const response = await fetch(
                    "http://localhost:5000/api/prescriptions",
                    {
                        method: "POST",
                        headers: {
                            ...authHeaders,
                            "Content-Type": "application/json"
                        },
                        body: JSON.stringify({
                            prescriptionDate,
                            doctorName,
                            notes
                        })
                    }
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || "Unable to create prescription.");
                }

                prescriptionId = data.prescription._id;

                // Add each medicine to the newly created prescription
                for (const item of medicineEntries) {
                    const medicineResponse = await fetch(
                        "http://localhost:5000/api/prescription-medicines",
                        {
                            method: "POST",
                            headers: {
                                ...authHeaders,
                                "Content-Type": "application/json"
                            },
                            body: JSON.stringify({
                                prescriptionId,
                                medicineId: item.medicineId,
                                dosage: item.dosage,
                                frequency: item.frequency,
                                duration: item.duration,
                                quantity: Number(item.quantity),
                                instructions: item.instructions
                            })
                        }
                    );

                    const medicineData = await medicineResponse.json();

                    if (!medicineResponse.ok) {
                        throw new Error(
                            `Prescription was created, but a medicine could not be added: ${
                                medicineData.message || "Unknown error"
                            }. Open the prescription and add the missing medicine.`
                        );
                    }
                }

                setMessage("Prescription and all medicines saved successfully!");

            } else {
                // Update existing prescription information
                const response = await fetch(
                    `http://localhost:5000/api/prescriptions/${prescriptionId}`,
                    {
                        method: "PUT",
                        headers: {
                            ...authHeaders,
                            "Content-Type": "application/json"
                        },
                        body: JSON.stringify({
                            prescriptionDate,
                            doctorName,
                            notes
                        })
                    }
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || "Unable to update prescription.");
                }

                // Existing medicine entries are managed separately in details view
                setMessage("Prescription details updated successfully!");
            }

            resetForm();
            await fetchPrescriptions();

            if (isEditing) {
                await viewPrescription(prescriptionId);
            }

        } catch (err) {
            setError(err.message);
            await fetchPrescriptions();
        } finally {
            setSaving(false);
        }
    };

    const openEditPrescription = (prescription) => {
        setSelectedPrescription(null);
        setPrescriptionDate(
            new Date(prescription.prescriptionDate)
                .toISOString()
                .split("T")[0]
        );
        setDoctorName(prescription.doctorName || "");
        setNotes(prescription.notes || "");
        setEditingPrescriptionId(prescription._id);
        setMedicineEntries([{ ...emptyMedicine }]);
        setError("");
        setMessage("");
        setShowForm(true);
    };

    const deletePrescription = (prescriptionId) => {
        setDeleteConfirmation({
            type: "prescription",
            id: prescriptionId,
            title: "Delete prescription?",
            message: "This will permanently delete this prescription and all its prescribed medicine entries. This action cannot be undone."
        });
    };

    const startEditMedicine = (item) => {
        setEditingMedicineId(item._id);
        setEditingMedicine({
            medicineId: item.medicineId?._id || "",
            dosage: item.dosage || "",
            frequency: item.frequency || "",
            duration: item.duration || "",
            quantity: String(item.quantity ?? 0),
            instructions: item.instructions || ""
        });
        setError("");
    };

    const updateEditingMedicine = (field, value) => {
        setEditingMedicine(previous => ({
            ...previous,
            [field]: value
        }));
    };

    const saveMedicineEdit = async (event) => {
        event.preventDefault();

        const validationError = validateMedicine(editingMedicine);

        if (validationError) {
            setError(validationError);
            return;
        }

        setSaving(true);
        setError("");

        try {
            const response = await fetch(
                `http://localhost:5000/api/prescription-medicines/${editingMedicineId}`,
                {
                    method: "PUT",
                    headers: {
                        ...authHeaders,
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        ...editingMedicine,
                        quantity: Number(editingMedicine.quantity)
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to update medicine.");
            }

            setEditingMedicineId(null);
            setMessage("Prescribed medicine updated successfully!");

            await viewPrescription(selectedPrescription.prescription._id);

        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    };

    const removePrescriptionMedicine = (itemId) => {
        setDeleteConfirmation({
            type: "medicine",
            id: itemId,
            title: "Remove prescribed medicine?",
            message: "This will remove this medicine entry from this prescription. Your medicine catalogue and My Medicines stock will not be deleted."
        });
    };

    const confirmDelete = async () => {
        if (!deleteConfirmation) return;

        const { type, id } = deleteConfirmation;
        const isPrescription = type === "prescription";

        setSaving(true);
        setError("");
        setMessage("");

        try {
            const response = await fetch(
                isPrescription
                    ? `http://localhost:5000/api/prescriptions/${id}`
                    : `http://localhost:5000/api/prescription-medicines/${id}`,
                {
                    method: "DELETE",
                    headers: authHeaders
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message ||
                    (isPrescription
                        ? "Unable to delete prescription."
                        : "Unable to remove medicine.")
                );
            }

            setDeleteConfirmation(null);

            if (isPrescription) {
                setMessage("Prescription deleted successfully.");
                setSelectedPrescription(null);
                await fetchPrescriptions();
            } else {
                setMessage("Medicine removed from prescription.");
                await viewPrescription(selectedPrescription.prescription._id);
            }
        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    };

    const activePrescription = selectedPrescription?.prescription;
    const prescribedMedicines = selectedPrescription?.medicines || [];

    return (
        <div className="prescriptions-page">

            <div className="prescriptions-heading">
                <div>
                    <span className="prescriptions-eyebrow">
                        YOUR MEDICAL HISTORY
                    </span>

                    <h1>My Prescriptions</h1>

                    <p>
                        Save, manage and review your doctor prescriptions.
                    </p>
                </div>

                <button
                    className="prescriptions-add-button"
                    onClick={openAddForm}
                >
                    <span>+</span> Add Prescription
                </button>
            </div>

            {error && (
                <div className="prescriptions-alert">
                    {error}
                </div>
            )}

            {message && (
                <div className="prescriptions-success">
                    {message}
                </div>
            )}

            <div className="prescriptions-overview">
                <div className="prescriptions-overview-icon">▤</div>

                <div>
                    <span>Total Prescriptions</span>
                    <h2>{prescriptions.length}</h2>
                </div>
            </div>

            <section className="prescription-list-section">
                <div className="prescription-list-heading">
                    <div>
                        <h2>Prescription History</h2>
                        <p>Your saved prescriptions in one place.</p>
                    </div>

                    <span className="prescription-count">
                        {prescriptions.length}{" "}
                        {prescriptions.length === 1
                            ? "prescription"
                            : "prescriptions"}
                    </span>
                </div>

                {loading ? (
                    <div className="prescription-empty">
                        Loading prescriptions...
                    </div>
                ) : prescriptions.length === 0 ? (
                    <div className="prescription-empty">
                        <div className="prescription-empty-icon">▤</div>
                        <h3>No prescriptions yet</h3>
                        <p>Add your first prescription to get started.</p>
                        <button
                            className="prescriptions-primary-button"
                            onClick={openAddForm}
                        >
                            Add Your First Prescription
                        </button>
                    </div>
                ) : (
                    <div className="prescription-card-grid">
                        {prescriptions.map(prescription => (
                            <div
                                className="prescription-card"
                                key={prescription._id}
                            >
                                <div className="prescription-card-top">
                                    <div className="prescription-card-icon">
                                        ▤
                                    </div>

                                    <span className="prescription-date-badge">
                                        {formatDate(prescription.prescriptionDate)}
                                    </span>
                                </div>

                                <h3>Doctor Prescription</h3>

                                <div className="prescription-doctor">
                                    <span>Doctor</span>
                                    <strong>
                                        {prescription.doctorName || "Not provided"}
                                    </strong>
                                </div>

                                {prescription.notes && (
                                    <div className="prescription-notes-preview">
                                        <strong>Notes</strong>
                                        <p>{prescription.notes}</p>
                                    </div>
                                )}

                                <button
                                    className="view-prescription-button"
                                    onClick={() => viewPrescription(prescription._id)}
                                    disabled={detailsLoading}
                                >
                                    View Prescription <span>→</span>
                                </button>

                                <div className="prescription-card-actions">
                                    <button
                                        onClick={() =>
                                            openEditPrescription(prescription)
                                        }
                                    >
                                        Edit
                                    </button>

                                    <button
                                        onClick={() =>
                                            deletePrescription(prescription._id)
                                        }
                                    >
                                        Delete
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </section>

            {/* Add or edit prescription form */}
            {showForm && (
                <div className="prescription-modal-overlay">
                    <div className="prescription-details-modal prescription-form-modal">

                        <div className="prescription-modal-heading">
                            <div>
                                <span className="prescriptions-eyebrow">
                                    PRESCRIPTION MANAGEMENT
                                </span>

                                <h2>
                                    {editingPrescriptionId
                                        ? "Edit Prescription"
                                        : "Add New Prescription"}
                                </h2>

                                <p>
                                    Enter the doctor's details and prescribed medicines.
                                </p>
                            </div>

                            <button
                                className="prescription-close-button"
                                type="button"
                                onClick={resetForm}
                            >
                                ×
                            </button>
                        </div>

                        <form onSubmit={savePrescription}>
                            <div className="prescription-form-grid">

                                <div className="prescription-form-group">
                                    <label>Prescription Date *</label>
                                    <input
                                        type="date"
                                        value={prescriptionDate}
                                        onChange={e =>
                                            setPrescriptionDate(e.target.value)
                                        }
                                        required
                                    />
                                </div>

                                <div className="prescription-form-group">
                                    <label>Doctor Name</label>
                                    <input
                                        type="text"
                                        value={doctorName}
                                        onChange={e =>
                                            setDoctorName(e.target.value)
                                        }
                                        placeholder="Enter doctor's name"
                                    />
                                </div>

                            </div>

                            <div className="prescription-form-group">
                                <label>Prescription Notes</label>
                                <textarea
                                    rows="3"
                                    value={notes}
                                    onChange={e => setNotes(e.target.value)}
                                    placeholder="Add prescription notes..."
                                />
                            </div>

                            {!editingPrescriptionId && (
                                <>
                                    <div className="prescription-form-section-heading">
                                        <div>
                                            <h3>Prescribed Medicines</h3>
                                            <p>Add one or more medicines.</p>
                                        </div>

                                        <button
                                            type="button"
                                            onClick={addMedicineRow}
                                        >
                                            + Add Medicine
                                        </button>
                                    </div>

                                    {medicineEntries.map((item, index) => (
                                        <div
                                            className="prescription-medicine-form-card"
                                            key={index}
                                        >
                                            <div className="prescription-medicine-form-heading">
                                                <strong>Medicine {index + 1}</strong>

                                                {medicineEntries.length > 1 && (
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            removeMedicineRow(index)
                                                        }
                                                    >
                                                        Remove
                                                    </button>
                                                )}
                                            </div>

                                            <div className="prescription-form-group">
                                                <label>Medicine *</label>

                                                <select
                                                    value={item.medicineId}
                                                    onChange={e =>
                                                        updateMedicineRow(
                                                            index,
                                                            "medicineId",
                                                            e.target.value
                                                        )
                                                    }
                                                    required
                                                >
                                                    <option value="">
                                                        Select a medicine
                                                    </option>

                                                    {catalogue.map(medicine => (
                                                        <option
                                                            key={medicine._id}
                                                            value={medicine._id}
                                                        >
                                                            {medicine.name}
                                                        </option>
                                                    ))}
                                                </select>

                                                <button
                                                    type="button"
                                                    className="add-new-medicine-link"
                                                    onClick={() => openNewMedicineForm(index)}
                                                >
                                                    + Can't find your medicine? Add new medicine
                                                </button>

                                                {catalogue.length === 0 && (
                                                    <small>
                                                        No medicines found in the catalogue.
                                                        Add a medicine through Medicine Search first.
                                                    </small>
                                                )}
                                            </div>

                                            <div className="prescription-form-grid">
                                                <div className="prescription-form-group">
                                                    <label>Dosage *</label>
                                                    <input
                                                        value={item.dosage}
                                                        onChange={e =>
                                                            updateMedicineRow(
                                                                index,
                                                                "dosage",
                                                                e.target.value
                                                            )
                                                        }
                                                        placeholder="Example: 500 mg"
                                                        required
                                                    />
                                                </div>

                                                <div className="prescription-form-group">
                                                    <label>Frequency *</label>
                                                    <input
                                                        value={item.frequency}
                                                        onChange={e =>
                                                            updateMedicineRow(
                                                                index,
                                                                "frequency",
                                                                e.target.value
                                                            )
                                                        }
                                                        placeholder="Example: Twice a day"
                                                        required
                                                    />
                                                </div>

                                                <div className="prescription-form-group">
                                                    <label>Duration</label>
                                                    <input
                                                        value={item.duration}
                                                        onChange={e =>
                                                            updateMedicineRow(
                                                                index,
                                                                "duration",
                                                                e.target.value
                                                            )
                                                        }
                                                        placeholder="Example: 5 days"
                                                    />
                                                </div>

                                                <div className="prescription-form-group">
                                                    <label>Quantity *</label>
                                                    <input
                                                        type="number"
                                                        min="0"
                                                        step="1"
                                                        value={item.quantity}
                                                        onChange={e =>
                                                            updateMedicineRow(
                                                                index,
                                                                "quantity",
                                                                e.target.value
                                                            )
                                                        }
                                                        required
                                                    />
                                                </div>
                                            </div>

                                            <div className="prescription-form-group">
                                                <label>Medicine Instructions</label>
                                                <textarea
                                                    rows="2"
                                                    value={item.instructions}
                                                    onChange={e =>
                                                        updateMedicineRow(
                                                            index,
                                                            "instructions",
                                                            e.target.value
                                                        )
                                                    }
                                                    placeholder="Example: After food"
                                                />
                                            </div>
                                        </div>
                                    ))}

                                    {showNewMedicineForm && (
                                        <div className="new-medicine-form">
                                            <div className="new-medicine-form-heading">
                                                <div>
                                                    <h3>Add New Medicine</h3>
                                                    <p>Register a medicine in your MediVault catalogue.</p>
                                                </div>

                                                <button
                                                    type="button"
                                                    onClick={() => setShowNewMedicineForm(false)}
                                                    aria-label="Close new medicine form"
                                                >
                                                    ×
                                                </button>
                                            </div>

                                            <div className="new-medicine-inner-form">
                                                <div className="prescription-form-group">
                                                    <label>Medicine Name *</label>
                                                    <input
                                                        type="text"
                                                        value={newMedicine.name}
                                                        onChange={e =>
                                                            setNewMedicine(previous => ({
                                                                ...previous,
                                                                name: e.target.value
                                                            }))
                                                        }
                                                        placeholder="Enter medicine name"
                                                        required
                                                    />
                                                </div>

                                                <div className="prescription-form-group">
                                                    <label>Common Uses</label>
                                                    <input
                                                        type="text"
                                                        value={newMedicine.commonUses}
                                                        onChange={e =>
                                                            setNewMedicine(previous => ({
                                                                ...previous,
                                                                commonUses: e.target.value
                                                            }))
                                                        }
                                                        placeholder="Example: Fever and pain"
                                                    />
                                                </div>

                                                <div className="prescription-form-group">
                                                    <label>Description</label>
                                                    <textarea
                                                        rows="2"
                                                        value={newMedicine.description}
                                                        onChange={e =>
                                                            setNewMedicine(previous => ({
                                                                ...previous,
                                                                description: e.target.value
                                                            }))
                                                        }
                                                        placeholder="Optional medicine description"
                                                    />
                                                </div>

                                                <div className="prescription-form-actions">
                                                    <button
                                                        type="button"
                                                        className="prescription-cancel-button"
                                                        onClick={() => setShowNewMedicineForm(false)}
                                                        disabled={addingMedicine}
                                                    >
                                                        Cancel
                                                    </button>

                                                    <button
                                                        type="button"
                                                        className="prescription-save-button"
                                                        disabled={addingMedicine}
                                                        onClick={saveNewMedicine}
                                                    >
                                                        {addingMedicine ? "Adding..." : "Add to Catalogue"}
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </>
                            )}

                            {editingPrescriptionId && (
                                <div className="prescription-edit-note">
                                    You can edit the prescribed medicines separately
                                    from the prescription details window.
                                </div>
                            )}

                            <div className="prescription-form-actions">
                                <button
                                    type="button"
                                    className="prescription-cancel-button"
                                    onClick={resetForm}
                                    disabled={saving}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="prescription-save-button"
                                    disabled={saving}
                                >
                                    {saving
                                        ? "Saving..."
                                        : editingPrescriptionId
                                        ? "Save Changes"
                                        : "Save Prescription"}
                                </button>
                            </div>
                        </form>

                    </div>
                </div>
            )}

            {/* View prescription details */}
            {selectedPrescription && activePrescription && (
                <div
                    className="prescription-modal-overlay"
                    onClick={() => {
                        setSelectedPrescription(null);
                        setEditingMedicineId(null);
                    }}
                >
                    <div
                        className="prescription-details-modal"
                        onClick={event => event.stopPropagation()}
                    >
                        <div className="prescription-modal-heading">
                            <div>
                                <span className="prescriptions-eyebrow">
                                    PRESCRIPTION INFORMATION
                                </span>

                                <h2>Prescription Details</h2>

                                <p>
                                    Review and manage the prescribed medicines.
                                </p>
                            </div>

                            <button
                                className="prescription-close-button"
                                onClick={() => {
                                    setSelectedPrescription(null);
                                    setEditingMedicineId(null);
                                }}
                            >
                                ×
                            </button>
                        </div>

                        <div className="prescription-info-box">
                            <div>
                                <span>Prescription Date</span>
                                <strong>
                                    {formatDate(activePrescription.prescriptionDate)}
                                </strong>
                            </div>

                            <div>
                                <span>Doctor Name</span>
                                <strong>
                                    {activePrescription.doctorName || "Not provided"}
                                </strong>
                            </div>
                        </div>

                        {activePrescription.notes && (
                            <div className="prescription-notes-preview">
                                <strong>Prescription Notes</strong>
                                <p>{activePrescription.notes}</p>
                            </div>
                        )}

                        <div className="prescribed-medicines-heading">
                            <h3>Prescribed Medicines</h3>

                            <span>
                                {prescribedMedicines.length}{" "}
                                {prescribedMedicines.length === 1
                                    ? "medicine"
                                    : "medicines"}
                            </span>
                        </div>

                        {prescribedMedicines.length === 0 ? (
                            <div className="prescription-empty">
                                No medicines added yet.
                            </div>
                        ) : (
                            <div className="prescribed-medicine-list">
                                {prescribedMedicines.map(item => (
                                    <div
                                        className="prescribed-medicine-card"
                                        key={item._id}
                                    >
                                        {editingMedicineId === item._id ? (
                                            <form onSubmit={saveMedicineEdit}>
                                                <h4>Edit Prescribed Medicine</h4>

                                                <div className="prescription-form-group">
                                                    <label>Medicine</label>
                                                    <select
                                                        value={editingMedicine.medicineId}
                                                        onChange={e =>
                                                            updateEditingMedicine(
                                                                "medicineId",
                                                                e.target.value
                                                            )
                                                        }
                                                        required
                                                    >
                                                        <option value="">
                                                            Select medicine
                                                        </option>

                                                        {catalogue.map(medicine => (
                                                            <option
                                                                key={medicine._id}
                                                                value={medicine._id}
                                                            >
                                                                {medicine.name}
                                                            </option>
                                                        ))}
                                                    </select>
                                                </div>

                                                <div className="prescription-form-grid">
                                                    {[
                                                        ["dosage", "Dosage"],
                                                        ["frequency", "Frequency"],
                                                        ["duration", "Duration"],
                                                        ["quantity", "Quantity"]
                                                    ].map(([field, label]) => (
                                                        <div
                                                            className="prescription-form-group"
                                                            key={field}
                                                        >
                                                            <label>{label}</label>
                                                            <input
                                                                type={field === "quantity"
                                                                    ? "number"
                                                                    : "text"}
                                                                min={field === "quantity"
                                                                    ? "0"
                                                                    : undefined}
                                                                value={editingMedicine[field]}
                                                                onChange={e =>
                                                                    updateEditingMedicine(
                                                                        field,
                                                                        e.target.value
                                                                    )
                                                                }
                                                                required={
                                                                    field === "dosage" ||
                                                                    field === "frequency" ||
                                                                    field === "quantity"
                                                                }
                                                            />
                                                        </div>
                                                    ))}
                                                </div>

                                                <div className="prescription-form-group">
                                                    <label>Instructions</label>
                                                    <textarea
                                                        rows="2"
                                                        value={editingMedicine.instructions}
                                                        onChange={e =>
                                                            updateEditingMedicine(
                                                                "instructions",
                                                                e.target.value
                                                            )
                                                        }
                                                    />
                                                </div>

                                                <div className="prescription-form-actions">
                                                    <button
                                                        type="button"
                                                        className="prescription-cancel-button"
                                                        onClick={() =>
                                                            setEditingMedicineId(null)
                                                        }
                                                        disabled={saving}
                                                    >
                                                        Cancel
                                                    </button>

                                                    <button
                                                        type="submit"
                                                        className="prescription-save-button"
                                                        disabled={saving}
                                                    >
                                                        {saving ? "Saving..." : "Update Medicine"}
                                                    </button>
                                                </div>
                                            </form>
                                        ) : (
                                            <>
                                                <div className="prescribed-medicine-title">
                                                    <div className="prescribed-medicine-icon">
                                                        ✚
                                                    </div>

                                                    <div>
                                                        <h4>
                                                            {item.medicineId?.name ||
                                                                "Medicine"}
                                                        </h4>

                                                        <p>
                                                            {item.medicineId?.commonUses ||
                                                                "No description available"}
                                                        </p>
                                                    </div>
                                                </div>

                                                <div className="prescribed-medicine-details">
                                                    <div>
                                                        <span>Dosage</span>
                                                        <strong>{item.dosage}</strong>
                                                    </div>

                                                    <div>
                                                        <span>Frequency</span>
                                                        <strong>{item.frequency}</strong>
                                                    </div>

                                                    <div>
                                                        <span>Duration</span>
                                                        <strong>
                                                            {item.duration || "Not provided"}
                                                        </strong>
                                                    </div>

                                                    <div>
                                                        <span>Quantity</span>
                                                        <strong>{item.quantity}</strong>
                                                    </div>
                                                </div>

                                                {item.instructions && (
                                                    <div className="prescribed-instructions">
                                                        <strong>Instructions</strong>
                                                        <p>{item.instructions}</p>
                                                    </div>
                                                )}

                                                <div className="prescription-card-actions">
                                                    <button
                                                        onClick={() =>
                                                            startEditMedicine(item)
                                                        }
                                                    >
                                                        Edit Medicine
                                                    </button>

                                                    <button
                                                        onClick={() =>
                                                            removePrescriptionMedicine(item._id)
                                                        }
                                                    >
                                                        Remove Medicine
                                                    </button>
                                                </div>
                                            </>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}

                        <div className="prescription-modal-footer">
                            <button
                                onClick={() => {
                                    setSelectedPrescription(null);
                                    setEditingMedicineId(null);
                                }}
                            >
                                Close Details
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Custom delete confirmation dialog */}
            {deleteConfirmation && (
                <div
                    className="prescription-confirm-overlay"
                    onClick={() => {
                        if (!saving) setDeleteConfirmation(null);
                    }}
                >
                    <div
                        className="prescription-confirm-modal"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="prescription-confirm-title"
                        onClick={event => event.stopPropagation()}
                    >
                        <div className="prescription-confirm-icon">!</div>

                        <h2 id="prescription-confirm-title">
                            {deleteConfirmation.title}
                        </h2>

                        <p>{deleteConfirmation.message}</p>

                        <div className="prescription-confirm-actions">
                            <button
                                type="button"
                                className="prescription-confirm-cancel"
                                onClick={() => setDeleteConfirmation(null)}
                                disabled={saving}
                            >
                                Cancel
                            </button>

                            <button
                                type="button"
                                className="prescription-confirm-delete"
                                onClick={confirmDelete}
                                disabled={saving}
                            >
                                {saving ? "Deleting..." : "Yes, delete"}
                            </button>
                        </div>
                    </div>
                </div>
            )}

        </div>
    );
}

export default Prescriptions;
