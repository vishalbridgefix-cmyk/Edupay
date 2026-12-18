import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { CalendarDays, ChevronLeft, ChevronRight, Clock3, Plus, Trash2, X } from "lucide-react";
import { toast } from "react-toastify";

import {
  fetchContinueLearning,
  fetchCourseModules,
} from "../../../store/slice/learnerSlice";
import api from "../../../service/api";
import MonthCalendar from "./Sub Components/MonthCalendar.jsx";
import ScheduleList from "./Sub Components/ScheduleList.jsx";

function SchedulePage() {
  const dispatch = useDispatch();
  const {
    continueLearning = [],
    courseModules = [],
    courseModulesCourseId,
  } = useSelector((state) => state.learner);
  const [month, setMonth] = useState(
    () => new Date(new Date().getFullYear(), new Date().getMonth(), 1),
  );
  const [view, setView] = useState("month");
  const [selectedDate, setSelectedDate] = useState("");
  const [scheduleTitle, setScheduleTitle] = useState("");
  const [scheduleTime, setScheduleTime] = useState("09:00");
  const [editingSessionId, setEditingSessionId] = useState("");
  const [selectedCourseId, setSelectedCourseId] = useState("");
  const [selectedModuleId, setSelectedModuleId] = useState("");
  const [selectedLessonId, setSelectedLessonId] = useState("");
  const [lessons, setLessons] = useState([]);
  const [lessonsLoading, setLessonsLoading] = useState(false);
  const [learnerSchedules, setLearnerSchedules] = useState([]);
  const [schedulesLoading, setSchedulesLoading] = useState(true);
  const [schedulesError, setSchedulesError] = useState("");

  useEffect(() => {
    dispatch(fetchContinueLearning({ limit: 50, allPages: true }));
    loadLearnerSchedules();
  }, [dispatch]);

  const loadLearnerSchedules = async () => {
    setSchedulesLoading(true);
    setSchedulesError("");
    try {
      const response = await api.get("/learner/schedule");
      setLearnerSchedules(response.data?.data || []);
    } catch (error) {
      setSchedulesError(
        error?.response?.data?.message ||
          error?.message ||
          "Unable to load schedules.",
      );
    } finally {
      setSchedulesLoading(false);
    }
  };

  useEffect(() => {
    if (!selectedCourseId) {
      return;
    }
    dispatch(fetchCourseModules(selectedCourseId));
  }, [dispatch, selectedCourseId]);

  useEffect(() => {
    if (!selectedModuleId) {
      setLessons([]);
      return;
    }

    const controller = new AbortController();
    setLessonsLoading(true);

    api
      .get(`/instructor/lessons/module/${selectedModuleId}`, {
        signal: controller.signal,
      })
      .then((response) => setLessons(response.data?.data || []))
      .catch((error) => {
        if (!controller.signal.aborted) {
          setLessons([]);
          console.error(
            error?.response?.data?.message ||
              error?.message ||
              "Unable to load lessons.",
          );
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLessonsLoading(false);
      });

    return () => controller.abort();
  }, [selectedModuleId]);

  const allSchedules = learnerSchedules;

  const sessionsByDate = useMemo(() => {
    const grouped = {};
    [...allSchedules]
      .sort((a, b) =>
        `${a.sessionDate || ""}${a.sessionTime || ""}`.localeCompare(
          `${b.sessionDate || ""}${b.sessionTime || ""}`,
        ),
      )
      .forEach((session) => {
        if (!session.sessionDate) return;
        const key = String(session.sessionDate).slice(0, 10);
        if (!grouped[key]) grouped[key] = [];
        grouped[key].push(session);
      });
    return grouped;
  }, [allSchedules]);

  const closeScheduleForm = () => {
    setSelectedDate("");
    setScheduleTitle("");
    setScheduleTime("09:00");
    setEditingSessionId("");
    setSelectedCourseId("");
    setSelectedModuleId("");
    setSelectedLessonId("");
    setLessons([]);
  };

  const openEditForm = (session) => {
    if (session.sessionDate < todayKey) {
      toast.error("You cannot add or edit a schedule before today.");
      return;
    }
    setEditingSessionId(session.sessionId);
    setSelectedDate(session.sessionDate);
    setScheduleTitle(session.sessionTitle);
    setScheduleTime(session.sessionTime || "09:00");
    setSelectedCourseId(session.courseId || "");
    setSelectedModuleId(session.moduleId || "");
    setSelectedLessonId(session.lessonId || "");
  };

  const addSchedule = (event) => {
    event.preventDefault();
    if (!selectedDate || !scheduleTitle.trim()) return;
    if (selectedDate < todayKey) {
      toast.error("You cannot add or edit a schedule before today.");
      return;
    }

    const payload = {
      title: scheduleTitle.trim(),
      sessionDate: selectedDate,
      sessionTime: scheduleTime,
      courseId: selectedCourseId,
      moduleId: selectedModuleId,
      lessonId: selectedLessonId,
    };

    const saveSchedule = async () => {
      try {
        if (editingSessionId) {
          await api.patch(`/learner/schedule/${editingSessionId}`, payload);
          toast.success("Schedule updated successfully.");
        } else {
          await api.post("/learner/schedule", payload);
          toast.success("Schedule added successfully.");
        }
        await loadLearnerSchedules();
        closeScheduleForm();
      } catch (error) {
        setSchedulesError(
          error?.response?.data?.message ||
            error?.message ||
            "Unable to save schedule.",
        );
      }
    };

    saveSchedule();
  };

  const deleteSchedule = async () => {
    if (!editingSessionId) return;

    try {
      await api.delete(`/learner/schedule/${editingSessionId}`);
      toast.success("Schedule deleted successfully.");
      await loadLearnerSchedules();
      closeScheduleForm();
    } catch (error) {
      setSchedulesError(
        error?.response?.data?.message ||
          error?.message ||
          "Unable to delete schedule.",
      );
    }
  };

  const changeMonth = (amount) =>
    setMonth((current) =>
      new Date(current.getFullYear(), current.getMonth() + amount, 1),
    );

  const todayKey =
    `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, "0")}-${String(
      new Date().getDate(),
    ).padStart(2, "0")}`;

  const selectScheduleDate = (dateKey) => {
    if (dateKey < todayKey) {
      toast.error("You cannot add or edit a schedule before today.");
      return;
    }
    setSchedulesError("");
    setSelectedDate(dateKey);
  };

  return (
    <div className="pb-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-violet-500">
            Learning calendar
          </p>
          <h1 className="mt-1 text-xl font-bold text-[#24213d]">Schedule</h1>
          <p className="mt-1 hidden text-xs text-gray-500 sm:block">
            Your upcoming classes and learning sessions
          </p>
        </div>
        <div className="flex rounded-xl border border-gray-200 bg-white p-1 shadow-sm">
          <button
            type="button"
            onClick={() => setView("month")}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold ${
              view === "month"
                ? "bg-[#6554c0] text-white"
                : "text-gray-500 hover:bg-gray-50"
            }`}
          >
            <CalendarDays size={14} />
            Month
          </button>
          <button
            type="button"
            onClick={() => setView("list")}
            className={`rounded-lg px-3 py-2 text-xs font-bold ${
              view === "list"
                ? "bg-[#6554c0] text-white"
                : "text-gray-500 hover:bg-gray-50"
            }`}
          >
            List
          </button>
        </div>
      </div>

      <section className="mt-4 overflow-hidden rounded-[20px] border border-[#e8e6ef] bg-white shadow-[0_10px_30px_rgba(48,42,79,0.05)]">
        <div className="flex items-center justify-between border-b border-[#efedf5] px-3 py-3 sm:px-5">
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="Previous month"
              onClick={() => changeMonth(-1)}
              className="grid size-8 place-items-center rounded-lg border border-gray-200 text-gray-500 hover:bg-gray-50"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              type="button"
              aria-label="Next month"
              onClick={() => changeMonth(1)}
              className="grid size-8 place-items-center rounded-lg border border-gray-200 text-gray-500 hover:bg-gray-50"
            >
              <ChevronRight size={16} />
            </button>
            <button
              type="button"
              onClick={() =>
                setMonth(
                  new Date(new Date().getFullYear(), new Date().getMonth(), 1),
                )
              }
              className="ml-1 rounded-lg border border-gray-200 px-3 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-50"
            >
              Today
            </button>
          </div>
          <p className="text-right text-xs font-bold text-[#30313a] sm:text-sm">
            {month.toLocaleDateString("en-US", {
              month: "long",
              year: "numeric",
            })}
          </p>
        </div>

        {schedulesLoading ? (
          <p className="px-5 py-16 text-center text-sm text-gray-500">
            Loading schedule...
          </p>
        ) : schedulesError ? (
          <p role="alert" className="px-5 py-16 text-center text-sm text-red-600">
            {schedulesError}
          </p>
        ) : view === "month" ? (
          <div className="overflow-x-auto">
            <MonthCalendar
              month={month}
              sessionsByDate={sessionsByDate}
              onSelectDate={selectScheduleDate}
              onEditSession={openEditForm}
            />
          </div>
        ) : (
          <ScheduleList
            sessions={allSchedules}
            onEditSession={openEditForm}
          />
        )}
      </section>

      {selectedDate && (
        <div
          className="fixed inset-0 z-50 grid place-items-end bg-[#211d3a]/40 p-0 backdrop-blur-[3px] sm:place-items-center sm:p-4"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeScheduleForm();
          }}
        >
          <form
            onSubmit={addSchedule}
            className="max-h-[92vh] w-full overflow-y-auto rounded-t-[24px] border border-white/70 bg-white shadow-[0_24px_70px_rgba(32,27,67,0.28)] sm:max-w-[620px] sm:rounded-[24px]"
          >
            <div className="border-b border-[#eeecf5] px-5 py-4 sm:px-6">
              <div className="flex items-start justify-between gap-4">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="grid size-11 shrink-0 place-items-center rounded-2xl bg-[#efecff] text-[#6554c0]">
                    <CalendarDays size={21} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-violet-500">
                      {editingSessionId ? "Edit schedule" : "Add to schedule"}
                    </p>
                    <h2 className="mt-1 truncate text-base font-bold text-[#302d44] sm:text-lg">
                      {new Date(`${selectedDate}T12:00:00`).toLocaleDateString("en-US", {
                        weekday: "long",
                        month: "long",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </h2>
                  </div>
                </div>
                <button
                  type="button"
                  aria-label="Close schedule form"
                  onClick={closeScheduleForm}
                  className="grid size-9 shrink-0 place-items-center rounded-xl border border-gray-200 text-gray-500 transition hover:bg-gray-50"
                >
                  <X size={17} />
                </button>
              </div>
            </div>

            <div className="space-y-4 px-5 py-5 sm:px-6">
              <div>
                <label className="grid gap-2 text-xs font-bold text-[#555666]">
                  Schedule title
                  <input
                    value={scheduleTitle}
                    onChange={(event) => setScheduleTitle(event.target.value)}
                    placeholder="e.g. React practice"
                    required
                    autoFocus
                    className="h-12 w-full rounded-xl border border-[#dedce8] bg-[#fcfbfe] px-3.5 text-sm font-normal text-[#302d44] outline-none transition placeholder:text-gray-400 focus:border-violet-400 focus:bg-white focus:ring-4 focus:ring-violet-50"
                  />
                </label>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="grid gap-2 text-xs font-bold text-[#555666]">
                  Course
                  <select
                    value={selectedCourseId}
                    onChange={(event) => {
                      setSelectedCourseId(event.target.value);
                      setSelectedModuleId("");
                      setSelectedLessonId("");
                      setLessons([]);
                    }}
                    required
                    className="h-12 rounded-xl border border-[#dedce8] bg-[#fcfbfe] px-3.5 text-sm font-normal text-[#302d44] outline-none transition focus:border-violet-400 focus:bg-white focus:ring-4 focus:ring-violet-50"
                  >
                    <option value="">Select course</option>
                    {continueLearning.map((course) => (
                      <option key={course.courseId} value={course.courseId}>
                        {course.courseTitle}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="grid gap-2 text-xs font-bold text-[#555666]">
                  Module
                  <select
                    value={selectedModuleId}
                    onChange={(event) => {
                      setSelectedModuleId(event.target.value);
                      setSelectedLessonId("");
                    }}
                    required
                    disabled={
                      !selectedCourseId ||
                      courseModulesCourseId !== selectedCourseId
                    }
                    className="h-12 rounded-xl border border-[#dedce8] bg-[#fcfbfe] px-3.5 text-sm font-normal text-[#302d44] outline-none transition focus:border-violet-400 focus:bg-white focus:ring-4 focus:ring-violet-50 disabled:bg-gray-100"
                  >
                    <option value="">
                      {!selectedCourseId ? "Select course first" : "Select module"}
                    </option>
                    {courseModulesCourseId === selectedCourseId &&
                      courseModules.map((module, index) => (
                        <option key={module._id} value={module._id}>
                          Module {module.order || index + 1}: {module.title}
                        </option>
                      ))}
                  </select>
                </label>
              </div>

              <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_150px]">
                <label className="grid gap-2 text-xs font-bold text-[#555666]">
                  Lesson
                  <select
                    value={selectedLessonId}
                    onChange={(event) => setSelectedLessonId(event.target.value)}
                    required
                    disabled={!selectedModuleId || lessonsLoading}
                    className="h-12 rounded-xl border border-[#dedce8] bg-[#fcfbfe] px-3.5 text-sm font-normal text-[#302d44] outline-none transition focus:border-violet-400 focus:bg-white focus:ring-4 focus:ring-violet-50 disabled:bg-gray-100"
                  >
                    <option value="">
                      {lessonsLoading
                        ? "Loading lessons..."
                        : !selectedModuleId
                          ? "Select module first"
                          : "Select lesson"}
                    </option>
                    {lessons.map((lesson) => (
                      <option key={lesson._id} value={lesson._id}>
                        {lesson.title}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="grid gap-2 text-xs font-bold text-[#555666]">
                  Time
                  <input
                    type="time"
                    value={scheduleTime}
                    onChange={(event) => setScheduleTime(event.target.value)}
                    required
                    className="h-12 rounded-xl border border-[#dedce8] bg-[#fcfbfe] px-3.5 text-sm font-normal text-[#302d44] outline-none transition focus:border-violet-400 focus:bg-white focus:ring-4 focus:ring-violet-50"
                  />
                </label>
              </div>
            </div>
            
            <div className="flex items-center gap-2 border-t border-[#eeecf5] bg-[#fcfbfe] px-5 py-4 sm:px-6">
              {editingSessionId && (
                <button
                  type="button"
                  onClick={deleteSchedule}
                  className="flex h-10 items-center justify-center gap-1.5 rounded-lg border border-red-200 px-3 text-xs font-bold text-red-600 hover:bg-red-50"
                >
                  <Trash2 size={14} />
                  Delete
                </button>
              )}
              <button
                type="button"
                onClick={closeScheduleForm}
                className="h-10 flex-1 rounded-lg border border-gray-200 text-xs font-bold text-gray-600 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex h-10 flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#6554c0] text-xs font-bold text-white hover:bg-[#5948af]"
              >
                <Plus size={14} />
                {editingSessionId ? "Save changes" : "Add schedule"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export default SchedulePage;
