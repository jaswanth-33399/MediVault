
import { useEffect, useRef, useState } from "react";

function ReminderNotifications() {
    const [schedules, setSchedules] = useState([]);
    const [notifications, setNotifications] = useState([]);
    const [permission, setPermission] = useState(
        "Notification" in window
            ? Notification.permission
            : "unsupported"
    );
    const [processingId, setProcessingId] = useState(null);
    const [message, setMessage] = useState("");
    const [showQuantityFor, setShowQuantityFor] = useState(null);
    const [quantityUsed, setQuantityUsed] = useState("1");

    const shownReminders = useRef(new Set());
    const snoozeTimers = useRef([]);

    const token = localStorage.getItem("token");

    // Fetch medicine schedules
    useEffect(() => {
        if (!token) return;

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

                if (response.ok) {
                    setSchedules(data.schedules || []);
                }
            } catch (error) {
                console.error("Reminder fetch error:", error);
            }
        };

        fetchSchedules();

        const interval = setInterval(fetchSchedules, 60000);

        return () => {
            clearInterval(interval);
            snoozeTimers.current.forEach(timer => clearTimeout(timer));
        };
    }, [token]);

    // Check scheduled reminder times
    useEffect(() => {
        const checkReminders = () => {
            const now = new Date();

            const currentTime =
                String(now.getHours()).padStart(2, "0") +
                ":" +
                String(now.getMinutes()).padStart(2, "0");

            const today =
                now.getFullYear() + "-" +
                String(now.getMonth() + 1).padStart(2, "0") + "-" +
                String(now.getDate()).padStart(2, "0");

            const todayDate = new Date(
                now.getFullYear(),
                now.getMonth(),
                now.getDate()
            );

            schedules.forEach(schedule => {
                if (!schedule.isActive) return;

                const start = new Date(schedule.startDate);
                const end = schedule.endDate
                    ? new Date(schedule.endDate)
                    : null;

                start.setHours(0, 0, 0, 0);

                if (end) {
                    end.setHours(23, 59, 59, 999);
                }

                if (
                    todayDate < start ||
                    (end && todayDate > end)
                ) return;

                schedule.reminderTimes.forEach(time => {
                    if (time !== currentTime) return;

                    const id = `${schedule._id}-${today}-${time}`;

                    if (shownReminders.current.has(id)) return;

                    shownReminders.current.add(id);

                    const medicineName =
                        schedule.myMedicineId?.medicineId?.name ||
                        schedule.myMedicineId?.medicineId?.medicineName ||
                        "Medicine";

                    const notification = {
                        id,
                        scheduleId: schedule._id,
                        reminderDate: today,
                        reminderTime: time,
                        medicineName,
                        dosage: schedule.dosage,
                        instructions: schedule.instructions || ""
                    };

                    setNotifications(previous => [
                        ...previous,
                        notification
                    ]);

                    if (
                        "Notification" in window &&
                        Notification.permission === "granted"
                    ) {
                        new Notification("MediVault Medicine Reminder", {
                            body: `${medicineName} - ${schedule.dosage}`
                        });
                    }
                });
            });
        };

        checkReminders();

        const interval = setInterval(checkReminders, 10000);

        return () => clearInterval(interval);
    }, [schedules]);

    // Enable browser notifications
    const enableNotifications = async () => {
        if (!("Notification" in window)) {
            setPermission("unsupported");
            return;
        }

        const result = await Notification.requestPermission();
        setPermission(result);
    };

    // Remove notification from screen
    const dismissNotification = (id) => {
        setNotifications(previous =>
            previous.filter(item => item.id !== id)
        );

        if (showQuantityFor === id) {
            setShowQuantityFor(null);
            setQuantityUsed("1");
        }
    };

    // Record taken or skipped dose
    const recordDose = async (notification, status, quantity = 0) => {
        if (processingId !== null) return;

        if (status === "taken") {
            const parsedQuantity = Number(quantity);

            if (
                !Number.isSafeInteger(parsedQuantity) ||
                parsedQuantity <= 0
            ) {
                setMessage("Please enter a valid positive whole number.");
                return;
            }

            quantity = parsedQuantity;
        }

        setProcessingId(notification.id);
        setMessage("");

        try {
            const response = await fetch(
                `http://localhost:5000/api/doses/${notification.scheduleId}/record`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        status,
                        reminderDate: notification.reminderDate,
                        reminderTime: notification.reminderTime,
                        quantityUsed: quantity
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Unable to record dose."
                );
            }

            setMessage(
                status === "taken"
                    ? "Dose recorded and medicine stock updated!"
                    : "Dose marked as skipped."
            );

            setShowQuantityFor(null);
            setQuantityUsed("1");
            dismissNotification(notification.id);

        } catch (error) {
            setMessage(error.message);
        } finally {
            setProcessingId(null);
        }
    };

    // Snooze reminder for 10 minutes
    const snoozeNotification = (notification) => {
        dismissNotification(notification.id);

        const timer = setTimeout(() => {
            setNotifications(previous => [
                ...previous,
                {
                    ...notification,
                    id: `${notification.id}-snooze-${Date.now()}`
                }
            ]);
        }, 10 * 60 * 1000);

        snoozeTimers.current.push(timer);
    };

    // Open quantity input
    const openQuantityInput = (notificationId) => {
        setMessage("");
        setQuantityUsed("1");
        setShowQuantityFor(notificationId);
    };

    return (
        <div className="reminder-container">

            <div className="reminder-header">
                <h2>Medicine Notifications</h2>

                <button onClick={enableNotifications}>
                    {permission === "granted"
                        ? "Browser Notifications Enabled"
                        : "Enable Browser Notifications"}
                </button>
            </div>

            {permission === "denied" && (
                <p>
                    Browser notifications are blocked in your browser settings.
                </p>
            )}

            {permission === "unsupported" && (
                <p>
                    Your browser does not support notifications.
                </p>
            )}

            {message && (
                <p className="reminder-message">{message}</p>
            )}

            <div className="reminder-notification-list">

                {notifications.map(notification => (
                    <div
                        className="reminder-notification"
                        key={notification.id}
                    >

                        <div>
                            <h3>Time for your medicine!</h3>

                            <p>
                                <strong>Medicine:</strong>{" "}
                                {notification.medicineName}
                            </p>

                            <p>
                                <strong>Dosage:</strong>{" "}
                                {notification.dosage}
                            </p>

                            <p>
                                <strong>Time:</strong>{" "}
                                {notification.reminderTime}
                            </p>

                            {notification.instructions && (
                                <p>
                                    <strong>Instructions:</strong>{" "}
                                    {notification.instructions}
                                </p>
                            )}
                        </div>

                        {showQuantityFor === notification.id && (
                            <div className="reminder-quantity-panel">
                                <label htmlFor={`quantity-${notification.id}`}>
                                    How many units did you take?
                                </label>

                                <input
                                    id={`quantity-${notification.id}`}
                                    type="number"
                                    min="1"
                                    step="1"
                                    value={quantityUsed}
                                    onChange={(e) =>
                                        setQuantityUsed(e.target.value)
                                    }
                                    disabled={processingId !== null}
                                />

                                <div className="reminder-quantity-actions">
                                    <button
                                        type="button"
                                        className="confirm-dose-button"
                                        disabled={processingId !== null}
                                        onClick={() =>
                                            recordDose(
                                                notification,
                                                "taken",
                                                quantityUsed
                                            )
                                        }
                                    >
                                        {processingId === notification.id
                                            ? "Saving..."
                                            : "Confirm Taken"}
                                    </button>

                                    <button
                                        type="button"
                                        className="cancel-dose-button"
                                        disabled={processingId !== null}
                                        onClick={() => {
                                            setShowQuantityFor(null);
                                            setQuantityUsed("1");
                                            setMessage("");
                                        }}
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </div>
                        )}

                        <div className="reminder-actions">

                            {showQuantityFor !== notification.id && (
                                <button
                                    type="button"
                                    disabled={processingId !== null}
                                    onClick={() =>
                                        openQuantityInput(notification.id)
                                    }
                                >
                                    Taken
                                </button>
                            )}

                            <button
                                type="button"
                                disabled={processingId !== null}
                                onClick={() =>
                                    snoozeNotification(notification)
                                }
                            >
                                Snooze 10 min
                            </button>

                            <button
                                type="button"
                                disabled={processingId !== null}
                                onClick={() =>
                                    recordDose(notification, "skipped", 0)
                                }
                            >
                                Skipped
                            </button>

                            <button
                                type="button"
                                disabled={processingId !== null}
                                onClick={() =>
                                    dismissNotification(notification.id)
                                }
                            >
                                Dismiss
                            </button>

                        </div>

                    </div>
                ))}

            </div>

        </div>
    );
}

export default ReminderNotifications;
