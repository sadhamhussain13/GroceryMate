export default function ComingSoon({ title, sprint }) {
  return (
    <div className="text-center mt-20">
      <p className="text-5xl">🚧</p>
      <h2 className="text-xl font-semibold text-gray-800 mt-4">{title}</h2>
      <p className="text-gray-500 mt-1">Coming in Sprint {sprint}</p>
    </div>
  );
}