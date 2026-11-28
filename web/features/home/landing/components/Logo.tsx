import Image from "next/image";

export default function Logo({ light = false }: { light?: boolean }) {
  return (
    <Image
      src="/linkbridge-brand.png"
      alt="LinkBridge"
      width={680}
      height={397}
      priority={!light}
      className={`h-14 w-auto rounded-md ${light ? "bg-white p-1" : ""}`}
    />
  );
}
