import { useEffect, useState } from "react";
import api from "./api/axios";

export default function App() {
  const [health, setHealth] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/health")
      .then((res) => setHealth(res.data))
      .catch(() => setError("Cannot reach the server"));
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center bg-green-50">
      <div className="bg-white p-8 rounded-2xl shadow text-center">
        <h1 className="text-3xl font-bold text-green-700">GroceryMate</h1>
        {error && <p className="mt-4 text-red-600">{error}</p>}
        {health && (
          <p className="mt-4 text-gray-600">
            API: {health.status} · DB: {health.db}
          </p>
        )}
      </div>
    </div>
  );
}