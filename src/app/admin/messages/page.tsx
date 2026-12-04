"use client";
import { useRepo } from "@/hooks/use-repo";
import { messageRepo } from "@/services/content-service";
import { Title } from "@/components/dashboard/shared";
import { Empty, Loading } from "@/components/ui/misc";
import { useAction } from "@/components/ui/toast";

export default function Page() {
  const { data, loading } = useRepo(messageRepo);
  const run = useAction();
  if (loading) return <Loading />;
  return (<><Title title="Messages" text="Messages sent through the website contact form." />
    {!data.length && <Empty title="No messages yet">Submit the contact form to see one here.</Empty>}
    <ul className="space-y-3">{[...data].reverse().map((m) => <li key={m.id} className="panel p-4"><p className="font-bold">{m.name}</p><p className="text-xs text-fog">{[m.phone, m.email].filter(Boolean).join(" · ")} · {new Date(m.createdAt).toLocaleString("en-GB", { timeZone: "Africa/Nairobi", dateStyle: "medium", timeStyle: "short" })}</p><p className="mt-2 whitespace-pre-line break-words text-sm">{m.message}</p><button className="btn btn-danger btn-sm mt-3" onClick={() => run(() => messageRepo.remove(m.id), "Message deleted.")}>Delete</button></li>)}</ul></>);
}
