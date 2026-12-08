import { Check, CircleAlert } from "lucide-react";

import { COURSE_CHECKLIST } from "../../enums/courseEnums";

function PublishChecklist({
  course,
  modules,
  totalLessons,
  learningOutcomes,
  visibility,
  enrollment,
}) {
  const checklist = [
    {
      title: COURSE_CHECKLIST.TITLE_DESCRIPTION,
      completed: Boolean(course?.title?.trim() && course?.description?.trim()),
    },
    {
      title: COURSE_CHECKLIST.THUMBNAIL,
      completed: Boolean(course?.thumbnail),
    },
    {
      title: COURSE_CHECKLIST.MODULE,
      completed: modules.length > 0,
    },
    {
      title: COURSE_CHECKLIST.LESSON_CONTENT,
      completed:
        totalLessons > 0 &&
        modules.every((module) =>
          module.lessons?.every((lesson) => lesson.title?.trim()),
        ),
    },
    {
      title: COURSE_CHECKLIST.LEARNING_OUTCOMES,
      completed: learningOutcomes.length > 0,
    },
    {
      title: COURSE_CHECKLIST.PRICING_ACCESS,
      completed: Boolean(visibility && enrollment),
    },
  ];

  const completedCount = checklist.filter((item) => item.completed).length;

  return (
    <div className="bg-white border border-gray-100 rounded-xl p-5">
      <h2 className="font-semibold text-sm">Publish checklist</h2>

      <div className="space-y-5 mt-6">
        {checklist.map((item) => (
          <div key={item.title} className="flex items-center gap-3">
            <span
              className={`w-5 h-5 rounded-full flex items-center justify-center ${
                item.completed
                  ? "bg-emerald-50 text-emerald-600"
                  : "bg-orange-50 text-orange-500"
              }`}
            >
              {item.completed ? (
                <Check size={12} />
              ) : (
                <CircleAlert size={12} />
              )}
            </span>

            <p className="text-xs text-gray-600">{item.title}</p>
          </div>
        ))}
      </div>

      <span className="inline-block mt-6 bg-orange-50 text-orange-600 rounded-full px-3 py-1.5 text-[10px]">
        {completedCount} of {checklist.length} complete
      </span>
    </div>
  );
}

export default PublishChecklist;
