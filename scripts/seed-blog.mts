/**
 * Nümunə blog məqalələri (SEO üçün). İstifadə: npx tsx scripts/seed-blog.mts
 */
import { db } from "../src/prisma/db.ts";

const POSTS = [
  {
    title: "İtin tüklərinə necə düzgün qulluq etməli?",
    slug: "itin-tuklerine-duzgun-qulluq",
    excerpt:
      "İtinizin tüklərinin sağlam və parlaq qalması üçün evdə edə biləcəyiniz ən vacib addımlar — fırçalama, hamam və peşəkar baxım nə vaxt lazımdır.",
    content:
      "İtin tüklərinə müntəzəm qulluq yalnız gözəl görünüş üçün deyil, həm də dəri sağlamlığı üçün vacibdir. Tüklər töküldükdə və fırçalanmadıqda, keçələşmə (matting) yarana bilər və bu, dəri infeksiyalarına gətirib çıxarar.\n\nHəftədə 2-3 dəfə fırçalamaq tüklərin tökülməsini azaldır, dəridə qan dövranını yaxşılaşdırır və təbii yağların bərabər yayılmasına kömək edir. Uzun tüklü cinslərdə bu daha tez-tez lazım olur.\n\nHamamı çox tez-tez verməməyinizə diqqət edin — həddindən artıq yuma dərinin qoruyucu yağ qatını yuyur. Peşəkar qrumer xidməti 4-6 həftədən bir tövsiyə olunur, çünki bu, cinsə uyğun kəsim və dərin təmizliyi əhatə edir.",
    imageUrl: "",
    author: "Yumaq Komandası",
  },
  {
    title: "Bala itin ilk qrumer baxımına hazırlanması",
    slug: "bala-itin-ilk-qrumer-baximi",
    excerpt:
      "İlk qrumer təcrübəsi bala it üçün stressli ola bilər. Bu məqalədə onu necə yavaş-yavaş və müsbət şəkildə hazırlamağı izah edirik.",
    content:
      "Bala itin qrumer salonuna ilk səfəri onun bütün həyatı boyu baxıma münasibətini formalaşdıra bilər. Əsas məqsəd təcrübəni mümkün qədər müsbət etməkdir.\n\nSalona gəlməzdən əvvəl itinizi evdə fırçalamağa və pəncələrinə toxunmağa alışdırın. Bu, onun gələcəkdə saxlanma və fırçalama zamanı rahat olmasına kömək edir.\n\nMütəxəssis qrumerlər balalarla səbirli davranır, tez-tez fasilə verir və mükafatla təşviq edirlər. İlk baxım adətən yalnız təmizlik və yüngül kəsimlə məhdudlaşır — əsas məqsəd itin rahat hiss etməsidir.\n\nSalon seçərkən balalarla işləmə təcrübəsi olan yerə üstünlük verin. İlk təcrübə müsbət olarsa, itiniz sonradan qrumerə asanlıqla qatlaşacaq.",
    imageUrl: "",
    author: "Yumaq Komandası",
  },
] as const;

async function main() {
  const count = (await db.orm.public.BlogPost.select("id").all()).length;
  if (count > 0) {
    console.log(`= Blog artıq dolu (${count} məqalə)`);
    await db.close();
    return;
  }
  for (const p of POSTS) {
    await db.orm.public.BlogPost.create({
      title: p.title,
      slug: p.slug,
      excerpt: p.excerpt,
      content: p.content,
      imageUrl: null,
      author: p.author,
      active: true,
    });
    console.log(`+ Məqalə: ${p.title}`);
  }
  await db.close();
}

await main();
