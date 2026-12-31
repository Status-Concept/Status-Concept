import { glatzProductDetails, glatzProducts } from './glatzProducts'

// The parasol sheets as the site shows them. glatzProducts.js stays as imported.
// - The imported description runs the headline into the text and ends with a line of registrations.
// - "100% solar protection" is not what the fabric does: it filters more than 98% of UV rays.
// - The Palazzo Noblesse says "450 to 700", over a list of sizes that starts at 400 and at 350 × 350.
// - The number of fabric qualities is left out where the sheet lists more classes than it counts.
// - The maker speaks of itself as "we", and writes the same sign or word in several ways.
const inOurWords = [
  ['with our bestseller', 'with this Glatz bestseller'],
  ['the regal shade-giver in our range', 'the regal shade-giver in the Glatz range'],
  ['We have used all of our experience', 'Glatz has used all of its experience'],
  ['Our iconic giant', 'The iconic giant'],
  ['our largest side-mast parasol', 'the largest Glatz side-mast parasol'],
  ['level of our parasol technologies', 'level of Glatz parasol technologies'],
  ['With our fixed ground anchors', 'With the fixed ground anchors of Glatz'],
  [' and lightness within us', ' and lightness'],
  ['Our wind-resistant', 'The wind-resistant'],
  ['of our F-line Pro', 'of the Glatz F-line Pro'],
  ['of our robust F-line Pro', 'of the robust Glatz F-line Pro'],
  ['into our windproof F-line Pro', 'into the windproof Glatz F-line Pro'],
  ['easily withstand with wind', 'easily withstand wind'],
  ['is heigh adjustable', 'is height-adjustable'],
  ['Hell parts of', 'Parts of'],
  ['into the ribs and mast provide Glatz quality', 'into the ribs and mast provides Glatz quality'],
  ['With its look of a classic parasol roof', 'With the look of a classic parasol roof'],
  ['night becomes romantic day', 'night becomes a romantic day'],
  ['corrosion resistant', 'corrosion-resistant'],
  ['café terrace or at a blustery', 'café terrace and at a blustery'],
  ['assorted fixations and the appropriate flounce', 'various fixings and a matching valance'],
  ['powdercoated', 'powder-coated'],
  ['rib ends Fabric', 'rib ends. Fabric'],
  ['we use only the best materials', 'Glatz uses only the best materials'],
  ['of our windproof', 'of the Glatz windproof'],
  ['stylish, classy 360 degrees solar protection', 'stylish 360-degree sun protection'],
  ['360 degrees rotation', '360-degree rotation'],
  ['high wind stability up to 100km/h', 'high wind stability, up to 100 km/h'],
  ['allrounder', 'all-rounder'],
  ['Opposite opening principle', 'Opposing opening principle'],
  ['Natural anodised aluminium, powder-coated', 'Natural anodised aluminium or powder-coated'],
  ['Typical Palazzo Noblesse. Premium materials, high-quality manufacturing and elegant design.', 'Premium materials, high-quality manufacturing and elegant design are typical of Palazzo Noblesse.'],
  ['\u2205', 'Ø'],
  ['(R)', '®'],
  [/(\d)-(\d)/g, '$1–$2'],
  [/ - /g, ' – '],
  [/(\d)(mm|km\/h)/g, '$1 $2'],
]
// The maker writes its English like an advertisement. These lines say the same facts in the calm voice of the site.
const calmer = [
  ['Sombrano S+ is the first side-mast parasol that, as if by magic, can be opened synchronously and can also be positioned horizontally. This represents perfected ease of use and maximum solar protection in combination with timeless elegance, without feeling constrained. No matter where the sunlight falls – with this Glatz bestseller, you always have a relaxing spot in the shade.',
    'Sombrano S+ is the first side-mast parasol that can be opened synchronously and can also be positioned horizontally. It is a Glatz bestseller.'],
  [' All-round solar protection has never been this easy.', ''],
  ['This parasol proves that ensuring the perfect fit is all about adapting to your surroundings. The Alu-Smart certainly lives up to its name. It fits perfectly onto', 'The Alu-Smart fits'],
  ['complements both old and new buildings and has a harmonious flair', 'suits both old and new buildings'],
  [' and harmonises smoothly with its surroundings', ''],
  ['Form and function in perfect harmony – the Alu-Twist is a skilful combination of aesthetics and convenience. ', ''],
  ['To ensure you can enjoy using your parasol time after time, Glatz uses only the best materials. ', ''],
  ['This centre-pole parasol is perfect for angled outdoor areas, your balcony or as an addition to', 'This centre-pole parasol suits angled outdoor areas and balconies, and goes with'],
  [' Wherever you position it, sufficient shade and a touch of timeless modernity are guaranteed.', ''],
  ["and customisation options make Castello Pro the caterer's friend when it comes to solar protection", 'and the options make Castello Pro a practical choice for cafés and restaurants'],
  ['The giant parasol for the ambitious', 'A giant windproof parasol'],
  ['it effortlessly protects against sun and rain, and – despite its enormous size – opens', 'it protects against sun and rain, and opens'],
  ['The flat parasol roof opens in the blink of an eye, and the', 'The parasol roof is flat. The'],
  ['creates a safe space beneath Palazzo Noblesse. Honest Swiss quality and optional extras such as heating and lighting show why this parasol can be found everywhere where people enjoy socialising on large patios.', 'leaves the space beneath it clear. Heating and lighting are optional.'],
  ['A Swiss masterpiece for large gatherings', 'A Swiss giant parasol for large gatherings'],
  ['Palazzo Royal is the regal shade-giver in the Glatz range. Glatz has used all of its experience to create this masterpiece for fine-dining restaurants and hotels. It can comfortably fit 20 people seeking protection from the sun and rain. Palazzo Royal sets the standard. Large patios of hotels, restaurants and public buildings are the perfect location for Palazzo Royal.', 'Palazzo Royal gives 20 people shelter from the sun and rain. It is made for the large patios of hotels, restaurants and public buildings.'],
  ['Custom builds and optional extras such as an LED lighting system, a heater or side panels make Palazzo Royal the supreme master of its class.', 'Custom builds are possible, and an LED lighting system, a heater or side panels are optional.'],
  ['The stylish parasol even in headwinds', 'A giant parasol that stands up to wind'],
  ['the timelessly elegant design protects', 'Palazzo Style protects'],
  [' The iconic giant catering parasol Palazzo Style remains stable at wind speeds of up to 115 km/h.', ''],
  ['it adapts to your needs with ease. And it also sets a high convenience benchmark in terms of technology and accessories: a motorised', 'it adapts to your space. The accessories include a motorised'],
  [' Functionality and style in one design.', ''],
  ['The queen of the side-mast parasols', 'A side-mast parasol for large terraces'],
  ['impresses with its incomparable wealth of variants and carefully thought-out opening mechanism', 'comes in many variants, with a carefully thought-out opening mechanism'],
  ['The LED lighting system elegantly integrated into the ribs and mast provides Glatz quality that can be experienced each evening. Ambiente Nova – the majestic parasol for large balconies and patios. Ambiente Nova fulfils the wishes of exacting individualists: the largest Glatz side-mast parasol is available', 'An LED lighting system can be integrated into the ribs and mast. Ambiente Nova is made for large balconies and patios. It is available'],
  ['a steadfast companion even in stronger winds', 'steady even in stronger winds'],
  ['reflects the cutting-edge level of Glatz parasol technologies. Turning the crank raises', 'does two things at once: turning it raises'],
  ['can happily withstand', 'can withstand'],
  ['The windproof shade-giver for restaurant gardens or at home.', 'It suits restaurant gardens and homes.'],
  [' The parasol for those who love convenience.', ''],
  ['The innovative technology behind the Sunwing Casa ensures a pleasing sense of lightness, as the protective fabric floats freely above you. ', 'The fabric of the Sunwing Casa floats freely above you. '],
  ['in the blink of an eye, while another', 'quickly, while another'],
  ['Timeless design, pioneering crank technology, ease of use, a high-performance side mast and 360-degree rotation are the hallmarks of the Sunwing Casa.', 'The parasol rotates 360 degrees.'],
  [' Freedom is the new normal.', ''],
  ["You don't need much space for a wonderful summer's day. All you need for your own little oasis is a timelessly elegant parasol with ingenious details. Whichever direction the sun is shining from, your space in the shade will radiate new elegance with the VITA Piana. This is the perfect parasol for celebrating the summer and the most wonderful moments of the year in style. Whether you're with company or savouring a moment of solitude, body and soul are in perfect harmony. This parasol can be opened, adjusted and tilted to just the right angle quickly and easily, leaving you free to focus on what really matters: enjoying the summer.",
    'The VITA Piana is made for smaller spaces. It can be opened, adjusted and tilted to the right angle quickly and easily.'],
  ['The aesthete with a floating design', 'A parasol with a floating design'],
  ['The sunshine and warmth of summer awaken a sense of ease and lightness. The VITA Sfera translates this feeling into a uniquely floating, weightless design. Savour the stylishly serene ambience that surrounds you in the shade of the VITA Sfera when you set it up in your favourite outdoor space. The comfort crank allows the parasol to be opened effortlessly as it spreads out like a leaf canopy while you and the people enjoying its shade take a few moments to savour la dolce vita.',
    'The canopy of the VITA Sfera spreads out like leaves and looks almost weightless. The comfort crank opens it with little effort.'],
  ['The ergonomically complete design purist', 'A minimalist parasol with an ergonomic design'],
  ["A summer get-together with friends or family needs a touch of effortlessness – including when you unfurl your parasol. That's why the VITA Torna is ergonomically designed in such a way that it can be opened and adjusted in the blink of an eye – wonderfully simple and totally intuitive. This parasol from the exclusive VITA Collection is ideal for those who desire the ultimate in comfort combined with timeless, minimalist design. This ease of use leaves you with more time for the important things: relaxed conversation, a cold drink, and the delightful feeling of sitting in the perfect shade.",
    'The VITA Torna opens and adjusts quickly and simply. It belongs to the VITA Collection.'],
  ['The windproof night owl', 'A windproof parasol with its own light'],
  ['Darkness inspires. Thanks to dimmable LED light strips integrated into the ribs, night becomes a romantic day. The', 'Dimmable LED strips are integrated into the ribs. The'],
  [' The darling of night owls.', ''],
  ['And it has plenty more to offer: a robust', 'It also has a robust'],
  [' Solar protection and lighting for night owls, all under one parasol.', ''],
  ['is the preferred choice when style and stability are paramount. Its', 'combines style and stability. Its'],
  ['guarantee lasting stability', 'give it lasting stability'],
  ['at a flick of the wrist – ideal for quick deployment in everyday hospitality settings', 'in one movement, which helps in everyday service'],
  ['Some 70 fabric colours, coordinated frame options and countless combinations make the FORTERO® Pro the parasol of choice for professionals who value long-lasting quality, sophisticated technology and timeless aesthetics.', 'It comes in some 70 fabric colours, with coordinated frame options.'],
  ['When space is limited, it makes a big impression – the FORTINO® Pro proves that true strength is not a question of size. Its', 'The FORTINO® Pro is made for places where space is limited. Its'],
  ['Featuring a robust design with fibreglass-reinforced plastic parts and corrosion-resistant stainless steel screws, it defies the wind and weather with stoic calm. It slots perfectly into the windproof Glatz F-line Pro range, capable of withstanding winds', 'It has fibreglass-reinforced plastic parts and corrosion-resistant stainless steel screws. It belongs to the windproof Glatz F-line Pro range and withstands winds'],
  ['is a compact all-rounder for charming cafés, blustery patios and favourite spots in private settings', 'suits cafés, windy patios and private homes'],
  ['Alexo is an icon. For over 90 years, this quintessential parasol has perfectly combined design and functionality. Made of', 'Alexo has been made for over 90 years. Made of'],
  ["creating shade becomes child's play", 'it is easy to follow the sun'],
  ['ensure that Alexo is a permanently reliable companion. And as you would expect, it comes', 'make it reliable for years. It comes'],
  [' This is what savoir vivre with a rich heritage looks like.', ''],
  ['is the ideal choice for those who love the natural look but do not have time for complicated maintenance', 'has the look of wood without complicated maintenance'],
  ['deceptively realistic wood design', 'realistic wood design'],
  ['And best of all, the high-quality', 'The high-quality'],
  ['The elegant masterpiece in precious timber', 'An elegant parasol in precious timber'],
  ['Aesthetic, elegant and valuable. Teakwood is the Rolls-Royce of wooden parasols. Untreated teak,', 'It has untreated teak,'],
  [' – this is the legacy of unique parasol-making craftsmanship', ''],
]
const glatzText = text => [...inOurWords, ...calmer].reduce((words, [from, to]) => words.replaceAll(from, to), text)

// "Base, Ground socket, Wall console" is one list, so only its first word has a capital.
const inOneSentence = value => value.replace(/, (?:Ground|Wall|Grass|Balcony) /g, part => part.toLowerCase())

const describe = ({ desc, tagline }) => {
  const text = tagline.replace(/\s[A-Z][A-Z-]+(?:\(R\))?(?: \S+)?, Int\. [^,]*$/, '')
  return (desc && text.startsWith(desc + ' ') ? `${desc}. ${text.slice(desc.length + 1)}` : text)
    .replace('ensures 100% solar protection', 'filters more than 98% of UV rays')
    .replace('At 450 to 700 centimetres', 'At up to 700 centimetres')
}

const countsFabrics = value => /^\d+ .*[Ff]abric qualit/.test(value)

const arrange = product => {
  const agrees = value => !countsFabrics(value) || parseInt(value, 10) === product.colors.length
  return {
    ...product,
    desc: glatzText(product.desc),
    tagline: glatzText(describe(product)),
    specs: product.specs.filter(spec => agrees(spec.value)).map(spec => ({ ...spec, value: inOneSentence(glatzText(spec.value)) })),
    materials: product.materials.filter(agrees).map(glatzText),
  }
}

export const glatzDetails = Object.fromEntries(Object.entries(glatzProductDetails).map(([id, product]) => [id, arrange(product)]))

/** The parasols of the lists, with the same corrections. */
export const glatzList = glatzProducts.map(product => ({ ...product, desc: glatzText(product.desc), tagline: glatzText(describe(product)) }))
