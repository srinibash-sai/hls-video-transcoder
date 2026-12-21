import { Check, ShieldCheck } from "lucide-react";

const uploadBenefits = [
  "Files up to 5 GB",
  "Secure direct-to-storage transfer",
  "Processing begins after upload",
];

export function UploadSecurityCard() {
  return (
    <aside className="rounded-[24px] border border-[#e5e3db] bg-white p-5 sm:p-6">
      <div className="flex size-10 items-center justify-center rounded-xl bg-[#eff2ea] text-[#52694f]">
        <ShieldCheck size={19} />
      </div>
      <h2 className="mt-4 text-base font-semibold text-[#34423b]">
        Your upload, protected
      </h2>
      <p className="mt-2 text-sm leading-6 text-[#818a83]">
        Your video is sent directly to secure storage using a temporary upload
        link. The link expires automatically.
      </p>
      <div className="mt-5 space-y-3 border-t border-[#eeede7] pt-5">
        {uploadBenefits.map((item) => (
          <div
            key={item}
            className="flex items-center gap-2.5 text-xs font-medium text-[#68756c]"
          >
            <span className="flex size-5 items-center justify-center rounded-full bg-[#eaf2df] text-[#63843c]">
              <Check size={12} strokeWidth={2.5} />
            </span>
            {item}
          </div>
        ))}
      </div>
    </aside>
  );
}
