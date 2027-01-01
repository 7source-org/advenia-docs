import Image from "next/image";

interface BrandLogoProps {
    className?: string;
}

/**
 * Official Advenia horizontal mark from the Acolhida brand kit.
 * Uses royal on light surfaces and white on dark surfaces, keeping at least 120 px width (32 px height -> ~126 px width).
 */
export function BrandLogo({ className }: BrandLogoProps) {
    return (
        <span className={`inline-flex items-center ${className ?? ""}`.trim()}>
            <Image
                src="/brand/advenia-horizontal-royal.svg"
                alt="Advenia"
                width={126}
                height={32}
                priority
                className="h-8 w-auto dark:hidden"
            />
            <Image
                src="/brand/advenia-horizontal-branco.svg"
                alt="Advenia"
                width={126}
                height={32}
                priority
                className="hidden h-8 w-auto dark:block"
            />
        </span>
    );
}
