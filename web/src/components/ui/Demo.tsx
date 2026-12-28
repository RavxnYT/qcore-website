/** Marks values that are placeholders until staff save real ones. */
export const DemoTag = ({ what = 'Demo' }: { what?: string }) => (
  <span className="hud inline-block border border-dashed border-line-strong px-1.5 py-0.5 text-muted">
    {what}
  </span>
)
