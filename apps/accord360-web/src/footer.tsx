import { productTopics, productUrl, details } from "@accord360/catalog";
import { Brand } from "./brand";
import { ArrowUp, ArrowUpRight } from "lucide-react";
import { useCopy } from "./locale";
export function Footer() {
  const { t } = useCopy();
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="footer-links">
          <div>
            <Brand />
            <p>
              {t(
                "Infrastructure for modern apps.",
                "आधुनिक ऐप्स का बुनियादी ढाँचा।",
              )}
            </p>
          </div>
          <div>
            <b>{t("Products", "उत्पाद")}</b>
            {productTopics.map((topic) => (
              <a key={topic} href={productUrl(topic) ?? (topic === "email" ? details.email.landingUrl : "/#" + details[topic].title)}>
                {details[topic].title} {(productUrl(topic) || topic === "email") && <ArrowUpRight aria-hidden />}
              </a>
            ))}
          </div>
          <div>
            <b>Accord360</b>
            <a href="/#about">{t("About", "हमारे बारे में")}</a>
            <a href="/interest">{t("Register interest", "रुचि दर्ज करें")}</a>
            <a href="/contact">{t("Get in touch", "संपर्क करें")}</a>
            <a
              href="https://awwwkshay.com"
              target="_blank"
              rel="noopener noreferrer"
            >
              {t("Developer profile", "डेवलपर प्रोफ़ाइल")} <ArrowUpRight />
            </a>
          </div>
        </div>
        <div className="flex items-center justify-between pt-6">
          <span>© 2026 Accord360</span>
          <a href="#top">
            {t("Back to top", "ऊपर जाएँ")} <ArrowUp />
          </a>
        </div>
      </div>
    </footer>
  );
}
