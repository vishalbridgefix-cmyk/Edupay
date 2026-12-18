import { CalendarDays, Clock3, UserRound, Video } from "lucide-react";

const formatTime = (time) => {
  if (!time) return "Time TBA";
  const [hours, minutes] = String(time).split(":").map(Number);
  const date = new Date();
  date.setHours(hours || 0, minutes || 0);
  return date.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
};

function ScheduleList({ sessions, onEditSession }) {
  if (!sessions.length) {
    return (
      <div className="py-12 text-center">
        <CalendarDays size={32} className="mx-auto text-gray-300" />
        <h2 className="mt-3 text-sm font-bold text-gray-700">
          No upcoming sessions
        </h2>
        <p className="mt-1 text-xs text-gray-400">
          Scheduled classes will appear here.
        </p>
      </div>
    );
  }

  return (
    <div className="divide-y divide-gray-100">
      {sessions.map((session) => {
        const date = new Date(`${session.sessionDate}T12:00:00`);
        return (
          <article
            key={session.sessionId}
            className="grid gap-3 px-4 py-4 sm:grid-cols-[110px_1fr_auto] sm:items-center"
          >
            <div>
              <p className="text-xs font-bold text-[#30313a]">
                {date.toLocaleDateString("en-US", { weekday: "short" })}
              </p>
              <p className="mt-1 text-[10px] text-gray-400">
                {date.toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                })}
              </p>
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="size-2 shrink-0 rounded-full bg-violet-500" />
                <h3 className="truncate text-sm font-bold text-[#30313a]">
                  {session.sessionTitle}
                </h3>
              </div>
              <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-[10px] text-gray-500">
                <span className="flex items-center gap-1">
                  <Clock3 size={12} /> {formatTime(session.sessionTime)}
                </span>
                <span className="flex items-center gap-1">
                  <UserRound size={12} /> {session.instructorName}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onEditSession?.(session)}
              className="flex items-center justify-center gap-1.5 rounded-lg border border-gray-200 px-3 py-2 text-[10px] font-bold text-[#6651c7] hover:bg-violet-50"
            >
              <Video size={13} /> Session details
            </button>
          </article>
        );
      })}
    </div>
  );
}

export default ScheduleList;
