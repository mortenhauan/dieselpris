import { ImageResponse } from "next/og";

export const alt =
  "Dieselpris.no – forstå råvarepris, avgifter og dieselpris i Norge";
export const contentType = "image/png";
export const size = { height: 630, width: 1200 };

export default function OpenGraphImage() {
  return new ImageResponse(
    <div
      style={{
        alignItems: "center",
        background:
          "linear-gradient(145deg, #101e3b 0%, #19315c 55%, #112242 100%)",
        display: "flex",
        flexDirection: "row",
        height: "100%",
        justifyContent: "space-between",
        padding: 72,
        width: "100%",
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          maxWidth: "60%",
        }}
      >
        <div
          style={{
            background: "linear-gradient(90deg, #f06423, #f59e0b)",
            borderRadius: 6,
            height: 8,
            marginBottom: 32,
            width: 112,
          }}
        />
        <div
          style={{
            color: "#f8fafc",
            display: "flex",
            fontSize: 68,
            fontWeight: 700,
            letterSpacing: -1.2,
            lineHeight: 1.05,
          }}
        >
          Dieselpris.no
        </div>
        <div
          style={{
            color: "#dbeafe",
            display: "flex",
            flexDirection: "column",
            fontSize: 27,
            fontWeight: 500,
            lineHeight: 1.35,
            marginTop: 22,
          }}
        >
          <div>Forstå råvarepris, avgifter og dieselpris i Norge.</div>
          <div
            style={{
              color: "#93c5fd",
              fontSize: 21,
              fontWeight: 400,
              marginTop: 14,
            }}
          >
            Veiledende literpris, historikk og terminkurser for bilister og
            flåteeiere.
          </div>
        </div>
      </div>

      <div
        style={{
          alignItems: "center",
          display: "flex",
          justifyContent: "center",
        }}
      >
        <svg
          width="360"
          height="250"
          viewBox="0 0 360 250"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <line
            x1="0"
            y1="45"
            x2="360"
            y2="45"
            stroke="#29487d"
            strokeWidth="2"
            strokeDasharray="6 6"
          />
          <line
            x1="0"
            y1="125"
            x2="360"
            y2="125"
            stroke="#29487d"
            strokeWidth="2"
            strokeDasharray="6 6"
          />
          <line
            x1="0"
            y1="205"
            x2="360"
            y2="205"
            stroke="#29487d"
            strokeWidth="2"
            strokeDasharray="6 6"
          />

          <rect x="28" y="150" width="44" height="55" rx="6" fill="#3b5e94" />
          <rect x="28" y="122" width="44" height="24" rx="5" fill="#2c8c99" />
          <rect x="28" y="96" width="44" height="22" rx="5" fill="#f06423" />

          <rect x="108" y="138" width="44" height="67" rx="6" fill="#3b5e94" />
          <rect x="108" y="110" width="44" height="24" rx="5" fill="#2c8c99" />
          <rect x="108" y="82" width="44" height="24" rx="5" fill="#f06423" />

          <rect x="188" y="156" width="44" height="49" rx="6" fill="#3b5e94" />
          <rect x="188" y="128" width="44" height="24" rx="5" fill="#2c8c99" />
          <rect x="188" y="102" width="44" height="22" rx="5" fill="#f06423" />

          <rect x="268" y="126" width="44" height="79" rx="6" fill="#3b5e94" />
          <rect x="268" y="98" width="44" height="24" rx="5" fill="#2c8c99" />
          <rect x="268" y="70" width="44" height="24" rx="5" fill="#f06423" />

          <path
            d="M 50 96 L 130 82 L 210 102 L 290 70"
            stroke="#f8fafc"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle
            cx="50"
            cy="96"
            r="6"
            fill="#101e3b"
            stroke="#f8fafc"
            strokeWidth="3"
          />
          <circle
            cx="130"
            cy="82"
            r="6"
            fill="#101e3b"
            stroke="#f8fafc"
            strokeWidth="3"
          />
          <circle
            cx="210"
            cy="102"
            r="6"
            fill="#101e3b"
            stroke="#f8fafc"
            strokeWidth="3"
          />
          <circle
            cx="290"
            cy="70"
            r="7"
            fill="#f06423"
            stroke="#f8fafc"
            strokeWidth="3"
          />
        </svg>
      </div>
    </div>,
    { ...size }
  );
}
