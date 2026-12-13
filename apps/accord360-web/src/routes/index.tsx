import { Brand } from "../brand";
import { productUrl } from "@accord360/catalog";
import { Appearance } from "../appearance";
import { createFileRoute } from "@tanstack/react-router";
import { ArrowDown, ArrowUpRight, Bot, Send, ShieldCheck } from "lucide-react";
import { useCopy } from "../locale";
import { Check, LockKeyhole, Mail, Workflow } from "lucide-react";

export const Route = createFileRoute("/")({ component: Home });

const products = [
  ["identity", "auth", ShieldCheck],
  ["email", "relay", Send],
  ["agents", "agent", Bot],
] as const;

function Home() {
  const { t, details } = useCopy();
  return (
    <>
      <header id="overview">
        <div className="wrap bar">
          <Brand />
          <nav aria-label={t("Main", "मुख्य मेन्यू")}>
            <a href="#overview">{t("Overview", "अवलोकन")}</a>
            <a href="#products">{t("Products", "उत्पाद")}</a>
            <a href="#about">{t("About", "हमारे बारे में")}</a>
          </nav>
          <div className="actions flex items-center gap-3">
            <Appearance />
            <a href="/contact" className="contact">
              {t("Get in touch", "संपर्क करें")} <ArrowUpRight />
            </a>
          </div>
        </div>
      </header>
      <main className="wrap">
        <section className="hero">
          <div>
            <h1>
              {t("Infrastructure for", "आधुनिक ऐप्स का")}
              <br />
              <span>{t("modern apps.", "बुनियादी ढाँचा।")}</span>
            </h1>
            <p>
              {t(
                "Accord360 brings customer identity, transactional email, and AI agents together in one developer toolkit.",
                "Accord360 डेवलपरों को ग्राहक पहचान, लेनदेन से जुड़े ईमेल और AI एजेंट के लिए एक ही जगह सभी टूल देता है।",
              )}
            </p>
            <div className="flex flex-wrap items-center gap-5 max-md:justify-center">
              <a className="cta" href="#products">
                {t("Explore products", "उत्पाद देखें")} <ArrowDown />
              </a>
              <a className="flex items-center gap-2 text-sm" href="/interest">
                {t("Register interest", "रुचि दर्ज करें")} <ArrowUpRight />
              </a>
            </div>
          </div>
          <img className="art" src="/brand/stack.svg" alt="" fetchPriority="high" />
        </section>
        <section id="products" aria-labelledby="products-heading">
          <h2 id="products-heading">{t("Our products", "हमारे उत्पाद")}</h2>
          <div className="grid grid-cols-1 gap-4 min-[761px]:grid-cols-3 lg:gap-5">
            {products.map(([topic, color, Icon]) => (
              <a
                key={topic}
                href={productUrl(topic) ?? "#" + details[topic].title}
                className={"card " + color}
              >
                <Status live={Boolean(productUrl(topic))} />
                <span className="icon">
                  <Icon />
                </span>
                <strong>{details[topic].title}</strong>
                <span>{details[topic].summary}</span>
                <b className="learn">
                  {productUrl(topic) ? (
                    <>{t(`Open ${details[topic].title}`, `${details[topic].title} खोलें`)} <ArrowUpRight /></>
                  ) : (
                    <>{t("Learn more", "और जानें")} <ArrowDown /></>
                  )}
                </b>
              </a>
            ))}
          </div>
        </section>

        {products.map(([topic, color, Icon], index) => {
          const info = details[topic];
          const url = productUrl(topic);
          const preview = [
            {
              icon: LockKeyhole,
              heading: t("Customer sign-in", "ग्राहक साइन-इन"),
              steps: [
                t("Hosted login", "होस्टेड लॉगिन"),
                t("Identity verification", "पहचान की पुष्टि"),
                t("Active session", "सक्रिय सत्र"),
              ],
            },
            {
              icon: Mail,
              heading: t("Password reset email", "पासवर्ड रीसेट ईमेल"),
              steps: [
                t("Request accepted", "अनुरोध मिला"),
                t("Email queued", "ईमेल कतार में है"),
                t("Sent to SMTP server", "SMTP सर्वर को भेजा"),
              ],
            },
            {
              icon: Workflow,
              heading: t("Example agent workflow", "एजेंट वर्कफ़्लो का उदाहरण"),
              steps: [
                t("Read the request", "अनुरोध पढ़ें"),
                t("Call a tool", "टूल चलाएँ"),
                t("Generate a response", "जवाब तैयार करें"),
              ],
            },
          ][index];
          return (
            <section
              className={"product-section " + color}
              id={info.title}
              key={topic}
            >
              <div>
                <div className="flex items-center gap-3">
                  <Icon />
                  <Status live={Boolean(url)} />
                </div>
                <h2>{info.title}</h2>
                <h3>{info.label}</h3>
                <p>{info.description}</p>
                <a href={url ?? "/interest?product=" + info.title} className="learn">
                  {url
                    ? t(`Open ${info.title}`, `${info.title} खोलें`)
                    : t("Register interest", "रुचि दर्ज करें")} <ArrowUpRight />
                </a>
              </div>
              <div className="sample">
                <div>
                  <b className="flex gap-3 items-center">
                    <preview.icon />
                    {preview.heading}
                  </b>
                  {preview.steps.map((step) => (
                    <div key={step}>
                      <Check />
                      {step}
                    </div>
                  ))}
                </div>
              </div>
            </section>
          );
        })}
        <section id="about">
          <h2>{details.about.title}</h2>
          <p>{details.about.description}</p>
          <a className="cta" href="/contact">
            {t("Get in touch", "संपर्क करें")} <ArrowUpRight />
          </a>
        </section>
      </main>
    </>
  );
}
function Status({ live }: { live: boolean }) {
  const { t } = useCopy();
  return (
    <span className={live ? "status live" : "status"}>
      {live ? t("Live", "उपलब्ध") : t("Upcoming", "जल्द आ रहा है")}
    </span>
  );
}
