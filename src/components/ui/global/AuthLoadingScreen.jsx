export default function AuthLoadingScreen() {
  return (
    <div className="flex items-center justify-center min-h-screen bg-slate-50">
      <div className="flex flex-col items-center gap-3">
        <div className="w-10 h-10 border-4 rounded-full animate-spin border-sea-green-600 border-t-transparent" />
        <p className="text-sm font-medium text-slate-600">Memeriksa sesi...</p>
      </div>
    </div>
  );
}
