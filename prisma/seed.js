const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();
const variantConfig = {
  "men's clothing": {
    groups: [
      { name: "size", options: ["S", "M", "L", "XL"] },
      { name: "color", options: ["black", "navy", "grey"] },
    ],
  },
  "women's clothing": {
    groups: [
      { name: "size", options: ["XS", "S", "M", "L"] },
      { name: "color", options: ["black", "white", "red"] },
    ],
  },
  electronics: {
    groups: [{ name: "package", options: ["standard", "pro", "max"] }],
  },
  jewelery: {
    groups: [{ name: "material", options: ["silver", "gold-plated"] }],
  },
};
const exclusionRules = {
  "men's clothing": [
    { size: "S", color: "navy" }, 
  ],
};
function cartesianProduct(groups) {
  return groups.reduce(
    (acc, group) => {
      const result = [];
      acc.forEach((partial) => {
        group.options.forEach((value) => {
          result.push({ ...partial, [group.name]: value });
        });
      });
      return result;
    },
    [{}]
  );
}
function isExcluded(combo, category) {
  const rules = exclusionRules[category] || [];
  return rules.some((rule) =>
    Object.keys(rule).every((key) => rule[key] === combo[key])
  );
}
function comboToSku(productId, combo) {
  const parts = Object.entries(combo)
    .map(([key, value]) => `${key}-${value}`)
    .join("_");
  return `${productId}_${parts}`;
}
async function main() {
  console.log("fetching products...");
  const res = await fetch("https://fakestoreapi.com/products");
  const products = await res.json();
  await prisma.productVariant.deleteMany(); 
  let created = 0;
  for (const product of products) {
    const config = variantConfig[product.category];
    if (!config) continue; 
    const combinations = cartesianProduct(config.groups);
    for (const combo of combinations) {
      const excluded = isExcluded(combo, product.category);
      const sku = comboToSku(product.id, combo);
      const stock = excluded ? 0 : Math.floor(Math.random() * 30); 
      await prisma.productVariant.create({
        data: {
          productId: product.id,
          sku,
          combo: JSON.stringify(combo),
          stock,
          active: !excluded,
        },
      });
      created++;
    }
  }
  console.log(`done. ${created} SKU records created.`);
  console.log("seeding discount codes...");
  await prisma.discountCode.deleteMany();
  const now = new Date();
  const oneYearLater = new Date();
  oneYearLater.setFullYear(now.getFullYear() + 1);
  const oneWeekLater = new Date();
  oneWeekLater.setDate(now.getDate() + 7);
  const oneMonthLater = new Date();
  oneMonthLater.setMonth(now.getMonth() + 1);
  await prisma.discountCode.createMany({
    data: [
      {
        code: "EMRE10",
        type: "percentage",
        value: 10,
        validFrom: now,
        validUntil: oneWeekLater,
        active: true,
      },
      {
        code: "TRT30",
        type: "percentage",
        value: 30,
        validFrom: now,
        validUntil: oneMonthLater,
        active: true,
      },
      {
        code: "BIG50",
        type: "threshold",
        value: 50,
        minCartTotal: 200,
        validFrom: now,
        validUntil: oneYearLater,
        active: true,
      },
    ],
  });
  console.log("discount codes seeded.");
  console.log("seeding countries...");
  await prisma.country.deleteMany();
  await prisma.country.createMany({
    data: [
      { name: "Afghanistan", shippingRate: 27.0 },
      { name: "Albania", shippingRate: 11.0 },
      { name: "Algeria", shippingRate: 18.0 },
      { name: "Andorra", shippingRate: 15.0 },
      { name: "Angola", shippingRate: 30.0 },
      { name: "Antigua & Deps", shippingRate: 47.0 },
      { name: "Argentina", shippingRate: 43.0 },
      { name: "Armenia", shippingRate: 12.0 },
      { name: "Australia", shippingRate: 40.0 },
      { name: "Austria", shippingRate: 24.0 },
      { name: "Azerbaijan", shippingRate: 11.0 },
      { name: "Bahamas", shippingRate: 41.0 },
      { name: "Bahrain", shippingRate: 18.0 },
      { name: "Bangladesh", shippingRate: 29.0 },
      { name: "Barbados", shippingRate: 44.0 },
      { name: "Belarus", shippingRate: 16.0 },
      { name: "Belgium", shippingRate: 23.0 },
      { name: "Belize", shippingRate: 50.0 },
      { name: "Benin", shippingRate: 39.0 },
      { name: "Bhutan", shippingRate: 39.0 },
      { name: "Bolivia", shippingRate: 44.0 },
      { name: "Bosnia Herzegovina", shippingRate: 10.0 },
      { name: "Botswana", shippingRate: 28.0 },
      { name: "Brazil", shippingRate: 40.0 },
      { name: "Brunei", shippingRate: 31.0 },
      { name: "Bulgaria", shippingRate: 13.0 },
      { name: "Burkina", shippingRate: 25.0 },
      { name: "Burundi", shippingRate: 32.0 },
      { name: "Cambodia", shippingRate: 29.0 },
      { name: "Cameroon", shippingRate: 26.0 },
      { name: "Canada", shippingRate: 47.0 },
      { name: "Cape Verde", shippingRate: 35.0 },
      { name: "Central African Rep", shippingRate: 37.0 },
      { name: "Chad", shippingRate: 25.0 },
      { name: "Chile", shippingRate: 49.0 },
      { name: "China", shippingRate: 26.0 },
      { name: "Colombia", shippingRate: 42.0 },
      { name: "Comoros", shippingRate: 34.0 },
      { name: "Congo", shippingRate: 34.0 },
      { name: "Congo {Democratic Rep}", shippingRate: 32.0 },
      { name: "Costa Rica", shippingRate: 47.0 },
      { name: "Croatia", shippingRate: 14.0 },
      { name: "Cuba", shippingRate: 42.0 },
      { name: "Cyprus", shippingRate: 10.0 },
      { name: "Czech Republic", shippingRate: 20.0 },
      { name: "Denmark", shippingRate: 22.0 },
      { name: "Djibouti", shippingRate: 35.0 },
      { name: "Dominica", shippingRate: 44.0 },
      { name: "Dominican Republic", shippingRate: 42.0 },
      { name: "East Timor", shippingRate: 25.0 },
      { name: "Ecuador", shippingRate: 46.0 },
      { name: "Egypt", shippingRate: 22.0 },
      { name: "El Salvador", shippingRate: 45.0 },
      { name: "Equatorial Guinea", shippingRate: 38.0 },
      { name: "Eritrea", shippingRate: 31.0 },
      { name: "Estonia", shippingRate: 18.0 },
      { name: "Ethiopia", shippingRate: 39.0 },
      { name: "Fiji", shippingRate: 49.0 },
      { name: "Finland", shippingRate: 15.0 },
      { name: "France", shippingRate: 23.0 },
      { name: "Gabon", shippingRate: 40.0 },
      { name: "Gambia", shippingRate: 30.0 },
      { name: "Georgia", shippingRate: 14.0 },
      { name: "Germany", shippingRate: 16.0 },
      { name: "Ghana", shippingRate: 36.0 },
      { name: "Greece", shippingRate: 12.0 },
      { name: "Grenada", shippingRate: 48.0 },
      { name: "Guatemala", shippingRate: 47.0 },
      { name: "Guinea", shippingRate: 38.0 },
      { name: "Guinea-Bissau", shippingRate: 25.0 },
      { name: "Guyana", shippingRate: 41.0 },
      { name: "Haiti", shippingRate: 49.0 },
      { name: "Honduras", shippingRate: 43.0 },
      { name: "Hungary", shippingRate: 22.0 },
      { name: "Iceland", shippingRate: 19.0 },
      { name: "India", shippingRate: 38.0 },
      { name: "Indonesia", shippingRate: 30.0 },
      { name: "Iran", shippingRate: 12.0 },
      { name: "Iraq", shippingRate: 14.0 },
      { name: "Ireland {Republic}", shippingRate: 20.0 },
      { name: "Israel", shippingRate: 11.0 },
      { name: "Italy", shippingRate: 22.0 },
      { name: "Ivory Coast", shippingRate: 25.0 },
      { name: "Jamaica", shippingRate: 46.0 },
      { name: "Japan", shippingRate: 29.0 },
      { name: "Jordan", shippingRate: 14.0 },
      { name: "Kazakhstan", shippingRate: 32.0 },
      { name: "Kenya", shippingRate: 38.0 },
      { name: "Kiribati", shippingRate: 49.0 },
      { name: "Korea North", shippingRate: 28.0 },
      { name: "Korea South", shippingRate: 25.0 },
      { name: "Kosovo", shippingRate: 14.0 },
      { name: "Kuwait", shippingRate: 21.0 },
      { name: "Kyrgyzstan", shippingRate: 25.0 },
      { name: "Laos", shippingRate: 39.0 },
      { name: "Latvia", shippingRate: 25.0 },
      { name: "Lebanon", shippingRate: 11.0 },
      { name: "Lesotho", shippingRate: 34.0 },
      { name: "Liberia", shippingRate: 32.0 },
      { name: "Libya", shippingRate: 21.0 },
      { name: "Liechtenstein", shippingRate: 24.0 },
      { name: "Lithuania", shippingRate: 18.0 },
      { name: "Luxembourg", shippingRate: 23.0 },
      { name: "Macedonia", shippingRate: 10.0 },
      { name: "Madagascar", shippingRate: 37.0 },
      { name: "Malawi", shippingRate: 28.0 },
      { name: "Malaysia", shippingRate: 38.0 },
      { name: "Maldives", shippingRate: 26.0 },
      { name: "Mali", shippingRate: 38.0 },
      { name: "Malta", shippingRate: 21.0 },
      { name: "Marshall Islands", shippingRate: 49.0 },
      { name: "Mauritania", shippingRate: 38.0 },
      { name: "Mauritius", shippingRate: 39.0 },
      { name: "Mexico", shippingRate: 46.0 },
      { name: "Micronesia", shippingRate: 50.0 },
      { name: "Moldova", shippingRate: 17.0 },
      { name: "Monaco", shippingRate: 25.0 },
      { name: "Mongolia", shippingRate: 36.0 },
      { name: "Montenegro", shippingRate: 10.0 },
      { name: "Morocco", shippingRate: 25.0 },
      { name: "Mozambique", shippingRate: 25.0 },
      { name: "Myanmar, {Burma}", shippingRate: 26.0 },
      { name: "Namibia", shippingRate: 39.0 },
      { name: "Nauru", shippingRate: 41.0 },
      { name: "Nepal", shippingRate: 37.0 },
      { name: "Netherlands", shippingRate: 21.0 },
      { name: "New Zealand", shippingRate: 49.0 },
      { name: "Nicaragua", shippingRate: 42.0 },
      { name: "Niger", shippingRate: 39.0 },
      { name: "Nigeria", shippingRate: 26.0 },
      { name: "Norway", shippingRate: 15.0 },
      { name: "Oman", shippingRate: 24.0 },
      { name: "Pakistan", shippingRate: 38.0 },
      { name: "Palau", shippingRate: 50.0 },
      { name: "Panama", shippingRate: 44.0 },
      { name: "Papua New Guinea", shippingRate: 45.0 },
      { name: "Paraguay", shippingRate: 47.0 },
      { name: "Peru", shippingRate: 45.0 },
      { name: "Philippines", shippingRate: 38.0 },
      { name: "Poland", shippingRate: 19.0 },
      { name: "Portugal", shippingRate: 17.0 },
      { name: "Qatar", shippingRate: 21.0 },
      { name: "Romania", shippingRate: 13.0 },
      { name: "Russian Federation", shippingRate: 25.0 },
      { name: "Rwanda", shippingRate: 27.0 },
      { name: "St Kitts & Nevis", shippingRate: 42.0 },
      { name: "St Lucia", shippingRate: 44.0 },
      { name: "Saint Vincent & the Grenadines", shippingRate: 43.0 },
      { name: "Samoa", shippingRate: 45.0 },
      { name: "San Marino", shippingRate: 23.0 },
      { name: "Sao Tome & Principe", shippingRate: 39.0 },
      { name: "Saudi Arabia", shippingRate: 15.0 },
      { name: "Senegal", shippingRate: 27.0 },
      { name: "Serbia", shippingRate: 15.0 },
      { name: "Seychelles", shippingRate: 28.0 },
      { name: "Sierra Leone", shippingRate: 40.0 },
      { name: "Singapore", shippingRate: 37.0 },
      { name: "Slovakia", shippingRate: 21.0 },
      { name: "Slovenia", shippingRate: 19.0 },
      { name: "Solomon Islands", shippingRate: 48.0 },
      { name: "Somalia", shippingRate: 35.0 },
      { name: "South Africa", shippingRate: 30.0 },
      { name: "South Sudan", shippingRate: 30.0 },
      { name: "Spain", shippingRate: 18.0 },
      { name: "Sri Lanka", shippingRate: 38.0 },
      { name: "Sudan", shippingRate: 39.0 },
      { name: "Suriname", shippingRate: 44.0 },
      { name: "Swaziland", shippingRate: 29.0 },
      { name: "Sweden", shippingRate: 25.0 },
      { name: "Switzerland", shippingRate: 19.0 },
      { name: "Syria", shippingRate: 14.0 },
      { name: "Taiwan", shippingRate: 33.0 },
      { name: "Tajikistan", shippingRate: 30.0 },
      { name: "Tanzania", shippingRate: 39.0 },
      { name: "Thailand", shippingRate: 32.0 },
      { name: "Togo", shippingRate: 38.0 },
      { name: "Tonga", shippingRate: 43.0 },
      { name: "Trinidad & Tobago", shippingRate: 46.0 },
      { name: "Tunisia", shippingRate: 24.0 },
      { name: "Turkey", shippingRate: 5.0 },
      { name: "Turkmenistan", shippingRate: 35.0 },
      { name: "Tuvalu", shippingRate: 47.0 },
      { name: "Uganda", shippingRate: 40.0 },
      { name: "Ukraine", shippingRate: 23.0 },
      { name: "United Arab Emirates", shippingRate: 23.0 },
      { name: "United Kingdom", shippingRate: 22.0 },
      { name: "United States", shippingRate: 50.0 },
      { name: "Uruguay", shippingRate: 44.0 },
      { name: "Uzbekistan", shippingRate: 29.0 },
      { name: "Vanuatu", shippingRate: 50.0 },
      { name: "Vatican City", shippingRate: 16.0 },
      { name: "Venezuela", shippingRate: 40.0 },
      { name: "Vietnam", shippingRate: 36.0 },
      { name: "Yemen", shippingRate: 22.0 },
      { name: "Zambia", shippingRate: 34.0 },
      { name: "Zimbabwe", shippingRate: 37.0 }
    ],
  });
  console.log("countries seeded.");
}
main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });