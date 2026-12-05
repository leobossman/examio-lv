import { useEffect, useRef, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Bot, X } from "lucide-react";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Conversation, ConversationContent, ConversationEmptyState, ConversationScrollButton } from "@/components/ai-elements/conversation";
import { Message, MessageContent, MessageResponse } from "@/components/ai-elements/message";
import { PromptInput, PromptInputFooter, PromptInputSubmit, PromptInputTextarea } from "@/components/ai-elements/prompt-input";
import { Shimmer } from "@/components/ai-elements/shimmer";
import { Suggestion, Suggestions } from "@/components/ai-elements/suggestion";
import { useIsMobile } from "@/hooks/use-mobile";
import { askTutor } from "@/lib/tutor.functions";
import { TUTOR_CHIPS, TUTOR_DAILY_LIMIT, TUTOR_MAX_CHARS, tutorHistory, type TutorMessage } from "@/lib/tutor";
import { closeTutor, detachTutorTask, useTutor } from "@/lib/tutor-store";

type Shown = TutorMessage & { id: number };

/** The AI tutor chat; mounted once in __root and opened through openTutor() from any page. */
export function TutorPanel() {
  const { open, task } = useTutor();
  const mobile = useIsMobile();
  const [messages, setMessages] = useState<Shown[]>([]);
  const [input, setInput] = useState("");
  const [notice, setNotice] = useState<string | null>(null);
  const [left, setLeft] = useState<number | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const lastTask = useRef<string | null>(null);
  const focus = () => box.current?.querySelector("textarea")?.focus();

  const call = useServerFn(askTutor);
  const ask = useMutation({
    mutationFn: call,
    onSuccess: (reply) => {
      if (reply.ok) { setMessages((m) => [...m, { id: m.length, role: "assistant", content: reply.text }]); setLeft(reply.left); }
      else setNotice(reply.message);
    },
    onError: (e) => setNotice(e.message.includes("Unauthorized") ? "Pieslēdzies, lai rakstītu AI pasniedzējam." : "Neizdevās sazināties ar AI pasniedzēju. Mēģini vēlreiz."),
    onSettled: () => requestAnimationFrame(focus),
  });

  // a different task starts a fresh conversation, so hints never mix between tasks
  useEffect(() => {
    if (!task || task.id === lastTask.current) return;
    if (lastTask.current !== null) { setMessages([]); setNotice(null); }
    lastTask.current = task.id;
  }, [task]);

  const send = (text: string) => {
    const content = text.trim().slice(0, TUTOR_MAX_CHARS);
    if (!content || ask.isPending) return;
    const next: Shown[] = [...messages, { id: messages.length, role: "user", content }];
    setMessages(next); setInput(""); setNotice(null);
    ask.mutate({ data: { messages: tutorHistory(next), ...(task ? { task: { id: task.id, answer: task.answer.slice(0, TUTOR_MAX_CHARS), checked: task.checked } } : {}) } });
  };

  return (
    <Sheet open={open} onOpenChange={(o) => { if (!o) closeTutor(); }}>
      <SheetContent side={mobile ? "bottom" : "right"} onOpenAutoFocus={(e) => { e.preventDefault(); focus(); }}
        className={`flex flex-col gap-0 p-0 ${mobile ? "h-[88dvh] rounded-t-md" : "w-[420px] max-w-full sm:max-w-[420px]"}`}>
        <SheetHeader className="shrink-0 border-b px-4 py-3 pr-12 text-left">
          <SheetTitle className="flex items-center gap-2 font-display text-base">
            <span className="grid h-8 w-8 shrink-0 rotate-3 place-items-center rounded-sm border border-teal bg-teal-soft"><Bot className="h-4 w-4" strokeWidth={1.5} /></span>
            AI pasniedzējs
          </SheetTitle>
          <SheetDescription className="text-xs">
            {left === null ? `Līdz ${TUTOR_DAILY_LIMIT} jautājumiem dienā.` : <>Šodien atlikuši <span className="font-mono tabular-nums">{left}</span> no {TUTOR_DAILY_LIMIT} jautājumiem.</>}
          </SheetDescription>
        </SheetHeader>

        {task && (
          <div className="grid shrink-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-2 border-b bg-muted px-4 py-2 text-xs">
            <p className="min-w-0 truncate"><span className="font-semibold">{task.subject} · {task.topic}:</span> {task.question}</p>
            <button onClick={detachTutorTask} aria-label="Noņemt uzdevumu no sarunas" title="Noņemt uzdevumu no sarunas" className="grid h-7 w-7 shrink-0 place-items-center rounded-sm hover:bg-card"><X className="h-4 w-4" /></button>
          </div>
        )}

        <Conversation className="min-h-0 flex-1">
          <ConversationContent className="gap-4 p-4">
            {!messages.length && (
              <ConversationEmptyState icon={<Bot className="h-8 w-8" strokeWidth={1.5} />} title="Sveiks! Ar ko palīdzēt?"
                description={task ? "Redzu tavu uzdevumu. Palūdz mājienu vai pajautā, kas nav skaidrs." : "Pajautā par jebkuru eksāmena tēmu — iesākumā došu mājienu, nevis gatavu atbildi."} />
            )}
            {messages.map((m) => (
              <Message key={m.id} from={m.role}>
                <MessageContent className="group-[.is-user]:rounded-sm group-[.is-user]:border group-[.is-user]:border-teal group-[.is-user]:bg-teal-soft group-[.is-user]:px-3 group-[.is-user]:py-2 group-[.is-user]:text-foreground">
                  {m.role === "assistant" ? <MessageResponse>{m.content}</MessageResponse> : <p className="whitespace-pre-wrap break-words">{m.content}</p>}
                </MessageContent>
              </Message>
            ))}
            {ask.isPending && <Message from="assistant"><MessageContent><Shimmer>Domā…</Shimmer></MessageContent></Message>}
            {notice && <p role="alert" className="rounded-sm border border-destructive px-3 py-2 text-sm text-destructive">{notice}</p>}
          </ConversationContent>
          <ConversationScrollButton aria-label="Uz sarunas beigām" />
        </Conversation>

        <div ref={box} className="shrink-0 space-y-2 border-t bg-card p-3 pb-[calc(env(safe-area-inset-bottom)+0.75rem)]">
          <Suggestions className="w-full flex-wrap">
            {TUTOR_CHIPS.map((chip) => <Suggestion key={chip} suggestion={chip} onClick={send} disabled={ask.isPending} className="rounded-md" />)}
          </Suggestions>
          <PromptInput onSubmit={(m) => send(m.text)}>
            <PromptInputTextarea aria-label="Jautājums AI pasniedzējam" placeholder="Uzraksti jautājumu…" value={input} maxLength={TUTOR_MAX_CHARS}
              onChange={(e) => setInput(e.currentTarget.value)} className="min-h-12" />
            <PromptInputFooter className="justify-end">
              <PromptInputSubmit aria-label="Sūtīt" {...(ask.isPending ? { status: "submitted" as const } : {})} disabled={ask.isPending || !input.trim()} />
            </PromptInputFooter>
          </PromptInput>
        </div>
      </SheetContent>
    </Sheet>
  );
}
