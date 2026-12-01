import type { SVGProps } from "react";

interface SandyBridgeMarkProps extends SVGProps<SVGSVGElement> {
    size?: number;
}

/**
 * Geometric 32x32 silicon ring-bus stamp mark for sandybridge.io.
 * Echoes the structural precision of M.F. Miller Supply Co.'s StudioMark
 * while referencing the 2011 Sandy Bridge ring-bus die architecture.
 */
export function SandyBridgeMark({ size = 24, className, ...props }: SandyBridgeMarkProps) {
    return (
        <svg
            width={size}
            height={size}
            viewBox="0 0 32 32"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
            className={className}
            {...props}
        >
            <rect x="2.5" y="2.5" width="27" height="27" rx="4" stroke="currentColor" strokeWidth="1.75" />
            <rect
                x="7.5"
                y="7.5"
                width="17"
                height="17"
                rx="2"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeOpacity="0.55"
            />
            <path
                d="M11 12.5H21M11 19.5H21"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="square"
            />
            <path d="M14 12.5V19.5M18 12.5V19.5" stroke="currentColor" strokeWidth="1.75" />
            <circle cx="7.5" cy="7.5" r="1.5" fill="currentColor" />
            <circle cx="24.5" cy="7.5" r="1.5" fill="currentColor" />
            <circle cx="7.5" cy="24.5" r="1.5" fill="currentColor" />
            <circle cx="24.5" cy="24.5" r="1.5" fill="currentColor" />
        </svg>
    );
}
