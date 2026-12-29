/** Marks values that are placeholders until staff save real ones. */
export const DemoTag = ({ what = 'Demo' }: { what?: string }) => <span className="demo-tag">{what}</span>
