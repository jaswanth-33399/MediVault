
import { useEffect, useRef, useState } from "react";

function ReminderNotifications() {
    const [schedules, setSchedules] = useState([]);
    const [notifications, setNotifications] = useState([]);
    const [permission, setPermission] = useState(
        "Notification" in window ? Notification.permission : "unsupported"
    );

    // Remembers reminders already triggered, even after dismissal.
    const shownReminders = useRef(new Set());

    useEffect(() => {
        const token = localStorage.getItem("token");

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

        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        const checkReminders = () => {
            const now = new Date();

            const currentTime =
                String(now.getHours()).padStart(2, "0") +
                ":" +
                String(now.getMinutes()).padStart(2, "0");

            const today = new Date(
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

                if (today < start || (end && today > end)) return;

                schedule.reminderTimes.forEach(time => {
                    if (time !== currentTime) return;

                    const id =
                        `${schedule._id}-${today.toDateString()}-${time}`;

                    if (shownReminders.current.has(id)) return;

                    // Mark as shown before updating the screen.
                    shownReminders.current.add(id);

                    const medicineName =
                        schedule.myMedicineId?.medicineId?.name ||
                        schedule.myMedicineId?.medicineId?.medicineName ||
                        "Medicine";

                    const notification = {
                        id,
                        medicineName,
                        dosage: schedule.dosage,
                        time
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

    const enableNotifications = async () => {
        if (!("Notification" in window)) {
            setPermission("unsupported");
            return;
        }

        const result = await Notification.requestPermission();
        setPermission(result);
    };

    const dismissNotification = (id) => {
        setNotifications(previous =>
            previous.filter(item => item.id !== id)
        );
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
                <p>Browser notifications are blocked in your browser settings.</p>
            )}

            {permission === "unsupported" && (
                <p>Your browser does not support notifications.</p>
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
                                {notification.time}
                            </p>
                        </div>

                        <button
                            onClick={() =>
                                dismissNotification(notification.id)
                            }
                        >
                            Dismiss
                        </button>
                    </div>
                ))}
            </div>

        </div>
    );
}

export default ReminderNotifications;
