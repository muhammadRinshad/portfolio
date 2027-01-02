"use client";

import { useState } from "react";
import Image, { type ImageProps } from "next/image";

/**
 * A next/image that shows a soft shimmering placeholder until the picture has loaded,
 * then fades the picture in. The parent must be positioned (it is used with `fill`).
 */
export default function ShimmerImage({ className = "", onLoad, alt, ...props }: ImageProps) {
    const [loaded, setLoaded] = useState(false);
    return (
        <>
            <span
                aria-hidden="true"
                className={`shimmer pointer-events-none absolute inset-0 transition-opacity duration-500 ${loaded ? "opacity-0" : "opacity-100"}`}
            />
            <Image
                {...props}
                alt={alt}
                onLoad={(e) => { setLoaded(true); onLoad?.(e); }}
                className={`${className} transition-[opacity,transform] ${loaded ? "opacity-100" : "opacity-0"}`}
            />
        </>
    );
}
