import {Brand} from "../brand";
import { Language, useCopy } from "../locale";
import { createFileRoute } from "@tanstack/react-router";
import { Button, Input, Label, Textarea } from "@accord360/ui";
import { ArrowLeft, ArrowRight, CircleCheck } from "lucide-react";
import { useContext, useState, type FormEvent } from "react";
import { Appearance } from "../appearance";

const choices = ["Accord360", "Auth360", "Relay360", "Agent360"];
export const Route = createFileRoute("/contact")({
  validateSearch: ({ product }) => ({
    product:
      typeof product === "string" && choices.includes(product)
        ? product
        : choices[0],
  }),
  head: () => ({ meta: [{ title: "Get in touch | Accord360" }] }),
  component: Contact,
});
function Contact() {
  const { locale } = useContext(Language);
  const { t } = useCopy();
  const { product } = Route.useSearch();
  const [state, set] = useState("idle");
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget));
    set("sending");
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, locale }),
      });
      set(
        response.status === 201
          ? "sent"
          : response.status === 400
            ? "invalid"
            : "failed",
      );
    } catch {
      set("failed");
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
      <main className="wrap grid items-center gap-10 py-12 lg:grid-cols-2 lg:py-20">
        <div>
          <a className="flex items-center gap-2 mb-8" href="/">
            <ArrowLeft />
            {t("Back to home", "होम पर जाएँ")}
          </a>
          <h1>
            {t("Get in ", "संपर्क ")}
            <span>{t("touch.", "करें।")}</span>
          </h1>
          <p className="mt-5 max-w-md text-lg">
            {t(
              "Interested in an Accord360 product? Tell us what you’re building or ask about availability.",
              "Accord360 के किसी उत्पाद में रुचि है? हमें अपने प्रोजेक्ट के बारे में बताएँ या उत्पाद की उपलब्धता पूछें।",
            )}
          </p>
          <img
            src="/brand/stack.svg"
            alt=""
            className="hidden lg:block max-w-md w-full"
          />
        </div>
        {state === "sent" ? (
          <section role="status" className="inquiry">
            <CircleCheck />
            <h2>Thanks for getting in {t("touch.", "करें।")}</h2>
            <p>
              {t("We’ve received your inquiry.", "हमें आपका संदेश मिल गया है।")}
            </p>
            <a className="cta" href="/">
              {t("Return home", "होम पर जाएँ")} <ArrowRight />
            </a>
          </section>
        ) : (
          <form className="inquiry" method="post" onSubmit={submit}>
            <Label htmlFor="name">{t("Name", "नाम")}</Label>
            <Input
              id="name"
              name="name"
              autoComplete="name"
              required
              maxLength={100}
              pattern=".*\S.*"
            />
            <Label htmlFor="email">{t("Email", "ईमेल")}</Label>
            <Input
              id="email"
              type="email"
              name="email"
              autoComplete="email"
              maxLength={254}
              required
            />
            <Label htmlFor="product">
              {t("Product of interest", "आप किस उत्पाद में रुचि रखते हैं?")}
            </Label>
            <select id="product" name="product" defaultValue={product}>
              {choices.map((item) => (
                <option key={item} value={item}>
                  {item === "Accord360"
                    ? t(
                        "Accord360 — General inquiry",
                        "Accord360 — सामान्य पूछताछ",
                      )
                    : item}
                </option>
              ))}
            </select>
            <Label htmlFor="message">
              {t("Message (optional)", "संदेश (वैकल्पिक)")}
            </Label>
            <Textarea
              rows={4}
              id="message"
              name="message"
              maxLength={2000}
              placeholder={t(
                "How can we help?",
                "हम आपकी क्या मदद कर सकते हैं?",
              )}
            />
            <p className="text-sm">
              {t(
                "We’ll store your details to respond to this inquiry.",
                "आपके सवाल का जवाब देने के लिए हम आपकी जानकारी सहेजेंगे।",
              )}
            </p>
            {state === "failed" && (
              <p role="alert">
                {t(
                  "We couldn’t confirm your submission. Please try again later.",
                  "आपका संदेश मिलने की पुष्टि नहीं हो सकी। कृपया बाद में फिर कोशिश करें।",
                )}
              </p>
            )}
            {state === "invalid" && (
              <p role="alert">
                {t(
                  "Check your name and email address and try again.",
                  "अपना नाम और ईमेल पता जाँचकर फिर से कोशिश करें।",
                )}
              </p>
            )}
            <Button type="submit" disabled={state === "sending"}>
              {state === "sending"
                ? t("Sending…", "भेज रहे हैं…")
                : t("Send inquiry", "संदेश भेजें")}{" "}
              <ArrowRight />
            </Button>
          </form>
        )}
      </main>
    </>
  );
}
