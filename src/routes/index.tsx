import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { RedirectToSignIn } from "@/lib/auth/gates";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { DEMO_HOUSE_CODE, emailToCode, emailToName, isAccountEmail, isFamilyEmail } from "@/lib/family/names";
import { maySkipPassword, readRemember } from "@/lib/family/remember";
import { Boot } from "@/components/family/bits";
import { FamilyApp } from "@/components/family/shell";
import { PasswordGate } from "./login";

export const Route = createFileRoute("/")({ component: HomePage });

function HomePage() {
  const { user, isPending } = useCurrentUserState();
  const [ready, setReady] = useState(false);
  const [gate, setGate] = useState<"wait" | "app" | "password">("wait");
  useEffect(() => setReady(true), []);
  const account = isAccountEmail(user?.primaryEmail);
  const name = emailToName(user?.primaryEmail) ?? user?.displayName ?? "";
  const code = account ? "" : (emailToCode(user?.primaryEmail) ?? readRemember()?.code ?? DEMO_HOUSE_CODE);
  useEffect(() => {
    if (!user || !isFamilyEmail(user.primaryEmail)) return;
    setGate(maySkipPassword(name, code, account) ? "app" : "password");
  }, [account, code, name, user]);
  if (!ready || isPending) return <Boot />;
  if (!user || !isFamilyEmail(user.primaryEmail)) return <RedirectToSignIn />;
  if (gate === "wait") return <Boot />;
  if (gate === "password") return <PasswordGate name={name} code={code} account={account} onDone={() => setGate("app")} />;
  return <FamilyApp userId={user.id} displayName={user.displayName} />;
}