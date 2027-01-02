import { Link } from 'react-router-dom'

export function NotFound() {
  return (
    <div className="page">
      <article className="page-main notfound">
        <p className="eyebrow">Error 404</p>
        <h1>That page is not on the map</h1>
        <p className="lede">The address does not match any lesson or reference page. It may have moved, or the link has a typo.</p>
        <p>
          <Link to="/" className="cta">Back to the course map</Link>
        </p>
        <pre className="nf-art" aria-hidden="true">{'scene.find("this page")\n# 0 splats selected\nno route matched'}</pre>
      </article>
    </div>
  )
}
