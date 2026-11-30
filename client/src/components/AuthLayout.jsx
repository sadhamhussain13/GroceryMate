export default function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-green-50 px-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow p-8">
        <h1 className="text-2xl font-bold text-green-700 text-center">GroceryMate</h1>
        <h2 className="text-xl font-semibold text-gray-800 mt-6">{title}</h2>
        {subtitle && <p className="text-sm text-gray-500 mt-1 mb-6">{subtitle}</p>}
        {children}
      </div>
    </div>
  );
}