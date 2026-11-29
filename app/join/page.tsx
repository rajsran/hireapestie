import type { Metadata } from "next";
import JoinClient from "./JoinClient";

export const metadata: Metadata = {
  title: "Join the Team | Hire a Pestie",
  description: "Apply to become a Pestie. Join Hire a Pestie's pest control team across Melbourne, Geelong, Bendigo and Ballarat.",
  robots: { index: false, follow: false },
};

export default function JoinPage() {
  return <JoinClient />;
}
