import { OngletsMediatrice } from "@/components/navigation";

export default function LayoutMediatrice({ children }: { children: React.ReactNode }) {
  return (
    <>
      <main className="mx-auto max-w-lg px-4 pt-6 pb-28">{children}</main>
      <OngletsMediatrice />
    </>
  );
}
