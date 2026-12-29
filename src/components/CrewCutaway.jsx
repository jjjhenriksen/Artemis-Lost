import "../styles/crew-cutaway.css";

const tags = ["CDR", "ENG", "SCI", "MS"];
const traces = [
  "M5 13h5l4-4 3 3 4-4h5",
  "M6 13h3v-3h4v3h4V7h4v6h5",
  "M6 11h4l2-3 3 6 3-4 3 2h4",
  "M6 13h4v-2h4V9h4V7h5",
];

function Station({ index, status }) {
  return (
    <g className={`crew-bay crew-bay--${status}`} transform={`translate(${106 + index * 48} 57)`}>
      <rect width="45" height="49" fill="#07140d" />
      <rect width="45" height="49" fill="currentColor" opacity=".09" />
      <path d="M1 1h43v2H1zm2 43h39v2H3z" fill="currentColor" />
      <rect x="4" y="6" width="25" height="11" fill="#05120e" stroke="currentColor" />
      <path d={traces[index]} fill="none" stroke="currentColor" />
      <path d="M5 19h25v3H5zm28-13h9v15h-9z" fill="#729683" />
      <path d="M35 8h5v3h-5zm0 6h5v2h-5zm0 4h5v2h-5z" fill="currentColor" />
      <path d="M5 24h21v4H5zm2 4h6v15H7zm-4 15h15v1H3z" fill="#6a8377" />
      <path d="M28 23h8v12h-2v3H20v-5h9z" fill="#c2d6c5" />
      <path d="M31 24h4v9h-4zM21 35h10v2H21zm4 3h4v6h-4z" fill="#49665f" />
      <path d="M10 29h2v4h-2zm6-4h3v1h-3zm20 1h2v5h-2z" fill="currentColor" />
      <path d="M22 0v-13h-1" stroke="currentColor" fill="none" />
      <path d="M13-15h19v3H13z" fill="currentColor" />
    </g>
  );
}

export default function CrewCutaway({ roles, profiles, selectedRole }) {
  const stations = roles.map(({ id, role }) => {
    const profile = profiles.find((item) => item.id === id);
    const status = profile ? (profile.controller === "bot" ? "auto" : "human")
      : selectedRole === role ? "selected" : "open";
    return { id, role, status };
  });

  return (
    <figure className="crew-cutaway">
      <svg viewBox="0 0 400 140" shapeRendering="crispEdges" aria-hidden="true">
        {/* Registration marks, trajectory and external antenna. */}
        <g stroke="#68a68a" fill="none">
          <path d="M5 12V5h7m376 0h7v7M5 128v7h7m376 0h7v-7" />
          <path strokeDasharray="2 5" d="M0 79h400M200 0v140" />
          <path d="M97 52V28l-9-9m9 9 12-7" />
        </g>
        <path fill="#c6d7be" d="M73 25l29-15-2 5-10 7-9 3zM95 30h5v18h-5z" />
        <path fill="#eab578" d="M84 15h3v3h-3z" />
        {/* Folded solar wings and feed lines. */}
        {[10, 110].map(y => (
          <g key={y} transform={`translate(0 ${y})`}>
            <rect x="40" width="39" height="20" fill="#113522" stroke="#729d8c" />
            <path d="M49 0v20m10-20v20M69 0v20M40 10h39" stroke="#47775d" />
            <rect x="57" y={y === 10 ? 20 : -17} width="5" height="17" fill="#bd9557" />
          </g>
        ))}
        {/* Bell housings and service-module insulation. */}
        {[56, 82].map(y => (
          <g key={y} transform={`translate(12 ${y})`}>
            <path d="M0 0l19 5h10v12H19L0 22z" fill="#76948b" />
            <path d="M0 4l19 4h9v6H19L0 18z" fill="#284133" />
            <path d="M16 4h4v14h-4zm7 0h3v14h-3z" fill="#cd9555" />
          </g>
        ))}
        <path d="M37 49h52v62H37z" fill="#774729" stroke="#dfb973" />
        {Array.from({ length: 7 }, (_, i) => (
          <path key={i} d={`M${40+i*7} 51h5v55h-5z`} fill={i%2 ? "#ab7138" : "#e0a959"} />
        ))}
        <path fill="#233b35" d="M37 58h51v4H37zm0 35h51v6H37z" />
        <path fill="#c3d5c4" d="M85 50h17v60H85zm16-2h197v63H101z" />
        <path fill="#51756d" d="M102 48h196v5H102zm0 60h196v4H102zM88 54h9v53h-9z" />
        {stations.map(({ id, status }, index) => <Station key={id} index={index} status={status} />)}
        {/* Pressure bulkhead, command module and docking ring. */}
        <path fill="#e6e7cc" d="M299 49h22l42 22v17l-42 22h-22z" />
        <path fill="#7b9a90" d="M299 88h64l-42 22h-22z" />
        <path fill="#344c3e" d="M302 49h5v61h-5zm10 10h12l19 10h-31zM313 96h22l-12 7h-10z" />
        <path fill="#9debd4" d="M315 61h8l8 5h-16z" />
        <path fill="#bc6937" d="M346 62l5 2v31l-5 3z" />
        <path fill="#96aea5" d="M361 69h7v21h-7zm7 5h10v11h-10zm9-4h5v19h-5z" />
        <path fill="#f9d495" d="M108 114h9v3h-9zm173 0h9v3h-9z" />
        <path d="M108 121v4h182v-4" stroke="#66997f" fill="none" />
      </svg>
      <figcaption aria-live="polite">
        {stations.map(({ id, role, status }, index) => (
          <span className={`crew-bay crew-bay--${status}`} key={id} aria-label={`${role}: ${status}`}>
            <b>{tags[index]}</b> {status}
          </span>
        ))}
      </figcaption>
    </figure>
  );
}
