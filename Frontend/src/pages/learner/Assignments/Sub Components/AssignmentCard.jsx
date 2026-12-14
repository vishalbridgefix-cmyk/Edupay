import {
  Award,
  BadgeCheck,
  CalendarDays,
  ClipboardList,
  Code2,
  ExternalLink,
  FileText,
  PlayCircle,
} from "lucide-react";

const formatIcons = {
  video: PlayCircle,
  github: Code2,
  pdf: FileText,
  ppt: FileText,
};

const formatLabels = {
  video: "Video",
  github: "GitHub",
  pdf: "PDF",
  ppt: "Presentation",
};

function formatDeadline(deadline) {
  const date = new Date(deadline);

  if (Number.isNaN(date.getTime())) {
    return "No deadline";
  }

  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function getExternalUrl(value) {
  if (!value) {
    return "";
  }

  try {
    const url = new URL(value);
    return ["http:", "https:"].includes(url.protocol) ? url.href : "";
  } catch {
    return "";
  }
}

function AssignmentCard({ assignment }) {
  const Icon = formatIcons[assignment.format] || ClipboardList;
  const assignmentUrl = getExternalUrl(assignment.url);

  return (
    <article className="flex items-start gap-3 rounded-xl px-2.5 py-3 transition hover:bg-[#fafafa]">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-violet-50 text-violet-600">
        <Icon size={14} strokeWidth={2} />
      </div>

      <div className="min-w-0 flex-1">
        <h3 className="truncate text-[11px] font-semibold text-[#30313a] sm:text-[13px]">
          {assignment.title}
        </h3>
        <p className="mt-3 truncate text-[11px] leading-4 text-gray-400">
          {[assignment.courseTitle, assignment.moduleTitle]
            .filter(Boolean)
            .join(" · ")}
        </p>
        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-gray-400">
          <span className="flex items-center gap-1">
            <CalendarDays size={10} />
            Due {formatDeadline(assignment.deadline)}
          </span>
          {assignment.totalMarks != null && (
            <span className="flex items-center gap-1">
              <Award size={10} />
              {assignment.totalMarks} marks
            </span>
          )}
          {assignment.format && (
            <span>{formatLabels[assignment.format] || assignment.format}</span>
          )}
        </div>
      </div>

      <div className="flex shrink-0 flex-col items-end gap-2">
        <span className="inline-flex items-center gap-1 rounded-full bg-[#e8f7f1] px-2.5 py-1 text-[9px] font-semibold text-[#4d9a79] sm:text-[11px]">
          <BadgeCheck size={11} />
          Available
        </span>
        {assignmentUrl && (
          <a
            href={assignmentUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Open assignment: ${assignment.title}`}
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-violet-600 hover:text-violet-800"
          >
            Open
            <ExternalLink size={11} />
          </a>
        )}
      </div>
    </article>
  );
}

export default AssignmentCard;
