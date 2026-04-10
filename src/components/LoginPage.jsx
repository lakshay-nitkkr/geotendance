import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

const LoginPage = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [logs, setLogs] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const loggedIn = localStorage.getItem("isLoggedIn") === "true";
    setIsLoggedIn(loggedIn);
    const storedLogs = JSON.parse(localStorage.getItem("logs") || "[]");
    setLogs(storedLogs);
  }, []);

  const getRandomLocation = (lat, lng, minKm = 10, maxKm = 40) => {
    const distance = minKm + Math.random() * (maxKm - minKm);
    const bearing = Math.random() * 360;
    const R = 6371; // Earth radius in km
    const latRad = (lat * Math.PI) / 180;
    const lngRad = (lng * Math.PI) / 180;
    const bearingRad = (bearing * Math.PI) / 180;
    const newLatRad = Math.asin(
      Math.sin(latRad) * Math.cos(distance / R) +
        Math.cos(latRad) * Math.sin(distance / R) * Math.cos(bearingRad),
    );
    const newLngRad =
      lngRad +
      Math.atan2(
        Math.sin(bearingRad) * Math.sin(distance / R) * Math.cos(latRad),
        Math.cos(distance / R) - Math.sin(latRad) * Math.sin(newLatRad),
      );
    const newLat = (newLatRad * 180) / Math.PI;
    const newLng = (newLngRad * 180) / Math.PI;
    return [newLat, newLng];
  };

  const handleLogin = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const { latitude, longitude } = pos.coords;
          const logEntry = {
            type: "login",
            time: new Date().toISOString(),
            location: [latitude, longitude],
          };
          const newLogs = [...logs, logEntry];
          setLogs(newLogs);
          localStorage.setItem("logs", JSON.stringify(newLogs));
          localStorage.setItem(
            "lastLoginLocation",
            JSON.stringify([latitude, longitude]),
          );
          localStorage.setItem("isLoggedIn", "true");
          setIsLoggedIn(true);
        },
        (err) => {
          alert("Geolocation error: " + err.message);
        },
      );
    } else {
      alert("Geolocation not supported");
    }
  };

  const handleLogout = () => {
    const lastLocation = JSON.parse(localStorage.getItem("lastLoginLocation"));
    if (lastLocation) {
      const simulatedLocation = getRandomLocation(...lastLocation);
      const logEntry = {
        type: "logout",
        time: new Date().toISOString(),
        location: simulatedLocation,
      };
      const newLogs = [...logs, logEntry];
      setLogs(newLogs);
      localStorage.setItem("logs", JSON.stringify(newLogs));
      localStorage.setItem("isLoggedIn", "false");
      setIsLoggedIn(false);
    } else {
      alert("No login location found");
    }
  };

  const handleRowClick = (log) => {
    navigate("/map", { state: { position: log.location } });
  };

  return (
    <div className="p-6 bg-linear-to-br from-blue-50 to-indigo-100 min-h-screen">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-800 mb-6 text-center">
          Geotendance
        </h1>
        <div className="mb-6 flex justify-center">
          {isLoggedIn ? (
            <button
              onClick={handleLogout}
              className="bg-red-500 hover:bg-red-600 text-white px-6 py-3 rounded-lg shadow-lg transition duration-200 transform hover:scale-105"
            >
              Logout
            </button>
          ) : (
            <button
              onClick={handleLogin}
              className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-3 rounded-lg shadow-lg transition duration-200 transform hover:scale-105"
            >
              Login
            </button>
          )}
        </div>
        <h2 className="text-2xl font-semibold text-gray-700 mb-4">
          Login/Logout History
        </h2>
        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Type
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Time
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Location
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {logs.map((log, index) => (
                <tr
                  key={index}
                  className="cursor-pointer hover:bg-gray-50 transition duration-150"
                  onClick={() => handleRowClick(log)}
                >
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 capitalize">
                    {log.type}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(log.time).toLocaleString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {log.location[0].toFixed(4)}, {log.location[1].toFixed(4)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
