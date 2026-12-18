const WEEK_DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const dateKey = (date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(
    date.getDate(),
  ).padStart(2, "0")}`;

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

const sessionClass =
  "border-violet-200 bg-violet-50 text-violet-700 before:bg-violet-500";

function MonthCalendar({ month, sessionsByDate, onSelectDate, onEditSession }) {
  const firstDay = new Date(month.getFullYear(), month.getMonth(), 1);
  const mondayOffset = (firstDay.getDay() + 6) % 7;
  const gridStart = new Date(
    month.getFullYear(),
    month.getMonth(),
    1 - mondayOffset,
  );
  const days = Array.from({ length: 42 }, (_, index) => {
    const day = new Date(gridStart);
    day.setDate(gridStart.getDate() + index);
    return day;
  });
  const today = dateKey(new Date());

  return (
    <div className="w-full min-w-0">
      <div className="grid grid-cols-7 border-b border-[#eceaf3] bg-white">
        {WEEK_DAYS.map((day) => (
          <div
            key={day}
            className="border-r border-[#f2f1f6] px-0 py-3 text-center text-[8px] font-bold uppercase tracking-[0.08em] text-[#9a98a8] last:border-r-0 sm:px-2 sm:text-[10px]"
          >
            {day}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7">
        {days.map((day) => {
          const key = dateKey(day);
          const sessions = sessionsByDate[key] || [];
          const outsideMonth = day.getMonth() !== month.getMonth();
          const isToday = key === today;
          const isPast = key < today;

          return (
            <div
              key={key}
              role="button"
              tabIndex={0}
              onClick={() => onSelectDate?.(key)}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  onSelectDate?.(key);
                }
              }}
              className={`group relative min-h-[96px] border-b border-r border-[#efedf5] p-1 transition-colors last:border-r-0 sm:min-h-[128px] sm:p-2 ${
                outsideMonth ? "bg-[#fafafa]" : "bg-white hover:bg-[#fcfbff]"
              } ${isPast ? "cursor-not-allowed opacity-60" : "cursor-pointer"}`}
            >
              <div className="mb-2 flex items-center justify-between">
                {isToday && (
                  <span className="rounded-full bg-violet-100 px-2 py-0.5 text-[8px] font-bold uppercase tracking-wide text-violet-600">
                    Today
                  </span>
                )}
                <span
                  className={`ml-auto grid size-7 place-items-center rounded-full text-xs font-bold ${
                    isToday
                      ? "bg-[#6554c0] text-white shadow-[0_4px_12px_rgba(101,84,192,0.28)]"
                      : outsideMonth
                        ? "text-gray-300"
                        : "text-[#454653]"
                  }`}
                >
                  {day.getDate()}
                </span>
              </div>

              <div className="space-y-1">
                {sessions.slice(0, 3).map((session) => (
                  <article
                    key={session.sessionId}
                    onClick={(event) => {
                      event.stopPropagation();
                      onEditSession?.(session);
                    }}
                    className={`relative cursor-pointer overflow-hidden rounded-lg border px-2 py-1.5 pl-3 shadow-[0_2px_8px_rgba(45,41,80,0.04)] before:absolute before:left-0 before:top-0 before:h-full before:w-1 before:content-[''] ${sessionClass}`}
                  >
                    <p className="truncate text-[9px] font-bold text-gray-600">
                      {formatTime(session.sessionTime)}
                    </p>
                    <p className="mt-0.5 truncate text-[9px] font-semibold text-[#30313a]">
                      {session.sessionTitle}
                    </p>
                  </article>
                ))}
                {sessions.length > 3 && (
                  <p className="px-1 text-[9px] font-semibold text-gray-500">
                    +{sessions.length - 3} more
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default MonthCalendar;
