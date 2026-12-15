const tabs = [
  { label: "All assignments", value: "all" },
  { label: "To do", value: "upcoming" },
  { label: "Submitted", value: "submitted" },
  { label: "Grades", value: "grades" },
];

function AssignmentTabs({ activeTab, onTabChange, counts }) {
  return (
    <div className="grid grid-cols-4 gap-1 sm:flex sm:flex-wrap sm:items-center">
      {tabs.map((tab) => (
        <button
          key={tab.value}
          type="button"
          onClick={() => onTabChange(tab.value)}
          className={`w-full justify-center whitespace-nowrap rounded-full px-1 py-1.5 text-[11px] font-semibold transition sm:w-auto sm:px-3.5 ${
            activeTab === tab.value
              ? "bg-[#6758d9] text-white shadow-sm"
              : "bg-white text-gray-500 hover:bg-gray-50 hover:text-gray-800"
          }`}
        >
          {tab.label}
          <span className="hidden ml-1 opacity-75 sm:inline">
            · {counts?.[tab.value] ?? 0}
          </span>
        </button>
      ))}
    </div>
  );
}

export default AssignmentTabs;
