import { ProductNetwork } from "../product-network";
import { Brand, ProductMark } from "../brand";
import { details as catalog, productUrl } from "@accord360/catalog";
import { Appearance } from "../appearance";
import { createFileRoute } from "@tanstack/react-router";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { useCopy } from "../locale";
import { Check, LockKeyhole, Mail, Workflow } from "lucide-react";

export const Route = createFileRoute("/")({ component: Home });

const products = [
  ["identity", "auth"],
  ["email", "relay"],
  ["agents", "agent"],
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
          <Appearance
            action={<a href="/contact">{t("Get in touch", "संपर्क करें")}</a>}
          />
        </div>
      </header>
      <main className="wrap">
        <section className="hero">
          <div>
            <h1 className="a360-display">
              {t("Infrastructure for", "आधुनिक ऐप्स का")}
              <br />
              <span>{t("modern apps.", "बुनियादी ढाँचा।")}</span>
            </h1>
            <p className="a360-body">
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
          <ProductNetwork />
        </section>
        <section id="products" aria-labelledby="products-heading">
          <h2 id="products-heading">{t("Our products", "हमारे उत्पाद")}</h2>
          <div className="grid grid-cols-1 gap-4 min-[761px]:grid-cols-3 lg:gap-5">
            {products.map(([topic, color]) => (
              <a
                key={topic}
                href={productUrl(topic) ?? "#" + details[topic].title}
                className={"card " + color}
              >
                <Status live={Boolean(productUrl(topic))} />
                <span className="icon">
                  <ProductMark product={color} />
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

        {products.map(([topic, color], index) => {
          const info = details[topic];
          const url = productUrl(topic);
          const preview = [
            {
              icon: LockKeyhole,
              features: [
                [t("Onboard customers", "ग्राहकों को जोड़ें"), t("Connect your app to a directory and send new users to hosted sign-up. They can verify their email and recover access without a custom reset flow.", "ऐप को निर्देशिका से जोड़कर नए ग्राहकों को होस्टेड पंजीकरण पेज पर भेजें। वे ईमेल की पुष्टि करके पासवर्ड भी रीसेट कर सकते हैं।")],
                [t("Limit API access", "API का ऐक्सेस सीमित करें"), t("Define scopes for each resource server so reading orders and updating them can require different permissions.", "हर रिसोर्स सर्वर के लिए स्कोप बनाएँ। इससे ऑर्डर पढ़ने और बदलने की अनुमतियाँ अलग रख सकते हैं।")],
              ],
              heading: t("Customer sign-in", "ग्राहक साइन-इन"),
              steps: [
                t("Hosted login", "होस्टेड लॉगिन"),
                t("Identity verification", "पहचान की पुष्टि"),
                t("Active session", "सक्रिय सत्र"),
              ],
            },
            {
              icon: Mail,
              features: [
                [t("Prepare a receipt", "रसीद तैयार करें"), t("Preview a reusable template with sample values, then send it from a verified domain with a unique request key to avoid duplicates on retry.", "नमूना डेटा से टेम्पलेट का पूर्वावलोकन करें। पुष्टि किए गए डोमेन से भेजते समय एक खास अनुरोध कुंजी दें ताकि दोबारा कोशिश करने पर ईमेल दो बार न जाए।")],
                [t("Trace a message", "ईमेल की स्थिति जानें"), t("Look up the message ID to see whether it is queued or submitted to a provider. Provider acceptance alone does not confirm inbox delivery.", "मैसेज आईडी से देखें कि ईमेल कतार में है या प्रदाता को भेजा जा चुका है। प्रदाता की स्वीकृति से इनबॉक्स में पहुँचने की पुष्टि नहीं होती।")],
              ],
              heading: t("Password reset email", "पासवर्ड रीसेट ईमेल"),
              steps: [
                t("Request accepted", "अनुरोध मिला"),
                t("Email queued", "ईमेल कतार में है"),
                t("Sent to SMTP server", "SMTP सर्वर को भेजा"),
              ],
            },
            {
              icon: Workflow,
              features: [
                [t("Start with a local tool", "स्थानीय टूल से शुरू करें"), t("Run the echo example without credentials. Call the same Rust agent from a terminal or over HTTP and inspect the response.", "बिना किसी कुंजी के इको उदाहरण चलाएँ। उसी Rust एजेंट को टर्मिनल या HTTP से अनुरोध भेजकर जवाब देखें।")],
                [t("Resume after approval", "मंज़ूरी के बाद आगे बढ़ें"), t("Workflow Lab runs steps in parallel and joins their results. Pause for a decision, restart the process and inspect the saved approval in SQLite.", "Workflow Lab कई चरण साथ चलाकर उनके नतीजे जोड़ता है। मंज़ूरी के लिए रुकें, प्रक्रिया दोबारा शुरू करें और SQLite में सहेजी गई मंज़ूरी देखें।")],
              ],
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
                  <ProductMark product={color} />
                  <Status live={Boolean(url)} />
                </div>
                <h2>{info.title}</h2>
                <h3>{info.label}</h3>
                <p className="a360-body">{info.description}</p>
                <dl className="feature-list">
                  {preview.features.map(([name, description]) => (
                    <div key={name}>
                      <dt>{name}</dt>
                      <dd>{description}</dd>
                    </div>
                  ))}
                </dl>
                {topic === "email" && (
                  <a href={catalog.email.landingUrl} className="learn">
                    {t("Explore Relay360", "Relay360 के बारे में जानें")} <ArrowUpRight />
                  </a>
                )}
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
