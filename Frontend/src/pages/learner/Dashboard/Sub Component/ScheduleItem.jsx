
function ScheduleItem({ session }) {
  const sessionColors = {
    development: "bg-violet-500",
    design: "bg-pink-500",
    career: "bg-emerald-500",
  };

  const color =
    sessionColors[session.sessionType?.toLowerCase()] ||
    "bg-gray-400";

  const formattedDate = session.sessionDate
    ? new Date(session.sessionDate).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "";

  return (
    <div className="flex min-w-0 gap-3 mx-1">
      <div
        className={`min-h-[42px] w-[3px] shrink-0 rounded-full ${color}`}
      />

      <div className="w-12 shrink-0 text-xs font-medium text-gray-500">
        {session.sessionTime || "Time TBA"}
      </div>

      <div className="min-w-0 flex-1">
        <h3 className="truncate text-sm font-semibold text-[#25213d]">
          {session.sessionTitle}
        </h3>

        <p className="mt-1 truncate text-xs text-gray-400">
          {session.instructorName || "Instructor"}
        </p>

        {formattedDate && (
          <p className="mt-1 text-xs text-gray-400">
            {formattedDate}
          </p>
        )}
      </div>
    </div>
  );
}

export default ScheduleItem;
