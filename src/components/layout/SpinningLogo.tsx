import Image from "next/image";

interface Props {
  className?: string;
  priority?: boolean;
  alt?: string;
}

export default function SpinningLogo({ className = "h-12 w-12 sm:h-14 sm:w-14", priority, alt = "" }: Props) {
  return (
    <div className={`perspective-800 shrink-0 ${className}`}>
      <div className="relative h-full w-full transform-style-3d animate-logo-flip">
        {["front", "back"].map((face) => (
          <Image
            key={face}
            src="/logo.png"
            alt={face === "front" ? alt : ""}
            width={64}
            height={64}
            priority={priority}
            className={`absolute inset-0 h-full w-full object-contain drop-shadow-md backface-hidden ${face === "back" ? "rotate-y-180" : ""}`}
          />
        ))}
      </div>
    </div>
  );
}
