export default function Loading() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center bg-offwhite px-4 py-20">
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-navy-200 border-t-gold-500" />
      <p className="mt-4 text-sm font-medium text-navy-700">Loading PENTA Foreign Education…</p>
    </div>
  );
}
