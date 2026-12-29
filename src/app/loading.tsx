export default function Loading() {
  return (
    <div className="min-h-[75vh] bg-white flex items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <div className="w-8 h-8 rounded-full border-2 border-[#E7E4DF] border-t-[#C8102E] animate-spin" />
        <span className="font-code text-[10px] uppercase tracking-[0.28em] text-[#57534E]">
          LOADING NOVERTH
        </span>
      </div>
    </div>
  );
}
