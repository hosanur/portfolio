export function NetworkTopologyIllustration() {
  return (
    <figure
      aria-label="ISP core to optical access network topology diagram"
      className="relative w-full border border-ink-700/90 bg-ink-950/90 p-5"
    >
      <div className="mb-4 flex items-center justify-between border-b border-ink-700/80 pb-3 font-mono text-[10px] uppercase tracking-[0.16em] text-dim">
        <span>TOPOLOGY // ISP ACCESS → CORE</span>
        <span className="flex items-center gap-2 text-signal">
          <span className="inline-block h-1.5 w-1.5 bg-signal signal-pulse" />
          FIBER PATH
        </span>
      </div>

      <svg
        viewBox="0 0 540 410"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-auto w-full"
        role="img"
        aria-labelledby="topology-title"
      >
        <title id="topology-title">ISP Network Topology: BGP Core, BRAS Distribution, OLT GPON/EPON, Optical Splitter, and ONT Access</title>

        {/* Layer coordinate lines */}
        <line x1="20" y1="68" x2="520" y2="68" stroke="#1B222E" strokeDasharray="2 4" />
        <line x1="20" y1="168" x2="520" y2="168" stroke="#1B222E" strokeDasharray="2 4" />
        <line x1="20" y1="268" x2="520" y2="268" stroke="#1B222E" strokeDasharray="2 4" />
        <line x1="20" y1="354" x2="520" y2="354" stroke="#1B222E" strokeDasharray="2 4" />

        {/* Layer labels */}
        <text x="20" y="54" fill="#667385" fontFamily="IBM Plex Mono, monospace" fontSize="9.5" letterSpacing="1.2">
          CORE / BGP
        </text>
        <text x="20" y="154" fill="#667385" fontFamily="IBM Plex Mono, monospace" fontSize="9.5" letterSpacing="1.2">
          DISTRIBUTION
        </text>
        <text x="20" y="254" fill="#667385" fontFamily="IBM Plex Mono, monospace" fontSize="9.5" letterSpacing="1.2">
          OLT / PON
        </text>
        <text x="20" y="340" fill="#667385" fontFamily="IBM Plex Mono, monospace" fontSize="9.5" letterSpacing="1.2">
          SUBSCRIBER
        </text>

        {/* Static structural links */}
        <path d="M210 86 L210 138" stroke="#54D6FF" strokeOpacity="0.65" strokeWidth="1.5" />
        <path d="M380 86 L380 138" stroke="#242D3D" strokeWidth="1.25" />
        <path d="M262 68 L328 68" stroke="#54D6FF" strokeOpacity="0.5" strokeWidth="1.25" strokeDasharray="4 3" />
        <path d="M245 86 L345 138" stroke="#1B222E" strokeWidth="1" />
        <path d="M345 86 L245 138" stroke="#1B222E" strokeWidth="1" />

        <path d="M210 186 L295 236" stroke="#54D6FF" strokeOpacity="0.65" strokeWidth="1.5" />
        <path d="M380 186 L295 236" stroke="#334056" strokeWidth="1.15" />

        <path d="M295 284 L295 312" stroke="#54D6FF" strokeWidth="1.5" />
        <path d="M295 312 L165 338" stroke="#54D6FF" strokeOpacity="0.55" strokeWidth="1.1" />
        <path d="M295 312 L295 338" stroke="#54D6FF" strokeOpacity="0.8" strokeWidth="1.1" />
        <path d="M295 312 L425 338" stroke="#54D6FF" strokeOpacity="0.55" strokeWidth="1.1" />

        {/* Animated fiber-optic pulse along primary path */}
        <path
          d="M210 86 L210 186 L295 236 L295 338"
          stroke="#54D6FF"
          strokeWidth="2"
          strokeLinecap="round"
          className="fiber-trail"
        />

        {/* Core Router 01 */}
        <rect x="158" y="46" width="104" height="40" fill="#11151C" stroke="#54D6FF" strokeWidth="1.25" />
        <rect x="166" y="54" width="6" height="6" fill="#54D6FF" />
        <text x="178" y="61" fill="#F2F4F8" fontFamily="IBM Plex Mono, monospace" fontSize="10.5" fontWeight="500">
          CORE-RTR-01
        </text>
        <text x="166" y="77" fill="#9AA5B4" fontFamily="IBM Plex Mono, monospace" fontSize="9">
          BGP · OSPF · 10G
        </text>

        {/* Core Router 02 */}
        <rect x="328" y="46" width="104" height="40" fill="#11151C" stroke="#242D3D" strokeWidth="1.25" />
        <rect x="336" y="54" width="6" height="6" fill="#667385" />
        <text x="348" y="61" fill="#F2F4F8" fontFamily="IBM Plex Mono, monospace" fontSize="10.5" fontWeight="500">
          CORE-RTR-02
        </text>
        <text x="336" y="77" fill="#9AA5B4" fontFamily="IBM Plex Mono, monospace" fontSize="9">
          REDUNDANT PEER
        </text>

        {/* Distribution / BRAS */}
        <rect x="150" y="138" width="120" height="48" fill="#11151C" stroke="#F2F4F8" strokeOpacity="0.35" strokeWidth="1" />
        <text x="160" y="157" fill="#F2F4F8" fontFamily="IBM Plex Mono, monospace" fontSize="10.5" fontWeight="500">
          BRAS / ROUTER
        </text>
        <text x="160" y="174" fill="#9AA5B4" fontFamily="IBM Plex Mono, monospace" fontSize="9">
          PPPoE · NAT · VLAN
        </text>

        {/* Monitoring */}
        <rect x="326" y="138" width="114" height="48" fill="#11151C" stroke="#242D3D" strokeWidth="1" />
        <circle cx="337" cy="153" r="3" fill="#54D6FF" className="signal-pulse" />
        <text x="346" y="157" fill="#F2F4F8" fontFamily="IBM Plex Mono, monospace" fontSize="10.5" fontWeight="500">
          TELEMETRY
        </text>
        <text x="336" y="174" fill="#9AA5B4" fontFamily="IBM Plex Mono, monospace" fontSize="9">
          SNMP · SYSLOG
        </text>

        {/* OLT Node */}
        <rect x="225" y="236" width="140" height="48" fill="#11151C" stroke="#54D6FF" strokeWidth="1.25" />
        <text x="237" y="256" fill="#F2F4F8" fontFamily="IBM Plex Mono, monospace" fontSize="10.5" fontWeight="500">
          OLT · GPON / EPON
        </text>
        <text x="237" y="273" fill="#54D6FF" fontFamily="IBM Plex Mono, monospace" fontSize="9">
          OPTICAL ACCESS
        </text>

        {/* Optical Splitter diamond */}
        <polygon points="295,303 304,312 295,321 286,312" fill="#090B0F" stroke="#54D6FF" strokeWidth="1.25" />
        <text x="313" y="315" fill="#9AA5B4" fontFamily="IBM Plex Mono, monospace" fontSize="8.5">
          1:N SPLITTER
        </text>

        {/* Subscriber ONUs */}
        {[
          { x: 115, label: 'ONU-01', sub: 'FTTH LINK' },
          { x: 245, label: 'ONU-02', sub: 'ENTERPRISE' },
          { x: 375, label: 'ONU-03', sub: 'FTTH LINK' },
        ].map((node) => (
          <g key={node.label}>
            <rect x={node.x} y="338" width="100" height="36" fill="#11151C" stroke="#242D3D" strokeWidth="1" />
            <text x={node.x + 10} y="354" fill="#F2F4F8" fontFamily="IBM Plex Mono, monospace" fontSize="9.5">
              {node.label}
            </text>
            <text x={node.x + 10} y="367" fill="#667385" fontFamily="IBM Plex Mono, monospace" fontSize="8.5">
              {node.sub}
            </text>
          </g>
        ))}

        <text x="218" y="116" fill="#54D6FF" fontFamily="IBM Plex Mono, monospace" fontSize="8.5">
          UPLINK
        </text>
        <text x="195" y="218" fill="#9AA5B4" fontFamily="IBM Plex Mono, monospace" fontSize="8.5">
          FIBER TRUNK
        </text>
      </svg>

      <figcaption className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-ink-700/80 pt-3 font-mono text-[10px] text-dim">
        <span>GPON / EPON · ROUTING · CORE ARCHITECTURE</span>
        <span className="text-muted">SCHEMATIC 01</span>
      </figcaption>
    </figure>
  );
}
