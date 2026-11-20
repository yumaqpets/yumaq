/**
 * Dizayn məzmununu bazaya yazır (xidmətlər, rəylər, qalereya, parametrlər).
 * İstifadə: npx tsx scripts/seed.mts
 */
import { db } from "../src/prisma/db.ts";

const SERVICES = [
  {
    name: "Tam baxım",
    slug: "tam-baxim",
    price: "40.00",
    durationMin: 90,
    description:
      "Yuyulma, qurutma, saç kəsimi, dırnaq kəsimi, qulaq təmizlənməsi və bandana. Heyvanınız ən yaxşı görünüşdə evə qayıdır.",
    order: 1,
  },
  {
    name: "Saç Kəsimi və Stil",
    slug: "sac-kesimi-ve-stil",
    price: "30.00",
    durationMin: 60,
    description:
      "Cinsinə uyğun kəsimlər və ya xüsusi stillər. Heyvanınızın sevəcəyi görünüşü birlikdə seçirik.",
    order: 2,
  },
  {
    name: "Tuyulma və Fırçalama",
    slug: "tuyulma-ve-fircalama",
    price: "20.00",
    durationMin: 45, // TODO: dizaynda müddət oxunmadı
    description:
      "Premium şampunla dərin təmizlik, kondisioner, qurutma və fırçalama — pırıl-pırıl nəticə.",
    order: 3,
  },
  {
    name: "Dırnaq Kəsimi",
    slug: "dirnaq-kesimi",
    price: "12.00",
    durationMin: 15,
    description:
      "Heyvanınızın rahat gəzməsi üçün təhlükəsiz və stressiz dırnaq baxımı. Eğelemə də daxildir.",
    order: 4,
  },
  {
    name: "Qulaq Təmizlənməsi",
    slug: "qulaq-temizlenmesi",
    price: "10.00",
    durationMin: 10,
    description:
      "İnfeksiyaların qarşısını almaq üçün həssas qulaq təmizliyi. Sağlıq üçün vacib bir addım.",
    order: 5,
  },
  {
    name: "İlk Baxım (Körpə)",
    slug: "ilk-baxim-korpe",
    price: "30.00",
    durationMin: 60,
    description:
      "6 aylıqdan kiçik körpə heyvanlar üçün sakit və səbirli ilk baxım. İlk təcrübəni gözəl edirik.",
    order: 6,
  },
];

const TESTIMONIALS = [
  {
    name: "Aytən M.",
    role: "Maks, Qızıl Retriever",
    rating: 5,
    content:
      "Əla xidmət! Maks evə jurnal üzündən çıxmış kimi qayıtdı. Komanda ona çox həssas yanaşdı — adətən qrumerdə narahat olur, amma bu dəfə tamamilə rahat idi.",
    order: 1,
  },
  {
    name: "Tural K.",
    role: "Luna, Pudel Qarışığı",
    rating: 5,
    content:
      "Qonşumun tövsiyəsi ilə gəldim və çox məmnun qaldım. Lunanın tükü bu qədər gözəl heç vaxt olmamışdı. Onlayn rezervasiya çox rahat idi.",
    order: 2,
  },
  {
    name: "Nigar R.",
    role: "Biskvit, Şih-tzu",
    rating: 5,
    content:
      "Biskvit kaprizdir amma o belə bəyəndi! İlk Baxım paketi çox düşünülmüşdü — indi özü salon görəndə sevinir. Tam 10/10 tövsiyə edirəm.",
    order: 3,
  },
];

/** Qalereya üçün real foto yoxdur — yer tutucu SVG-lər istifadə olunur. */
const GALLERY = Array.from({ length: 6 }, (_, i) => ({
  title: `İşimiz #${i + 1}`,
  imageUrl: `/images/gallery-${i + 1}.svg`,
  category: "baxım",
  order: i + 1,
}));

async function seed() {
  for (const s of SERVICES) {
    const existing = await db.orm.public.Service.where({ slug: s.slug }).first();
    if (existing) {
      console.log(`= xidmət mövcuddur: ${s.slug}`);
      continue;
    }
    await db.orm.public.Service.create(s);
    console.log(`+ xidmət: ${s.name}`);
  }

  const testimonialCount = (await db.orm.public.Testimonial.select("id").all()).length;
  if (testimonialCount === 0) {
    for (const t of TESTIMONIALS) {
      await db.orm.public.Testimonial.create(t);
      console.log(`+ rəy: ${t.name}`);
    }
  } else {
    console.log(`= rəylər mövcuddur (${testimonialCount})`);
  }

  const galleryCount = (await db.orm.public.Gallery.select("id").all()).length;
  if (galleryCount === 0) {
    for (const g of GALLERY) {
      await db.orm.public.Gallery.create(g);
    }
    console.log(`+ qalereya: ${GALLERY.length} şəkil`);
  } else {
    console.log(`= qalereya mövcuddur (${galleryCount})`);
  }

  const settings = [
    { key: "phone", value: "+994 50 123 45 67", type: "string" },
    { key: "email", value: "salam@yumaq.az", type: "string" },
    { key: "address", value: "Bakı, Nizami küç. 45", type: "string" },
    { key: "hours", value: "B.e — Şənbə, 09:00 — 19:00", type: "string" },
  ];
  for (const s of settings) {
    const existing = await db.orm.public.Settings.where({ key: s.key }).first();
    if (!existing) {
      await db.orm.public.Settings.create(s);
      console.log(`+ parametr: ${s.key}`);
    }
  }

  const services = await db.orm.public.Service.select("name").all();
  console.log(`\n✔ Seed bitdi — cəmi ${services.length} xidmət.`);
  await db.close();
}

await seed();
