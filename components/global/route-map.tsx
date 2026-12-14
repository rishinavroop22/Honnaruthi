"use client";

import { MotionConfig, motion } from "motion/react";
import { DELIVERIES, MYSORE } from "@/lib/deliveries";

// A plain equirectangular frame, cropped to the band the routes use.
const W = 1000;
const H = 500;
const LON0 = -130;
const LON1 = 160;
const LAT0 = 82;
const LAT1 = -40;
const x = (lon: number) => ((lon - LON0) / (LON1 - LON0)) * W;
const y = (lat: number) => ((LAT0 - lat) / (LAT0 - LAT1)) * H;

// One mark per place on the map (reviews in the same country share a mark).
const MARKS = [
  { label: "London", lat: 51.5, lon: -0.13, dx: -10, anchor: "end" as const },
  {
    label: "Germany",
    lat: 51.2,
    lon: 10.4,
    dx: 10,
    dy: -6,
    anchor: "start" as const,
  },
  {
    label: "Graz",
    lat: 47.07,
    lon: 15.44,
    dx: 10,
    dy: 12,
    anchor: "start" as const,
  },
  {
    label: "New Jersey",
    lat: 40.06,
    lon: -74.4,
    dx: 10,
    dy: 14,
    anchor: "start" as const,
  },
  { label: "Michigan", lat: 43.3, lon: -84.5, dx: -10, anchor: "end" as const },
  {
    label: "Australia",
    lat: -25.3,
    lon: 133.8,
    dx: 0,
    dy: 22,
    anchor: "middle" as const,
  },
];

const ease = [0.22, 1, 0.36, 1] as const;

function arc(lat: number, lon: number) {
  const x0 = x(MYSORE.lon);
  const y0 = y(MYSORE.lat);
  const x1 = x(lon);
  const y1 = y(lat);
  const lift = Math.min(160, Math.hypot(x1 - x0, y1 - y0) * 0.32);
  return `M ${x0} ${y0} Q ${(x0 + x1) / 2} ${Math.min(y0, y1) - lift} ${x1} ${y1}`;
}

/** Routes from Mysore to places customers named in reviews. Lines draw once in view. */
export function RouteMap() {
  const places = new Set(DELIVERIES.map((d) => d.country));
  return (
    <MotionConfig reducedMotion="user">
      <figure className="relative overflow-hidden rounded-[3px] border border-ivory/10 bg-night-2">
        <div className="overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <svg
            viewBox={`0 0 ${W} ${H}`}
            role="img"
            aria-label={`Routes from Mysore to ${[...places].join(", ")}, as described in customer reviews.`}
            className="block h-auto w-full min-w-[680px] md:min-w-0"
          >
            {/* Graticule every 15° */}
            <g stroke="var(--color-ivory)" strokeOpacity="0.07" strokeWidth="1">
              {Array.from(
                { length: Math.floor((LON1 - LON0) / 15) + 1 },
                (_, i) => {
                  const lx = x(LON0 + i * 15);
                  return <line key={`v${i}`} x1={lx} x2={lx} y1={0} y2={H} />;
                },
              )}
              {Array.from(
                { length: Math.floor((LAT0 - LAT1) / 15) + 1 },
                (_, i) => {
                  const ly = y(LAT0 - i * 15);
                  return <line key={`h${i}`} x1={0} x2={W} y1={ly} y2={ly} />;
                },
              )}
            </g>
            <line
              x1={0}
              x2={W}
              y1={y(0)}
              y2={y(0)}
              stroke="var(--color-teal)"
              strokeOpacity="0.18"
              strokeDasharray="2 6"
            />

            {MARKS.map((m, i) => (
              <motion.path
                key={m.label}
                d={arc(m.lat, m.lon)}
                fill="none"
                stroke="var(--color-teal)"
                strokeWidth="1.5"
                strokeLinecap="round"
                initial={{ pathLength: 0, opacity: 0 }}
                whileInView={{ pathLength: 1, opacity: 0.85 }}
                viewport={{ once: true, amount: 0.4 }}
                transition={{ duration: 1.6, ease, delay: 0.2 + i * 0.15 }}
              />
            ))}

            {MARKS.map((m, i) => (
              <motion.g
                key={`${m.label}-mark`}
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true, amount: 0.4 }}
                transition={{ duration: 0.5, delay: 1.4 + i * 0.15 }}
              >
                <circle
                  cx={x(m.lon)}
                  cy={y(m.lat)}
                  r="4"
                  fill="var(--color-teal-light)"
                />
                <text
                  x={x(m.lon) + m.dx}
                  y={y(m.lat) + (m.dy ?? 4)}
                  textAnchor={m.anchor}
                  className="fill-ivory font-mono text-[14px] max-md:text-[19px]"
                >
                  {m.label}
                </text>
              </motion.g>
            ))}

            <circle
              cx={x(MYSORE.lon)}
              cy={y(MYSORE.lat)}
              r="16"
              fill="var(--color-teal)"
              fillOpacity="0.15"
            />
            <circle
              cx={x(MYSORE.lon)}
              cy={y(MYSORE.lat)}
              r="6"
              fill="var(--color-teal)"
            />
            <text
              x={x(MYSORE.lon) + 14}
              y={y(MYSORE.lat) + 26}
              className="fill-teal font-display text-[22px] italic max-md:text-[28px]"
            >
              Mysore
            </text>
          </svg>
        </div>
        <figcaption className="border-t border-ivory/10 px-5 py-3 font-mono text-[12px] text-stone">
          Places named in customer reviews. Not a full list of destinations;
          positions approximate.{" "}
          <span className="md:hidden">Swipe to see the whole map.</span>
        </figcaption>
      </figure>
    </MotionConfig>
  );
}
