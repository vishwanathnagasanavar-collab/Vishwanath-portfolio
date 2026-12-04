export function AtmosphericBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none select-none fixed inset-0 overflow-hidden z-0"
    >
      {/* Large top-left curved shapes */}
      <div className="absolute -top-40 -left-40 w-[560px] h-[560px] rounded-full bg-surface-container opacity-40" />
      <div className="absolute top-1/2 -left-24 w-[380px] h-[380px] rounded-full bg-surface-container-low opacity-50" />

      {/* Faded background portfolio preview column on the right */}
      <div className="hidden lg:flex flex-col gap-gutter-lg absolute -top-12 right-8 w-[420px] opacity-15">
        {/* Preview 1: About Me */}
        <div className="rounded-lg bg-surface-container-high p-gutter-lg shadow-lg flex flex-col gap-gutter-sm">
          <div className="flex items-center justify-between">
            <div className="w-8 h-3 rounded-full bg-on-surface" />
            <div className="w-16 h-2 rounded-full bg-on-surface-variant" />
          </div>
          <div className="w-40 h-4 rounded-full bg-on-surface mt-gutter-xs" />
          <div className="w-64 h-2.5 rounded-full bg-on-surface-variant" />
          <div className="w-52 h-2.5 rounded-full bg-on-surface-variant" />
        </div>

        {/* Preview 2: Technical Skills */}
        <div className="rounded-lg bg-surface-container p-gutter-lg shadow-lg flex flex-col gap-gutter-sm">
          <div className="w-24 h-2.5 rounded-full bg-lavender" />
          <div className="grid grid-cols-3 gap-gutter-xs">
            <div className="h-7 rounded-sm bg-surface-container-low" />
            <div className="h-7 rounded-sm bg-surface-container-low" />
            <div className="h-7 rounded-sm bg-surface-container-low" />
          </div>
        </div>

        {/* Preview 3: My Projects */}
        <div className="rounded-lg bg-surface-container-high p-gutter-lg shadow-lg flex flex-col gap-gutter-sm">
          <div className="w-20 h-2.5 rounded-full bg-on-surface-variant" />
          <div className="w-48 h-4 rounded-full bg-on-surface" />
          <div className="w-full h-20 rounded-md bg-surface-container-low" />
        </div>

        {/* Preview 4: Education & Contact */}
        <div className="rounded-lg bg-surface-container p-gutter-lg shadow-lg flex flex-col gap-gutter-sm">
          <div className="w-28 h-2.5 rounded-full bg-lavender" />
          <div className="w-56 h-3.5 rounded-full bg-on-surface" />
        </div>
      </div>
    </div>
  );
}
