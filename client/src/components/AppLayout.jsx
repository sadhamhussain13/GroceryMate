import { Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useList } from "../context/ListContext";
import BottomNav from "./BottomNav";
import SelectionBar from "./SelectionBar";

export default function AppLayout() {
  const { user, logout } = useAuth();
  const { toast } = useList();

  return (
    <div className="min-h-screen bg-green-50">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <h1 className="text-xl font-bold text-green-700">GroceryMate</h1>
          <div className="flex items-center gap-3">
            <span className="w-8 h-8 rounded-full bg-green-600 text-white flex items-center justify-center font-semibold">
              {user.name.charAt(0).toUpperCase()}
            </span>
            {/* Temporary: logout moves to the Profile page in Sprint 6 */}
            <button onClick={logout} className="text-sm text-gray-500 hover:text-gray-800">
              Log out
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-5 pb-40">
        <Outlet />
      </main>

      <SelectionBar />
      <BottomNav />

      {toast && (
        <div className="fixed top-16 inset-x-0 z-40 flex justify-center px-4">
          <div className="bg-gray-900 text-white text-sm px-4 py-2 rounded-lg shadow">{toast}</div>
        </div>
      )}
    </div>
  );
}