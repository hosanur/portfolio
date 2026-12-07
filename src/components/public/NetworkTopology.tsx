export function NetworkTopologyIllustration() {
  return (
    <figure
      aria-label="ISP core to optical access network topology diagram"
      className="relative w-full border border-ink-700 bg-ink-950/90 p-5 sm:p-6"
    >
      <div className="mb-4 flex items-center justify-between border-b border-ink-700 pb-3 font-mono text-[11px] uppercase tracking-[0.14em] text-dim">
        <span>TOPOLOGY // ISP ACCESS TO CORE</span>
        <span className="flex items-center gap-2 text-cyan">
          <span className="inline-block h-1.5 w-1.5 bg-cyan signal-pulse" />
          L1–L3 PATH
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
        <title id="topology-title">ISP Network Topology: Upstream BGP Core, Aggregation, OLT GPON, Splitter, and ONT Access</title>

        {/* Subtle structural coordinate lines */}
        <line x1="20" y1="68" x2="520" y2="68" stroke="#1D2025" strokeDasharray="2 4" />
        <line x1="20" y1="168" x2="520" y2="168" stroke="#1D2025" strokeDasharray="2 4" />
        <line x1="20" y1="268" x2="520" y2="268" stroke="#1D2025" strokeDasharray="2 4" />
        <line x1="20" y1="354" x2="520" y2="354" stroke="#1D2025" strokeDasharray="2 4" />

        {/* Layer labels on left */}
        <text x="20" y="54" fill="#646A73" fontFamily="IBM Plex Mono, monospace" fontSize="9.5" letterSpacing="1.2">
          CORE / BGP
        </text>
        <text x="20" y="154" fill="#646A73" fontFamily="IBM Plex Mono, monospace" fontSize="9.5" letterSpacing="1.2">
          DISTRIBUTION
        </text>
        <text x="20" y="254" fill="#646A73" fontFamily="IBM Plex Mono, monospace" fontSize="9.5" letterSpacing="1.2">
          OLT / PON
        </text>
        <text x="20" y="340" fill="#646A73" fontFamily="IBM Plex Mono, monospace" fontSize="9.5" letterSpacing="1.2">
          SUBSCRIBER
        </text>

        {/* Links: Core -> Distribution */}
        <path d="M210 86 L210 138" stroke="#3D7BFF" strokeWidth="1.5" />
        <path d="M380 86 L380 138" stroke="#2E3238" strokeWidth="1.25" />
        <path d="M262 68 L328 68" stroke="#3D7BFF" strokeWidth="1.25" strokeDasharray="4 3" />
        <path d="M245 86 L345 138" stroke="#22252A" strokeWidth="1" />
        <path d="M345 86 L245 138" stroke="#22252A" strokeWidth="1" />

        {/* Links: Distribution -> OLT */}
        <path d="M210 186 L295 236" stroke="#3D7BFF" strokeWidth="1.5" />
        <path d="M380 186 L295 236" stroke="#5CCFE0" strokeWidth="1.15" strokeOpacity="0.6" />

        {/* Links: OLT -> Optical Splitter -> ONUs */}
        <path d="M295 284 L295 312" stroke="#5CCFE0" strokeWidth="1.5" />
        <path d="M295 312 L165 338" stroke="#5CCFE0" strokeWidth="1.1" strokeOpacity="0.7" />
        <path d="M295 312 L295 338" stroke="#5CCFE0" strokeWidth="1.1" strokeOpacity="0.85" />
        <path d="M295 312 L425 338" stroke="#5CCFE0" strokeWidth="1.1" strokeOpacity="0.7" />

        {/* Core Router 01 */}
        <rect x="158" y="46" width="104" height="40" fill="#121316" stroke="#3D7BFF" strokeWidth="1.25" />
        <rect x="166" y="54" width="6" height="6" fill="#3D7BFF" />
        <text x="178" y="61" fill="#ECE9E2" fontFamily="IBM Plex Mono, monospace" fontSize="10.5" fontWeight="500">
          CORE-RTR-01
        </text>
        <text x="166" y="77" fill="#9AA0A8" fontFamily="IBM Plex Mono, monospace" fontSize="9">
          BGP · OSPF · 10G
        </text>

        {/* Core Router 02 */}
        <rect x="328" y="46" width="104" height="40" fill="#121316" stroke="#2E3238" strokeWidth="1.25" />
        <rect x="336" y="54" width="6" height="6" fill="#646A73" />
        <text x="348" y="61" fill="#ECE9E2" fontFamily="IBM Plex Mono, monospace" fontSize="10.5" fontWeight="500">
          CORE-RTR-02
        </text>
        <text x="336" y="77" fill="#9AA0A8" fontFamily="IBM Plex Mono, monospace" fontSize="9">
          REDUNDANT PEER
        </text>

        {/* Distribution / BRAS */}
        <rect x="150" y="138" width="120" height="48" fill="#121316" stroke="#ECE9E2" strokeOpacity="0.45" strokeWidth="1" />
        <text x="160" y="157" fill="#ECE9E2" fontFamily="IBM Plex Mono, monospace" fontSize="10.5" fontWeight="500">
          BRAS / ROUTER
        </text>
        <text x="160" y="174" fill="#9AA0A8" fontFamily="IBM Plex Mono, monospace" fontSize="9">
          PPPoE · NAT · VLAN
        </text>

        {/* Monitoring / NOC */}
        <rect x="326" y="138" width="114" height="48" fill="#121316" stroke="#2E3238" strokeWidth="1" />
        <circle cx="337" cy="153" r="3" fill="#5CCFE0" className="signal-pulse" />
        <text x="346" y="157" fill="#ECE9E2" fontFamily="IBM Plex Mono, monospace" fontSize="10.5" fontWeight="500">
          NOC MONITOR
        </text>
        <text x="336" y="174" fill="#9AA0A8" fontFamily="IBM Plex Mono, monospace" fontSize="9">
          SNMP · SYSLOG
        </text>

        {/* OLT Node */}
        <rect x="225" y="236" width="140" height="48" fill="#121316" stroke="#5CCFE0" strokeWidth="1.25" />
        <text x="237" y="256" fill="#ECE9E2" fontFamily="IBM Plex Mono, monospace" fontSize="10.5" fontWeight="500">
          OLT · GPON / EPON
        </text>
        <text x="237" y="273" fill="#5CCFE0" fontFamily="IBM Plex Mono, monospace" fontSize="9">
          OPTICAL ACCESS
        </text>

        {/* Optical Splitter diamond */}
        <polygon points="295,303 304,312 295,321 286,312" fill="#0D0E10" stroke="#5CCFE0" strokeWidth="1.25" />
        <text x="313" y="315" fill="#9AA0A8" fontFamily="IBM Plex Mono, monospace" fontSize="8.5">
          1:N SPLITTER
        </text>

        {/* Subscriber ONUs */}
        {[
          { x: 115, label: 'ONU-01', sub: 'FTTH LINK' },
          { x: 245, label: 'ONU-02', sub: 'ENTERPRISE' },
          { x: 375, label: 'ONU-03', sub: 'FTTH LINK' },
        ].map((node) => (
          <g key={node.label}>
            <rect x={node.x} y="338" width="100" height="36" fill="#121316" stroke="#2E3238" strokeWidth="1" />
            <text x={node.x + 10} y="354" fill="#ECE9E2" fontFamily="IBM Plex Mono, monospace" fontSize="9.5">
              {node.label}
            </text>
            <text x={node.x + 10} y="367" fill="#646A73" fontFamily="IBM Plex Mono, monospace" fontSize="8.5">
              {node.sub}
            </text>
          </g>
        ))}

        {/* Link annotations */}
        <text x="218" y="116" fill="#3D7BFF" fontFamily="IBM Plex Mono, monospace" fontSize="8.5">
          UPLINK
        </text>
        <text x="195" y="218" fill="#9AA0A8" fontFamily="IBM Plex Mono, monospace" fontSize="8.5">
          TRUNK
        </text>
      </svg>

      <figcaption className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-ink-700 pt-3 font-mono text-[11px] text-dim">
        <span>REFERENCE ARCHITECTURE // ACCESS → DISTRIBUTION → CORE</span>
        <span className="text-muted">SCHEMATIC 01</span>
      </figcaption>
    </figure>
  );
}
