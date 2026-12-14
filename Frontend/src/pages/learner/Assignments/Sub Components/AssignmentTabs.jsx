const tabs = [
  { label: "All assignments", value: "all" },
  { label: "Upcoming", value: "upcoming" },
  { label: "Past due", value: "overdue" },
];

function AssignmentTabs({ activeTab, onTabChange, counts }) {
  return (
    <div className="flex items-center gap-1.5 overflow-x-auto">
      {tabs.map((tab) => (
        <button
          key={tab.value}
          type="button"
          onClick={() => onTabChange(tab.value)}
          className={`shrink-0 rounded-full px-3.5 py-1.5 text-[11px] font-semibold transition ${
            activeTab === tab.value
              ? "bg-[#6758d9] text-white shadow-sm"
              : "bg-white text-gray-500 hover:bg-gray-50 hover:text-gray-800"
          }`}
        >
          {tab.label}
          <span className="ml-1 opacity-75">· {counts[tab.value]}</span>
        </button>
      ))}
    </div>
  );
}

export default AssignmentTabs;
