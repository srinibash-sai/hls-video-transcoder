"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Clapperboard, CloudUpload, LayoutGrid } from "lucide-react";

const navigation = [
  { href: "/", label: "Library", icon: LayoutGrid },
  { href: "/upload", label: "Upload", icon: CloudUpload },
];

export function SiteHeader() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-20 border-b border-black/5 bg-[#f7f6f2]/90 backdrop-blur-xl">
      <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between px-5 sm:px-8">
        <Link href="/" className="flex items-center gap-3" aria-label="Frame home">
          <span className="flex size-10 items-center justify-center rounded-xl bg-[#19332f] text-[#c7f36b]">
            <Clapperboard size={19} strokeWidth={2.2} />
          </span>
          <span className="text-[17px] font-semibold tracking-[-0.04em] text-[#1d2925]">
            frame<span className="text-[#7a837c]">/</span>
          </span>
        </Link>

        <nav aria-label="Main navigation" className="flex items-center gap-1">
          {navigation.map(({ href, label, icon: Icon }) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={`flex h-10 items-center gap-2 rounded-full px-4 text-sm font-medium transition-colors ${
                  active
                    ? "bg-[#e9e9df] text-[#1d2925]"
                    : "text-[#758079] hover:bg-black/[0.04] hover:text-[#1d2925]"
                }`}
              >
                <Icon size={16} strokeWidth={1.8} />
                <span>{label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2 text-xs font-medium text-[#758079] sm:flex">
          <span className="size-2 rounded-full bg-[#9bd344]" />
          Your video workspace
        </div>
      </div>
    </header>
  );
}
