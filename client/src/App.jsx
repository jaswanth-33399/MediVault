
import { Routes, Route } from "react-router-dom";

import Home from "./Home";
import Register from "./Register";
import Login from "./Login";
import Profile from "./Profile";
import ProtectedRoute from "./ProtectedRoute";
import Medicines from "./Medicines";
import Prescriptions from "./Prescriptions";
import MyMedicines from "./MyMedicines";
import MedicineSchedules from "./MedicineSchedules";
import ReminderNotifications from "./ReminderNotifications";

function App() {
    return (
        <>
            {/* Global medicine reminders */}
            <ReminderNotifications />

            <Routes>
                <Route path="/" element={<Home />} />

                <Route path="/register" element={<Register />} />

                <Route path="/login" element={<Login />} />

                <Route
                    path="/profile"
                    element={
                        <ProtectedRoute>
                            <Profile />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/medicines"
                    element={<Medicines />}
                />

                <Route
                    path="/my-medicines"
                    element={
                        <ProtectedRoute>
                            <MyMedicines />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/prescriptions"
                    element={
                        <ProtectedRoute>
                            <Prescriptions />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/medicine-schedules"
                    element={
                        <ProtectedRoute>
                            <MedicineSchedules />
                        </ProtectedRoute>
                    }
                />
            </Routes>
        </>
    );
}

export default App;
