import { createContext, useContext } from "react";
import { details } from "@accord360/catalog";
export const Language = createContext({
  locale: "en",
  change: (_value: string) => {},
});
export function useCopy() {
  const { locale } = useContext(Language);
  return {
    t: (en: string, hi: string) => (locale === "hi" ? hi : en),
    details: locale === "hi" ? hindi : details,
  };
}
const hindi: { [K in keyof typeof details]: Omit<(typeof details)[K], "publicUrl" | "landingUrl"> } = {
  identity: {
    title: "Auth360",
    label: "ग्राहक पहचान",
    summary: "अपने ऐप्स में ग्राहकों का पंजीकरण, साइन-इन और सत्र संभालें।",
    description:
      "अपने ऐप के लिए होस्टेड साइन-इन सेट करें, ग्राहक निर्देशिकाएँ संभालें और स्कोप के ज़रिए API का ऐक्सेस नियंत्रित करें। निजी और टीम के प्रोजेक्ट अलग रखें।",
  },
  email: {
    title: "Relay360",
    label: "आंतरिक ईमेल सेवा",
    summary:
      "एक ही API से लेनदेन से जुड़े ईमेल भेजें और उनकी डिलीवरी की स्थिति देखें।",
    description:
      "Accord360 के ऐप्स पासवर्ड रीसेट, रसीदें और खाते की सूचनाएँ भेजने के लिए Relay360 का उपयोग करते हैं। यह सेवा टेक्स्ट और HTML ईमेल कतार में रखती है और हर ऐप को अपने संदेशों की स्थिति देखने देती है।",
  },
  agents: {
    title: "Agent360",
    label: "विकास जारी है",
    summary:
      "Rust में ऐसे AI एजेंट और वर्कफ़्लो बनाएँ और चलाएँ जो अपनी पिछली स्थिति याद रखते हैं।",
    description:
      "Agent360 एक Rust टूलकिट है जिससे आप कोड में एजेंट और उनके टूल परिभाषित कर सकते हैं। शुरुआती SDK में चलाने योग्य उदाहरण हैं। वर्कफ़्लो की जाँच के लिए डेस्कटॉप स्टूडियो बनाने की योजना है।",
  },
  about: {
    title: "Accord360 के बारे में",
    label: "Accord360",
    description:
      "हम ग्राहकों के लिए ऐप बनाने वाले डेवलपरों के लिए टूल बनाते हैं। Auth360 ग्राहक पहचान संभालता है और Relay360 हमारी आंतरिक ईमेल सेवा है। हम AI वर्कफ़्लो के लिए Agent360 बना रहे हैं।",
  },
  contact: {
    title: "संपर्क करें",
    label: "Accord360",
    description: "उत्पाद या उसकी उपलब्धता के बारे में पूछें।",
  },
};
