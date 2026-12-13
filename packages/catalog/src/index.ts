import details from "../products.json";

export { details };
export const productTopics = ["identity", "email", "agents"] as const;
export function productUrl(topic: (typeof productTopics)[number]) {
  const product = details[topic];
  return "publicUrl" in product ? product.publicUrl : undefined;
}
