import Link from "next/link";
export default function NotFound() {
  return (<main id="main"><h1>Report not found</h1><p className="sub">This link may be mistyped or the report was removed.</p><p><Link className="btn" href="/">Make your own report</Link></p></main>);
}
