export default function FormInput({ label, ...props }) {
  return (
    <label className="block mb-4">
      <span className="block text-sm font-medium text-gray-700 mb-1">{label}</span>
      <input
        {...props}
        className="w-full rounded-lg border border-gray-300 px-3 py-2.5 outline-none
                   focus:border-green-600 focus:ring-2 focus:ring-green-200"
      />
    </label>
  );
}