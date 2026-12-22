import WarpedGrid from './WarpedGrid'

/*
 * One persistent grid surface for the whole document.
 *
 * The host is fixed to the viewport and sits behind every section, so the
 * shader keeps its state while the page scrolls. The canvas is never
 * re-mounted or re-sized by a section change.
 */
export default function GridBackdrop() {
  return (
    <div className="grid-backdrop" aria-hidden="true">
      <WarpedGrid />
    </div>
  )
}
