export default function SplashScreen() {
  return (
    <div
      data-testid="splash-screen"
      className="min-h-screen flex flex-col items-center justify-center bg-gray-950"
    >
      <div className="text-center">
        <div className="text-6xl mb-6">🎯</div>
        <h1 className="text-4xl font-bold text-purple-400 mb-3">Habit Tracker</h1>
        <p className="text-gray-400 text-lg">Build better habits, every day</p>
        <div className="mt-8 flex gap-2 justify-center">
          <span className="w-2 h-2 bg-purple-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
          <span className="w-2 h-2 bg-purple-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
          <span className="w-2 h-2 bg-purple-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
        </div>
      </div>
    </div>
  );
}
