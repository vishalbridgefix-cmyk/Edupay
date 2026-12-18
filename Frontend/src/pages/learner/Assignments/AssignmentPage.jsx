import { useEffect, useMemo, useState } from "react";
import { ClipboardList } from "lucide-react";

import api from "../../../service/api";
import AssignmentTabs from "./Sub Components/AssignmentTabs.jsx";
import AssignmentCard from "./Sub Components/AssignmentCard.jsx";

const isPastDue = (assignment) => {
  const deadline = new Date(assignment?.deadline).getTime();
  return Number.isFinite(deadline) && deadline < Date.now();
};

const toNumber = (value) => {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
};

const getGradingDetails = (assignments) => {
  const gradedAssignment = assignments.find((assignment) => {
    const grading = assignment?.grading;
    return (
      grading != null ||
      assignment?.grade != null ||
      assignment?.score != null ||
      assignment?.obtainedMarks != null
    );
  });

  if (!gradedAssignment) {
    return { score: 0, maxScore: 0, breakdown: [], feedback: "" };
  }

  const grading = gradedAssignment?.grading || {};
  const score = toNumber(
    grading?.score ??
      grading?.obtainedMarks ??
      gradedAssignment?.grade ??
      gradedAssignment?.score ??
      gradedAssignment?.obtainedMarks,
  );
  const maxScore = toNumber(
    grading?.maxScore ??
      grading?.totalMarks ??
      gradedAssignment?.maxMarks ??
      0,
  );
  const rawBreakdown =
    grading?.breakdown ||
    grading?.gradingBreakdown ||
    gradedAssignment?.gradingBreakdown ||
    [];

  const breakdown = Array.isArray(rawBreakdown)
    ? rawBreakdown
    : Object.entries(rawBreakdown).map(([label, value]) => ({
        label,
        score: toNumber(
          typeof value === "object"
            ? value?.score ?? value?.marks
            : value,
        ),
        maxScore: toNumber(
          typeof value === "object"
            ? value?.maxScore ?? value?.totalMarks
            : 0,
        ),
      }));

  return {
    score,
    maxScore,
    breakdown,
    feedback:
      grading?.feedback ||
      gradedAssignment?.instructorFeedback ||
      gradedAssignment?.feedback ||
      "",
  };
};

function Assignments() {
  const [activeTab, setActiveTab] = useState("all");
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    const loadAssignments = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await api.get("/learner/assignments", {
          signal: controller.signal,
        });
        const assignmentRecords = response.data?.data;

        if (!Array.isArray(assignmentRecords)) {
          throw new Error("The assignments response was invalid.");
        }

        if (!controller.signal.aborted) {
          setAssignments(assignmentRecords);
        }
      } catch (requestError) {
        if (!controller.signal.aborted) {
          setError(
            requestError.response?.data?.message ||
              requestError.message ||
              "Unable to load assignments.",
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    loadAssignments();
    return () => controller.abort();
  }, []);

  const assignmentCounts = useMemo(() => {
    const pastDue = assignments.filter(isPastDue).length;
    const submitted = assignments.filter(
      (assignment) => Boolean(assignment?.submitted),
    ).length;
    const grades = assignments.filter((assignment) =>
      ["grade", "grading", "score", "obtainedMarks"].some(
        (key) => assignment?.[key] != null,
      ),
    ).length;

    return {
      all: assignments.length,
      upcoming: assignments.length - pastDue,
      overdue: pastDue,
      submitted,
      grades,
    };
  }, [assignments]);

  const gradingDetails = useMemo(
    () => getGradingDetails(assignments),
    [assignments],
  );

  const filteredAssignments = useMemo(() => {
    if (activeTab === "upcoming") {
      return assignments.filter((assignment) => !isPastDue(assignment));
    }

    if (activeTab === "overdue") {
      return assignments.filter(isPastDue);
    }

    if (activeTab === "submitted") {
      return assignments.filter((assignment) => Boolean(assignment?.submitted));
    }

    if (activeTab === "grades") {
      return assignments.filter((assignment) =>
        ["grade", "grading", "score", "obtainedMarks"].some(
          (key) => assignment?.[key] != null,
        ),
      );
    }

    return assignments;
  }, [activeTab, assignments]);

  return (
    <div className="grid w-full grid-cols-1 gap-4 pb-6 xl:grid-cols-[minmax(0,1.72fr)_minmax(280px,0.78fr)]">
      <div className="min-w-0">
        <AssignmentTabs
          activeTab={activeTab}
          onTabChange={setActiveTab}
          counts={assignmentCounts}
        />

        <div className="mt-3 min-h-[420px] rounded-xl border border-gray-200 bg-white px-3 py-4 sm:px-4">
          <div className="mb-1">
            <h2 className="text-sm font-semibold text-[#30313a]">
              Your assignments
            </h2>
            <p className="mt-0.5 text-[11px] text-gray-400">
              Stay on top of your coursework and upcoming deadlines.
            </p>
          </div>

          {loading ? (
            <p className="py-10 text-center text-sm text-gray-500">
              Loading assignments...
            </p>
          ) : error ? (
            <p role="alert" className="py-10 text-center text-sm text-red-600">
              {error}
            </p>
          ) : filteredAssignments.length ? (
            <div className="divide-y divide-gray-100">
              {filteredAssignments.map((assignment) => (
                <AssignmentCard
                  key={assignment?._id}
                  assignment={assignment}
                />
              ))}
            </div>
          ) : (
            <div className="py-12 text-center">
              <ClipboardList size={30} className="mx-auto text-gray-300" />
              <h3 className="mt-3 text-sm font-semibold text-gray-800">
                No assignments found
              </h3>
              <p className="mt-1 text-xs text-gray-500">
                Published assignments from your enrolled courses will appear here.
              </p>
            </div>
          )}
        </div>
      </div>

      <aside className="space-y-4">
        <section className="rounded-xl border border-gray-200 bg-white px-4 py-4 mt-[40px]">
          <h2 className="text-sm font-semibold text-[#30313a]">
            Assignment grading
          </h2>
          <p className="mt-1 text-[11px] text-gray-400">
            Grades will appear here when an assignment is assessed.
          </p>

          <div className="mt-4 flex items-end justify-between">
            <div>
              <p className="text-[10px] text-gray-400">Your grade</p>
              <div className="mt-1 flex items-end gap-1.5">
                <span className="text-[26px] font-bold leading-none text-[#22b99a]">
                  {gradingDetails.score}
                </span>
                <span className="pb-0.5 text-[10px] text-gray-400">
                  / {gradingDetails.maxScore}
                </span>
              </div>
            </div>
            <span className="rounded-full bg-[#e7f7ef] px-2.5 py-1.5 text-[9px] font-semibold text-[#29936f]">
              {gradingDetails.score > 0 ? "Graded" : "Not graded"}
            </span>
          </div>

          <div className="mt-5 border-t border-gray-100 pt-3">
            <h3 className="text-xs font-semibold text-[#3b3d46]">
              Grading breakdown
            </h3>
            {gradingDetails.breakdown.length ? (
              gradingDetails.breakdown.map((item, index) => {
                const label =
                  item?.label || item?.name || `Grade ${index + 1}`;
                const score = toNumber(item?.score ?? item?.marks);
                const maxScore = toNumber(
                  item?.maxScore ?? item?.totalMarks,
                );

                return (
                  <div
                    key={`${label}-${index}`}
                    className="mt-2.5 flex items-center justify-between rounded-md bg-[#f8f9fb] px-2.5 py-2"
                  >
                    <span className="text-[9px] text-gray-500">{label}</span>
                    <span className="text-[9px] font-semibold text-[#51535d]">
                      {score} / {maxScore}
                    </span>
                  </div>
                );
              })
            ) : (
              <p className="mt-2.5 rounded-md bg-[#f8f9fb] px-2.5 py-2 text-[9px] text-gray-400">
                No grading data available.
              </p>
            )}
          </div>
        </section>

        <section className="rounded-xl border border-gray-200 bg-white px-4 py-4">
          <h2 className="text-sm font-semibold text-[#30313a]">
            Instructor feedback
          </h2>
          <p className="mt-2 text-[9px] leading-4 text-gray-500">
            {gradingDetails.feedback || "No instructor feedback available."}
          </p>
        </section>
      </aside>
    </div>
  );
}

export default Assignments;
