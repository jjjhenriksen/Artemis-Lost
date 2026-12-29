import { memo } from "react";
import "../styles/station-link.css";

function Dish({ x, y, size }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <path fill="#061911" d="M-28 0v-7h5v-5h3l11-39H8l11 39h6v5h4V0Z" />
      <path fill="none" stroke="#92ba9e" strokeWidth="2"
        d="M-18-10l12-38h11l12 38M-15-20l22-16H-9l22 16h-28l27 11M-4-44v35" />
      <path fill="#547f72" d="M-25-6h50v6h-50zM-12-55h24v12h-24z" />
      <path fill="#ffb456" d="M-20-5h4v2h-4zm6 0h2v2h-2zm20 0h7v2H6zM-8-52h6v4h-6z" />
      <g transform="translate(0 -59) rotate(31)">
        <path fill="#224c48" stroke="#88bd9f" d="M-47-16h94L39-6 26 2 11 7H-9L-26 2-39-6Z" />
        <path fill="none" stroke="#79a58c" d="M-39-16L-24 1M-22-16L-11 6M-6-16L0 6M12-16L7 6M31-16L20 4M42-16L33-3M-36-6h72M-26 0h52" />
        <path fill="none" stroke="#e1ebc4" d="M-45-16L0-44 45-16M-16-16L0-44 16-16" />
        <path fill="#dcf7d5" d="M-47-18h94v3h-94zM-4-45h8v5h-8z" />
        <path fill="#ff985c" d="M-2-49h4v5h-4z" />
        <g className="station-wave" stroke="#90efc7" fill="none">
          <path d="M-9-55q9-6 18 0M-14-61q14-9 28 0M-19-67q19-12 38 0" />
        </g>
      </g>
    </g>
  );
}

const Antennas = memo(function Antennas() {
  return (
    <svg className="station-scene" viewBox="0 0 384 152" aria-hidden="true" shapeRendering="crispEdges">
      <defs>
        <linearGradient id="station-night" x2="0" y2="1">
          <stop stopColor="#020c0e"/><stop offset=".72" stopColor="#144637"/><stop offset="1" stopColor="#83af85"/>
        </linearGradient>
        <radialGradient id="station-halo">
          <stop stopColor="#86dbac" stopOpacity=".45"/><stop offset="1" stopColor="#50b58d" stopOpacity="0"/>
        </radialGradient>
      </defs>
      <path fill="url(#station-night)" d="M0 0h384v152H0z"/>
      {Array.from({ length: 188 }, (_, i) => (
        <rect key={i} x={(i*i*13+i*181)%383} y={(i*23)%107} width={i%17 ? 1 : 2} height="1"
          fill={i%5 ? "#82c3a482" : "#f7ffe9"} />
      ))}
      <circle cx="309" cy="43" r="53" fill="url(#station-halo)"/>
      <circle cx="309" cy="43" r="24" fill="#0b2225"/>
      <path fill="#63caac" d="M290 28a24 24 0 0 1 31 36q5-32-31-36Z"/>
      <path fill="#d4ffdc" d="M290 28a24 24 0 0 1 42 17q-15-23-42-17ZM318 44h11v2h-11zm5 8h6v2h-6zM306 34h13v2h-13z"/>
      <path fill="#467369" d="M0 91l18 5 19-8 31 18 35-11 44 6 27-11 46 13 30-14 44 11 45-15 45 17v50H0Z"/>
      <path fill="#afd7b3" d="M36 88l32 18-30-10 6 6zm138 2 40 11-30-4zm76-1 39 10-32-4zm89-4 45 17-37-8 8 7z"/>
      <path fill="#1b433c" d="M0 101l56 13 27-11 74 16 63-15 49 10 74-11 41 10v39H0z"/>
      <path fill="#16312c" d="M0 122l87-10 124 8 173-4v36H0z"/>
      <path stroke="#65957e" fill="none" d="M0 140l102-9 90-13 94 12 98 10M23 137l69-20 195 10 51 3" />
      <Dish x={51} y={118} size={.46}/>
      <Dish x={273} y={127} size={.70}/>
      <Dish x={159} y={138} size={1}/>
      <path fill="#08201b" d="M0 139l118 6 152-10 114-6v23H0z"/>
      <path fill="#557e69" d="M49 145h33v1H49zm105-2h63v1h-63zm103 0h34v2h-34zm66-8h37v1h-37z"/>
    </svg>
  );
});

export default function StationLink({ seats, selected, room, connected }) {
  return (
    <div className="station-link" data-linked={Boolean(connected)}>
      <Antennas />
      <div className="station-label">
        <span>{room ? "Crew assignments" : "Seat request"}</span>
        <strong>{room ? (connected ? "Room linked" : "Last known") : (selected ? "Preflight" : "Observer")}</strong>
      </div>
      <ul className="station-bank">
        {seats.map(([id, role]) => {
          const owner = room?.members.find(member => member.seatId === id);
          const current = room ? owner && owner.id === room.me?.id : selected === id;
          const status = room ? (owner ? (current ? "You" : "Crew") : "AI") : current ? "Selected" : "—";
          return <li key={id} data-occupied={Boolean(current || owner)}>
            <span>{role}</span><b>{status}</b>
          </li>;
        })}
      </ul>
    </div>
  );
}
