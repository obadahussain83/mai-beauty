import type { Metadata } from "next";
export const metadata: Metadata = {
  "title": "Beauty Consultation — MAI BEAUTY",
  "description": "Free personal beauty advice from MAI BEAUTY.",
  "openGraph": {
    "title": "Beauty Consultation — MAI BEAUTY",
    "description": "Free personal beauty advice from MAI BEAUTY.",
    "type": "website"
  },
  "twitter": {
    "card": "summary_large_image"
  }
};


import { ComingSoon } from "@/components/site/ComingSoon";

export default function Page() {
  return (
    <ComingSoon
      title="Beauty Consultation"
      note="Our free beauty consultation chat is on its way."
    />
  );
}
