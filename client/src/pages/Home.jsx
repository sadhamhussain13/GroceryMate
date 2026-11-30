import { useAuth } from "../context/AuthContext";

export default function Home() {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen bg-green-50 flex items-center justify-center">
      <div className="bg-white p-8 rounded-2xl shadow text-center">
        <h1 className="text-2xl font-bold text-green-700">GroceryMate</h1>
        <p className="mt-3 text-gray-700">Hello, {user.name} 👋</p>
        <button onClick={logout}
          className="mt-6 px-5 py-2 rounded-lg bg-gray-800 text-white hover:bg-gray-900">
          Log out
        </button>
      </div>
    </div>
  );
}