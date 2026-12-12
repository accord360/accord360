import {Brand} from "../brand";
import { createFileRoute } from "@tanstack/react-router";
import { Button, Input, Label } from "@accord360/ui";
import { ArrowLeft, CircleCheck, ArrowRight } from "lucide-react";
import { useState, useContext, type FormEvent } from "react";
import { Appearance } from "../appearance";
import { Language, useCopy } from "../locale";
const choices = ["Auth360", "Relay360", "Agent360"];
export const Route = createFileRoute("/interest")({
  validateSearch: ({ product }) => ({
    product:
      typeof product === "string" && choices.includes(product) ? product : "",
  }),
  head: () => ({ meta: [{ title: "Register interest | Accord360" }] }),
  component: Interest,
});
function Interest() {
  const { product } = Route.useSearch();
  const { locale } = useContext(Language);
  const { t, details } = useCopy();
  const [selected, select] = useState(product ? [product] : []);
  const [state, set] = useState("idle");
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    if (!selected.length) {
      set("empty");
      return;
    }
    set("pending");
    try {
      const res = await fetch("/api/interest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          products: selected,
          email: data.get("email"),
          consent: data.has("consent"),
          locale,
        }),
      });
      set(
        res.status === 204 ? "done" : res.status === 400 ? "invalid" : "error",
      );
    } catch {
      set("error");
    }
  }
  return (
    <>
      <header>
        <div className="wrap bar">
          <Brand />
          <Appearance />
        </div>
      </header>
      <main className="wrap grid gap-10 items-center lg:grid-cols-2 py-14 lg:py-24">
        <div>
          <a href="/" className="flex gap-2 items-center mb-8">
            <ArrowLeft />
            {t("Back to home", "होम पर जाएँ")}
          </a>
          <h1>
            {t("Register", "रुचि")} <span>{t("interest.", "दर्ज करें।")}</span>
          </h1>
          <p className="max-w-md mt-6 text-lg">
            {t(
              "Choose one or more products. We’ll email you about launches and availability for just those products.",
              "एक या अधिक उत्पाद चुनें। हम केवल उन्हीं उत्पादों के लॉन्च और उपलब्धता की जानकारी ईमेल से भेजेंगे।",
            )}
          </p>
          <img
            src="/brand/stack.svg"
            alt=""
            className="hidden lg:block max-w-md w-full"
          />
        </div>
        {state === "done" ? (
          <section role="status" className="inquiry">
            <CircleCheck />
            <h2>{t("You’re on the list.", "आपका नाम सूची में है।")}</h2>
            <p>{selected.join(", ")}</p>
            <a className="cta" href="/">
              {t("Return home", "होम पर जाएँ")} <ArrowRight />
            </a>
          </section>
        ) : (
          <form className="inquiry signup" method="post" onSubmit={submit}>
            <Label htmlFor="signup-email">
              {t("Email address", "ईमेल पता")}
            </Label>
            <Input
              id="signup-email"
              name="email"
              autoComplete="email"
              type="email"
              maxLength={254}
              required
            />
            <fieldset disabled={state === "pending"}>
              <legend>
                {t("Products of interest", "अपनी पसंद के उत्पाद चुनें")}
              </legend>
              {choices.map((name, i) => (
                <label key={name} className="choice">
                  <input
                    type="checkbox"
                    value={name}
                    checked={selected.includes(name)}
                    onChange={(e) => {
                      select(
                        e.target.checked
                          ? [...selected, name]
                          : selected.filter((v) => v !== name),
                      );
                      set("idle");
                    }}
                  />
                  <span>
                    {name}
                    <small className="block">
                      {
                        [
                          details.identity.label,
                          t("Transactional email", "लेनदेन से जुड़े ईमेल"),
                          t("AI agents", "AI एजेंट"),
                        ][i]
                      }
                    </small>
                  </span>
                </label>
              ))}
            </fieldset>
            <label className="permission">
              <input type="checkbox" name="consent" required />
              {t(
                "I agree to receive launch and availability emails from Accord360 for my selected products.",
                "मैं चुने हुए उत्पादों के लॉन्च और उपलब्धता के बारे में Accord360 से ईमेल पाने के लिए सहमत हूँ।",
              )}
            </label>
            {state === "empty" && (
              <p role="alert">
                {t("Choose at least one product.", "कम से कम एक उत्पाद चुनें।")}
              </p>
            )}
            {state === "invalid" && (
              <p role="alert">
                {t("Check your email address.", "अपना ईमेल पता जाँचें।")}
              </p>
            )}
            {state === "error" && (
              <p role="alert">
                {t(
                  "We couldn’t confirm your signup. Please try again.",
                  "पंजीकरण की पुष्टि नहीं हो सकी। फिर कोशिश करें।",
                )}
              </p>
            )}
            <Button type="submit" disabled={state === "pending"}>
              {state === "pending"
                ? t("Saving…", "सहेज रहे हैं…")
                : t("Register interest", "रुचि दर्ज करें")}{" "}
              <ArrowRight />
            </Button>
          </form>
        )}
      </main>
    </>
  );
}
