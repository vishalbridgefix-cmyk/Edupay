const bars = Array.from({ length: 10 }, (_, index) => ({
  delay: `${(index + 1) / 10}s`,
  rotation: `${(index + 1) * 36}deg`,
}));

function ExploreCoursesLoader() {
  return (
    <div
      role="status"
      aria-label="Loading courses"
      className="flex min-h-56 flex-col items-center justify-center rounded-xl border border-gray-100 bg-white px-4 py-10"
    >
      <div className="relative h-10 w-10">
        <div className="absolute left-1/2 top-1/2 h-[9px] w-[9px] -translate-x-1/2 -translate-y-1/2">
          {bars.map(({ delay, rotation }, index) => (
            <div
              key={index}
              aria-hidden="true"
              className="absolute left-0 top-0 h-[150%] w-1/2 origin-center animate-[course-spinner_1s_infinite_ease] bg-[#474bff]"
              style={{
                "--rotation": rotation,
                animationDelay: delay,
                transform: `rotate(${rotation}) translateY(150%)`,
              }}
            />
          ))}
        </div>
      </div>
      <span className="mt-2 text-sm text-gray-500">Loading courses...</span>
    </div>
  );
}

export default ExploreCoursesLoader;
