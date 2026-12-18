function AchievementStatCard({ value, label, tone = "gray" }) {
  const tones = {
    gray: "text-[#302d44]",
    green: "text-[#16a47a]",
    purple: "text-violet-600",
  };

  return (
    <div className="min-w-0 px-4 py-3 sm:px-5">
      <p className={`text-[30px] font-bold leading-none ${tones[tone]}`}>
        {value}
      </p>
      <p className="mt-2 text-[11px] font-medium text-gray-400">{label}</p>
    </div>
  );
}

export default AchievementStatCard;
