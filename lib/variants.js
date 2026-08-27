export const variantConfig = {
  "men's clothing": {
    type: "neutral", 
    groups: [
      { name: "size", label: "size", options: ["S", "M", "L", "XL"] },
      { name: "color", label: "color", options: ["black", "navy", "grey"] },
    ],
  },
  "women's clothing": {
    type: "neutral",
    groups: [
      { name: "size", label: "size", options: ["XS", "S", "M", "L"] },
      { name: "color", label: "color", options: ["black", "white", "red"] },
    ],
  },
  electronics: {
    type: "upgrade",
    groups: [
      {
        name: "package",
        label: "package",
        options: [
          { label: "standard", priceDelta: 0 },
          { label: "pro", priceDelta: 49.99 },
          { label: "max", priceDelta: 99.99 },
        ],
      },
    ],
  },
  jewelery: {
    type: "upgrade",
    groups: [
      {
        name: "material",
        label: "material",
        options: [
          { label: "silver", priceDelta: 0 },
          { label: "gold-plated", priceDelta: 79.99 },
        ],
      },
    ],
  },
};
export function getVariantConfig(category) {
  return variantConfig[category] || null;
}
export function buildVariantLabel(config, selections) {
  if (!config) return null;
  return config.groups
    .map((group) => {
      const selected = selections[group.name];
      if (config.type === "upgrade") {
        const opt = group.options.find((o) => o.label === selected);
        const suffix = opt && opt.priceDelta > 0 ? ` (+$${opt.priceDelta.toFixed(2)})` : "";
        return `${group.label}: ${selected}${suffix}`;
      }
      return `${group.label}: ${selected}`;
    })
    .join(", ");
}
export function calculatePrice(basePrice, config, selections) {
  if (!config || config.type !== "upgrade") return basePrice;
  const extra = config.groups.reduce((sum, group) => {
    const opt = group.options.find((o) => o.label === selections[group.name]);
    return sum + (opt?.priceDelta || 0);
  }, 0);
  return basePrice + extra;
}
export function getDefaultSelections(config) {
  if (!config) return {};
  const selections = {};
  config.groups.forEach((group) => {
    const first = group.options[0];
    selections[group.name] = typeof first === "string" ? first : first.label;
  });
  return selections;
}
export function findVariantRecord(variantRecords, selections) {
  return variantRecords.find((record) => {
    const combo = JSON.parse(record.combo);
    return Object.keys(selections).every((key) => combo[key] === selections[key]);
  });
}