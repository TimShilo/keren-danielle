import { translate, useLang, type Lang } from "@/lib/i18n";
import { ArrowLeft, CircleAlert, Facebook, Mail, Phone } from "lucide-react";
import { useState, type FormEvent, type ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";
import { DanielleAndPrize, type Card } from "./DanielleAndPrize";
import { EnterFromCorner } from "./EnterFromCorner";
import { FoldHeading } from "./FoldHeading";
import { FxButton } from "./FxButton";
import { Eyebrow } from "./HomeHero";
import { PageHero, type Crumb } from "./PageHero";
import { PageSections } from "./PageSections";
import { RevealStripes } from "./RevealStripes";
import { RichScrollText } from "./RichScrollText";
import { ScrollText } from "./ScrollText";

const H2 = "mt-4 text-[clamp(36px,8vw,64px)] font-bold leading-none lg:mt-[calc(var(--u)*30)] lg:text-[calc(var(--u)*64)]";
const BODY = "rte-content text-lg leading-[1.5] text-navy lg:text-[calc(var(--u)*24)] lg:leading-[1.45]";
const CARD = "shadow-[4px_4px_9px_rgba(0,0,0,0.25)]";
const BTN =
  "h-[50px] text-xl lg:h-[calc(var(--u)*50)] lg:text-[calc(var(--u)*20)] [&_.fx-label]:leading-none lg:[&_.fx-label]:px-[calc(var(--u)*34)]";

const ABOUT_CARDS: Card[] = [
  {
    href: "/danielle",
    titleLines: ['על דניאלי', 'ע"ה'],
    text: "דניאלי זוננפלד ע\"ה, נולדה בריו דה ז'ניירו שבברזיל בב' באדר א' תשנ\"ה (02/02/1995). כבר מקטנות ניתן היה להבחין בייחודיות שלה. בחיוכה, באהבת האדם שבה ובשמחת החיים המיוחדת –שבתה את ליבם של כל רואיה.",
    img: "/images/pages/about-danielle-card.webp",
    alt: 'דניאלי עם ילד במחלקה',
    photo: { left: 1499, top: 121 },
    bracket: { left: 165, top: 223 },
    textRight: 1475,
    textTop: 172,
  },
  {
    href: "/about/foundation",
    titleLines: ["קרן דניאלי"],
    text: 'הקרן הוקמה בשנת תשע"ה (2015) כדי להנציח את זכרה הבלתי נשכח של דניאלי זוננפלד ע"ה. מטרת העמותה: ליזום ולהשתתף במפעלים של עשיה ונתינה.',
    img: "/images/pages/about-foundation-card.webp",
    alt: "אות הנשיא של אוניברסיטת בר אילן",
    photo: { left: 752, top: 121 },
    bracket: { left: 165, top: 223 },
    textRight: 715,
    textTop: 172,
  },
];

const HOME: Crumb = { label: "בית", href: "/" };
const ABOUT: Crumb = { label: "אודות", href: "/about" };

function Head({ eyebrow, title, center = false }: { eyebrow: string; title: string; center?: boolean }) {
  return (
    <div className={center ? "text-center" : ""}>
      <Eyebrow className={center ? "justify-center" : ""}>{eyebrow}</Eyebrow>
      <h2 className={H2}>
        <FoldHeading text={title} />
      </h2>
    </div>
  );
}

const paras = (...p: string[]) => p.map((t) => `<p>${t}</p>`).join("");

/* ───────────── אודות ───────────── */
export function AboutOverview() {
  return (
    <>
      <PageHero title="אודות" crumbs={[HOME, { label: "אודות" }]} />
      <PageSections
        sections={[
          {
            key: "intro",
            label: "אודות הקרן",
            tone: "glow",
            className: "!px-0",
            children: (
              <>
                <div className="px-[5%]">
                  <div className="max-w-[420px] lg:max-w-[calc(var(--u)*430)]">
                    <Head eyebrow="אודות" title="קרן דניאלי" />
                    <RichScrollText
                      className={`${BODY} mt-8 lg:mt-[calc(var(--u)*40)]`}
                      html={paras(
                        'קרן דניאלי הינה עמותה שהוקמה בשנת תשע"ה (2015) כדי להנציח את זכרה הבלתי נשכח של דניאלי זוננפלד ע"ה.',
                        "מטרת העמותה היא ליזום ולהשתתף במפעלים של עשיה ונתינה, ולהפיץ את האור האכפתיות והאהבה שסמלו את דניאלי.",
                      )}
                    />
                  </div>
                </div>
                <div className="mt-[100px]">
                  <DanielleAndPrize cards={ABOUT_CARDS} />
                </div>
              </>
            ),
          },
        ]}
      />
    </>
  );
}

/* ───────────── על דניאלי ע"ה ───────────── */
const DANIELLE_LINKS = [
  { label: "חברים כותבים על דניאלי", href: "/danielle/friends" },
  { label: "רגעים מחייה של דניאלי", href: "/danielle/moments" },
  { label: "יצירות של דניאלי", href: "/danielle/creations" },
  { label: "השירים של דניאלי", href: "/danielle/songs" },
  { label: "הספר על דניאלי", href: "/danielle/book" },
];

function LinkCards({ items }: { items: { label: string; href: string }[] }) {
  return (
    <ul className="mx-auto mt-10 grid max-w-[1500px] grid-cols-1 gap-5 sm:grid-cols-2 lg:mt-[calc(var(--u)*50)] lg:grid-cols-3 lg:gap-[calc(var(--u)*30)]">
      {items.map((l) => (
        <li key={l.href}>
          <a
            href={l.href}
            className={`group flex h-full min-h-[120px] items-center justify-between gap-4 rounded-[25px] bg-white px-8 py-7 text-navy transition-transform duration-300 hover:-translate-y-1 lg:px-[calc(var(--u)*40)] ${CARD}`}
          >
            <span className="text-[22px] font-bold leading-[1.2] lg:text-[calc(var(--u)*26)]">{l.label}</span>
            <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-full border-2 border-navy transition-colors duration-300 group-hover:border-brand-yellow group-hover:bg-brand-yellow">
              ←
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}

const DANIELLE_CARDS = [
  { label: "חברים כותבים על דניאלי", href: "/danielle/friends", img: "/images/pages/danielle-friends.webp" },
  { label: "רגעים מחייה של דניאלי", href: "/danielle/moments", img: "/images/pages/danielle-moments.webp" },
  { label: "יצירות של דניאלי", href: "/danielle/creations", img: "/images/pages/danielle-creations.webp" },
  { label: "השירים של דניאלי", href: "/danielle/songs", img: "/images/pages/danielle-songs.webp" },
  { label: 'הספר "דניאלי שלי"', href: "/danielle/book", img: "/images/pages/danielle-book.webp" },
];

/** Photo cards linking to the "about Danielle" pages; `skip` leaves out the page we are on. */
export function DanielleCards({ skip }: { skip?: string }) {
  return (
    <ul className="mx-auto grid max-w-[1500px] grid-cols-2 justify-center gap-4 sm:grid-cols-3 lg:flex lg:flex-wrap lg:gap-[calc(var(--u)*26)]">
      {DANIELLE_CARDS.filter((c) => c.href !== skip).map((c) => (
        <li key={c.href} className="lg:w-[calc((100%-4*var(--u)*26)/5)]">
          <a
            href={c.href}
            className="group relative block aspect-[1/1.05] overflow-hidden rounded-[14px] shadow-[2px_6px_14px_rgba(0,0,0,0.22)] transition-transform duration-300 hover:-translate-y-1"
          >
            <img src={c.img} alt="" loading="lazy" className="absolute inset-0 size-full object-cover transition-transform duration-700 group-hover:scale-105" />
            <span aria-hidden className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/70 to-transparent" />
            <span className="absolute inset-x-0 bottom-0 p-4 text-center text-[18px] font-bold leading-[1.15] text-white lg:text-[calc(var(--u)*20)]">{c.label}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

export function DanielleView() {
  return (
    <>
      <PageHero title="על דניאלי" crumbs={[HOME, { label: "על דניאלי" }]} />
      <PageSections
        sections={[
          {
            key: "story",
            label: "הסיפור של דניאלי",
            tone: "glow",
            children: (
              <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-[calc(var(--u)*120)]">
                <div>
                  <Eyebrow>הסיפור של דניאלי</Eyebrow>
                  <h2 className={H2}>
                    <FoldHeading text="על דניאלי" />
                  </h2>
                  <RichScrollText
                    className={`${BODY} mt-6 lg:mt-[calc(var(--u)*32)]`}
                    html={paras(
                      "דניאלי זוננפלד ע\"ה, נולדה בריו דה ז'ניירו שבברזיל בב' באדר א' תשנ\"ה (02/02/1995). כבר מקטנות ניתן היה להבחין בייחודיות שלה. בחיוכה, באהבת האדם שבה ובשמחת החיים המיוחדת, שבתה את ליבם של כל רואיה. פשטותה הנפלאה, במיוחד לאור כשרונותיה הנדירים, הקסימה את כל סביבתה.",
                      'בהיותה בת שמונה וחצי, עלתה עם משפחתה ארצה והתגוררה ברעננה. למדה בבתי הספר היסודיים "בילו" ו"נועם", בחטיבת הביניים "חורב" ברעננה ובתיכון לוסטיג ברמת גן. בכל מקום בו למדה הצטיינה בלימודיה והייתה חביבת המורות והחברות. דניאלי היתה לומדת מכל אדם ומאירת פנים, וכך בחרה לעצמה קו של נתינה מושלמת ואהבת אין קץ לכל אדם באשר הוא.',
                    )}
                  />
                </div>
                <RevealStripes src="/images/pages/danielle-ward.webp" alt="דניאלי עם הילדים במחלקה" className="mx-auto w-full max-w-[560px] lg:max-w-none">
                  <img
                    data-deco
                    src="/images/home/svg/bracket-yellow.svg"
                    alt=""
                    aria-hidden
                    className="pointer-events-none absolute -bottom-4 -right-4 hidden w-28 translate-x-3 translate-y-3 lg:block"
                  />
                </RevealStripes>
              </div>
            ),
          },
          {
            key: "story2",
            label: "המשך הסיפור",
            tone: "dark",
            edge: "sag",
            className: "relative lg:min-h-[calc(var(--u)*760)]",
            children: (
              <>
                <div className="relative z-10 max-w-[1200px] lg:mr-auto lg:max-w-[calc(var(--u)*880)]">
                  <RichScrollText
                    className={BODY.replace("text-navy", "text-white")}
                    html={paras(
                      "עם סיום לימודיה, בהצטיינות רבה, בחרה דניאלי לשרת בשירות לאומי במחלקת אונקולוגיה ילדים בבית החולים \"שניידר\" בפתח תקוה, מתוך שאיפה לשרת במקום בו תוכל לתרום ולעזור. בדרכה המיוחדת, זכתה דניאלי להביא חיוך לפניהם המיוסרות של הילדים החולים ולמשפחותיהם. כמו קרן אור זרחה עם בואה למחלקה. היא הייתה שם בשביל הילדים עם אוזן קשבת ויד תומכת. לא חששה להתמודד עם קשיים, והייתה מאושרת כשהצליחה להעניק לילדים אופטימיות ליום המחר. דניאלי חתמה את שנת השירות הראשונה שלה במחלקה האונקולוגית והחליטה להקדיש את שנת השירות השניה לנוער בסיכון בעיר עכו. גם בשנה זו המשיכה להתנדב במקביל במחלקה האונקולוגית ב\"שניידר\", למרות המרחק.",
                      "תושבי עכו והשוהים במחלקת אונקולוגיה ב\"שניידר\" זכו לנתינה יחודית ויוצאת דופן מדניאלי. בשני המקומות ראתה דניאלי שליחות מיוחדת להיות שם בשביל אלו שהמלחמה היומיומית שלהם היא מלחמת השגרה, בעבור נוער בסיכון שנלחם על מיטה חמה ועל מעט אהבה, לצד חולים שהמלחמה שלהם היא מלחמת החיים. בשתי המלחמות האלו דניאלי הייתה שם כדי לעזור להם לנצח.",
                      "היה זה אך טבעי, שלאחר התקופה המשמעותית שלה ב\"שניידר\", החליטה דניאלי ללמוד רפואה (תוצאות הפסיכומטרי: 768 הגיעו במהלך השבעה…), מתוך שאיפה להעניק \"רפואה עם לב\".",
                      "עם לכתה, בתאונת דרכים טראגית, אחרי עוד יום של מסירות טוטאלית לילדים ב\"שניידר\", בלילה מר, ליל תענית אסתר, י\"ג אדר תשע\"ה, כבה האור הגדול שזרח מפניה של דניאלי. אור של צניעות, ענווה, אהבת חסד, כשרונות ברוכים ושמחת חיים. \"קרן דניאלי\" הוקמה על ידי אביה מר מוטי זוננפלד להנצחת זכרה הברוך, וכהמשך טבעי לפועלה בימיה הקצרים.",
                      "<strong>יהא זכרה ברוך!</strong>",
                    )}
                  />
                </div>
                {/* the portrait stands on the bottom edge of the band, on the right */}
                <img
                  src="/images/pages/danielle-about.webp"
                  alt={'דניאלי זוננפלד ע"ה'}
                  loading="lazy"
                  className="pointer-events-none absolute bottom-0 right-0 hidden w-[calc(var(--u)*640)] lg:block lg:right-[5%]"
                />
              </>
            ),
          },
          {
            key: "more",
            label: "עוד על דניאלי",
            tone: "glow",
            children: (
              <DanielleCards />
            ),
          },
        ]}
      />
    </>
  );
}

/* ───────────── קרן דניאלי ───────────── */
const MEMBERS = ["ר' משה זוננפלד", 'פרופ\' יעקב דולינגר ז"ל', 'עו"ד זלי יפה', "הרב אלימלך פירר", "זאב נתן יפה", "דני זוננפלד", "אלברטו אדלמן", "דניאל אשר"];

/** First letter of a member's name (skipping titles), in the language of the page. */
const initial = (name: string, lang: Lang) => translate(name, lang).replace(/^(Rabbi|Prof\.|ר'|פרופ'|עו"ד|הרב)\s+/, "").slice(0, 1);

export function FoundationView() {
  const lang = useLang();
  return (
    <>
      <PageHero title="קרן דניאלי" crumbs={[HOME, ABOUT, { label: "קרן דניאלי" }]} />
      <PageSections
        sections={[
          {
            key: "intro",
            label: "קרן דניאלי",
            tone: "glow",
            children: (
              <div className="max-w-[900px]">
                <Eyebrow>הקרן</Eyebrow>
                <h2 className={H2}>
                  <FoldHeading text="קרן דניאלי" />
                </h2>
                <ScrollText
                  as="p"
                  text={'הקרן הוקמה בשנת תשע"ה (2015) כדי להנציח את זכרה הבלתי נשכח של דניאלי זוננפלד ע"ה'}
                  className={`${BODY} mt-6 lg:mt-[calc(var(--u)*32)]`}
                />
              </div>
            ),
          },
          {
            key: "vision",
            label: "חזון ויעדים",
            tone: "white",
            children: (
              <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-[calc(var(--u)*120)]">
                <div>
                  <Eyebrow>הקרן</Eyebrow>
                  <h2 className={H2}>
                    <FoldHeading text="חזון ויעדים" />
                  </h2>
                  <RichScrollText
                    className={`${BODY} mt-6 lg:mt-[calc(var(--u)*32)]`}
                    html={paras(
                      "מטרות העמותה הינם ליזום וכן לתמוך ולסייע לפרויקטים נבחרים. כר הפעולה של העמותה כולל את תחומי <strong>החינוך, הרפואה וסיוע לפרט</strong>, עם נתינת דגש על אוכלוסיות מוחלשות.",
                      "הקרן נותנת תשומת לב ממוקדת ל<strong>עזרה לנזקקים</strong>, לעזרה במצוקה יומיומית או מזדמנת, וכן מקרים של עזרה ב'הכנסת כלה' של זוגות ממשפחות חסרות אמצעים.",
                    )}
                  />
                </div>
                <RevealStripes src="/images/pages/foundation-event.webp" alt="מוטי זוננפלד בטקס הענקת אות הנשיא" aspect="3 / 2" className="mx-auto w-full max-w-[560px] lg:max-w-none">
                  <img
                    data-deco
                    src="/images/home/svg/bracket-yellow.svg"
                    alt=""
                    aria-hidden
                    className="pointer-events-none absolute -bottom-4 -right-4 hidden w-28 translate-x-3 translate-y-3 lg:block"
                  />
                </RevealStripes>
              </div>
            ),
          },
          {
            key: "focus",
            label: "במוקד העשייה",
            tone: "glow",
            children: (
              <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-[calc(var(--u)*120)]">
                <RevealStripes src="/images/pages/foundation-medal.webp" alt="אות הנשיא של אוניברסיטת בר אילן" aspect="3 / 2" className="mx-auto w-full max-w-[560px] lg:order-2 lg:max-w-none">
                  <img
                    data-deco
                    src="/images/home/svg/bracket-yellow.svg"
                    alt=""
                    aria-hidden
                    className="pointer-events-none absolute -bottom-4 -right-4 hidden w-28 translate-x-3 translate-y-3 lg:block"
                  />
                </RevealStripes>
                <div className="lg:order-1">
                  <Eyebrow>רפואה עם לב</Eyebrow>
                  <h2 className={H2}>
                    <FoldHeading text="במוקד העשייה" />
                  </h2>
                  <RichScrollText
                    className={`${BODY} mt-6 lg:mt-[calc(var(--u)*32)]`}
                    html={paras(
                      "במוקד העשיה עומד גם עולם 'רפואה עם לב', ראית החולה והתמיכה בו – באמצעות הענקת <strong>פרס דניאלי</strong> לצוותי רפואה יוצאים מגדר הרגיל, ובעידוד רפואה מתחשבת ואנושית לחולה ולסביבתו.",
                      "כמו כן מקדישה העמותה תשומת לב להדגשת עולם הנתינה והאמפתיה ב<strong>מערך החינוך האקדמי</strong>, זאת על ידי הענקת מלגות לתלמידים ולסטודנטים המשלבים את לימודיהם עם תרומה לקהילה.",
                      "<strong>דרכה</strong> של דניאלי ע\"ה הייתה להעניק תמיד חום ואהבה לכל אחד, דרך זו היא נר לרגלי העמותה ופעילותה.",
                    )}
                  />
                </div>
              </div>
            ),
          },
          {
            key: "members",
            label: "חברי העמותה",
            tone: "white",
            children: (
              <>
                <Head eyebrow="הצוות" title="חברי העמותה" center />
                <ul className="mx-auto mt-10 grid max-w-6xl grid-cols-2 gap-6 lg:mt-[calc(var(--u)*50)] lg:grid-cols-4">
                  {MEMBERS.map((m) => (
                    <li
                      key={m}
                      className={`flex flex-col items-center rounded-[25px] bg-white p-6 text-center text-navy transition-[transform,box-shadow] duration-300 ease-out hover:-translate-y-2 hover:shadow-[4px_12px_22px_rgba(0,0,0,0.25)] ${CARD}`}
                    >
                      <span aria-hidden className="grid size-28 place-items-center rounded-full bg-brand-yellow text-5xl font-bold">
                        {initial(m, lang)}
                      </span>
                      <h3 className="mt-4 text-[22px] font-bold leading-[1.2]">{m}</h3>
                    </li>
                  ))}
                </ul>
              </>
            ),
          },
          {
            key: "honors",
            label: "הוקרה ותעודות",
            tone: "dark",
            edge: "sag",
            children: (
              <>
                <Head eyebrow="עוד" title="הוקרה ותעודות" center />
                <LinkCards
                  items={[
                    { label: "הוקרה לקרן דניאלי", href: "/about/honor" },
                    { label: "תעודות העמותה", href: "/about/certificates" },
                  ]}
                />
              </>
            ),
          },
        ]}
      />
    </>
  );
}

export function HonorView() {
  return (
    <>
      <PageHero title="הוקרה לקרן דניאלי" crumbs={[HOME, ABOUT, { label: "קרן דניאלי", href: "/about/foundation" }, { label: "הוקרה לקרן דניאלי" }]} />
      <PageSections
        sections={[
          {
            key: "president",
            label: "אות הנשיא",
            tone: "glow",
            children: (
              <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-[calc(var(--u)*120)]">
                <div>
                  <Eyebrow>אוניברסיטת בר אילן</Eyebrow>
                  <h2 className={H2}>
                    <FoldHeading text="אות הנשיא" />
                  </h2>
                  <RichScrollText
                    className={`${BODY} mt-6 lg:mt-[calc(var(--u)*32)]`}
                    html={paras(
                      'אות נשיא אוניברסיטת "בר אילן" לשנת 2018 הוענק למר מוטי זוננפלד, נשיא "קרן דניאלי". באוניברסיטת "בר אילן" ציינו כי הם גאים להיות שותפים של "קרן דניאלי", שאת חזונה, השואף להאיר עולמם של מי שגורלם לא שפר עליהם, הם מגשימים יחדיו. זוהי זכות גדולה להרבות את רוח האהבה שהרעיפה דניאלי סביבה בכל אשר הלכה.',
                      'טקס הענקת אות הנשיא התקיים ביום ראשון, כ"א באייר תשע"ח, 6 במאי 2018, במסגרת אירועי חבר הנאמנים והוקדשו לציון 70 שנים למדינת ישראל.',
                      'משפחת זוננפלד ו"קרן דניאלי" שותפים לפעולות רבות באוניברסיטה: "קליניקת דניאלי", הקליניקה לגיל הרך, תמיכה בפרוייקט השו"ת, מלגות ללימודי רפואה ועוד.',
                    )}
                  />
                </div>
                <RevealStripes src="/images/pages/honor-president.webp" alt="אות הנשיא – אוניברסיטת בר אילן" className="mx-auto w-full max-w-[560px] lg:max-w-none">
                  <img
                    data-deco
                    src="/images/home/svg/bracket-yellow.svg"
                    alt=""
                    aria-hidden
                    className="pointer-events-none absolute -bottom-4 -right-4 hidden w-28 translate-x-3 translate-y-3 lg:block"
                  />
                </RevealStripes>
              </div>
            ),
          },
          {
            key: "hesed",
            label: "אות החסד",
            tone: "white",
            children: (
              <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-[calc(var(--u)*120)]">
                <div>
                  <Eyebrow>מרכז רפואי הדסה</Eyebrow>
                  <h2 className={H2}>
                    <FoldHeading text="אות החסד" />
                  </h2>
                  <RichScrollText
                    className={`${BODY} mt-6 lg:mt-[calc(var(--u)*32)]`}
                    html={paras(
                      'בועידת הדסה לרפואה וחסד, שהתקיימה במלון רמדה בירושלים, בהשתתפות מאות אנשי רפואה ועסקנים רפואיים, הוענקה תעודת הוקרה ל"קרן דניאלי" על כל פעילותה למען הרפואה והחברה בישראל, על ידי שר הבריאות הרב יעקב ליצמן ומנכ"ל המרכז הרפואי "הדסה" פרופ\' זאב רוטשטיין.',
                    )}
                  />
                </div>
                <RevealStripes src="/images/pages/honor-hadassah.webp" alt="אות החסד – מרכז רפואי הדסה" className="mx-auto w-full max-w-[560px] lg:max-w-none">
                  <img
                    data-deco
                    src="/images/home/svg/bracket-yellow.svg"
                    alt=""
                    aria-hidden
                    className="pointer-events-none absolute -bottom-4 -right-4 hidden w-28 translate-x-3 translate-y-3 lg:block"
                  />
                </RevealStripes>
              </div>
            ),
          },
        ]}
      />
    </>
  );
}

export function CertificatesView() {
  const certs = ["cert-1", "cert-2", "cert-3"];
  return (
    <>
      <PageHero title="תעודות העמותה" crumbs={[HOME, ABOUT, { label: "קרן דניאלי", href: "/about/foundation" }, { label: "תעודות העמותה" }]} />
      <PageSections
        sections={[
          {
            key: "certs",
            label: "תעודות העמותה",
            tone: "glow",
            children: (
              <>
                <Head eyebrow="קרן דניאלי" title="תעודות העמותה" center />
                <ul className="mx-auto mt-10 grid max-w-[1400px] items-start gap-8 sm:grid-cols-3 lg:mt-[calc(var(--u)*50)]">
                  {certs.map((c, i) => (
                    <li key={c}>
                      <a href={`/images/pages/${c}.webp`} target="_blank" rel="noopener noreferrer" className={`block overflow-hidden bg-white transition-transform duration-300 hover:-translate-y-1 ${CARD}`}>
                        <img src={`/images/pages/${c}.webp`} alt={`תעודת עמותה ${i + 1}`} loading="lazy" className="block w-full" />
                      </a>
                    </li>
                  ))}
                </ul>
              </>
            ),
          },
        ]}
      />
    </>
  );
}

/* ───────────── צור קשר ───────────── */
const TOPICS = ["לשתף זיכרון", "לשאול על פעילות הקרן", "פנייה אחרת"] as const;
const MAX_MSG = 1000;

function FieldNote({ show, children }: { show: boolean; children: ReactNode }) {
  return (
    <p className={`mt-2 flex items-center gap-2 text-[15px] leading-none text-black transition-opacity duration-200 lg:text-[calc(var(--u)*16)] ${show ? "opacity-100" : "opacity-0"}`} aria-live="polite">
      <CircleAlert className="size-4 shrink-0" aria-hidden />
      <span>{show ? children : "\u00a0"}</span>
    </p>
  );
}

function ContactForm() {
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [topic, setTopic] = useState<(typeof TOPICS)[number]>(TOPICS[0]);
  const [v, setV] = useState({ name: "", email: "", message: "" });
  const [tried, setTried] = useState(false);
  const bad = {
    name: v.name.trim().length < 2,
    email: !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email.trim()),
    message: v.message.trim().length < 2,
  };
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    if (String(f.get("website") ?? "")) return; // honeypot
    setTried(true);
    if (bad.name || bad.email || bad.message) return;
    setState("sending");
    const { error } = await supabase.from("contact_messages").insert({
      name: v.name.trim(),
      email: v.email.trim(),
      message: v.message.trim(),
      topic,
    });
    if (error) return setState("error");
    setV({ name: "", email: "", message: "" });
    setTried(false);
    setState("sent");
  };
  const field =
    "w-full rounded-full border border-black/30 bg-white px-6 py-3.5 text-lg text-black outline-none transition-colors placeholder:text-black/45 focus:border-black focus:ring-2 focus:ring-black/15 lg:px-[calc(var(--u)*26)] lg:py-[calc(var(--u)*15)] lg:text-[calc(var(--u)*20)]";
  return (
    <form onSubmit={submit} noValidate className={`rounded-[25px] bg-white p-6 text-black lg:p-[calc(var(--u)*44)] ${CARD}`}>
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
      <div className="grid gap-x-6 gap-y-1 sm:grid-cols-2">
        <div>
          <input name="name" value={v.name} onChange={(e) => setV({ ...v, name: e.target.value })} placeholder="שם מלא" aria-label="שם מלא" maxLength={200} aria-invalid={tried && bad.name} className={field} />
          <FieldNote show={tried && bad.name}>איך נקרא לך? נשמח לשם.</FieldNote>
        </div>
        <div>
          <input
            name="email"
            type="email"
           
            value={v.email}
            onChange={(e) => setV({ ...v, email: e.target.value })}
            placeholder="אימייל"
            aria-label="אימייל"
            maxLength={320}
            aria-invalid={tried && bad.email}
            className={field}
          />
          <FieldNote show={tried && bad.email}>נא להזין כתובת אימייל תקינה.</FieldNote>
        </div>
      </div>

      <div role="radiogroup" aria-label="במה מדובר" className="mt-5 flex flex-wrap gap-3 lg:mt-[calc(var(--u)*24)]">
        {TOPICS.map((t) => (
          <button
            key={t}
            type="button"
            role="radio"
            aria-checked={topic === t}
            onClick={() => setTopic(t)}
            className={`cursor-pointer rounded-full border px-6 py-3 text-lg font-bold leading-none transition-colors duration-200 lg:px-[calc(var(--u)*26)] lg:py-[calc(var(--u)*14)] lg:text-[calc(var(--u)*19)] ${
              topic === t ? "border-black bg-black text-white" : "border-black/20 bg-white text-black/70 hover:border-black hover:text-black"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="mt-5 lg:mt-[calc(var(--u)*24)]">
        <textarea
          name="message"
          rows={6}
          value={v.message}
          onChange={(e) => setV({ ...v, message: e.target.value.slice(0, MAX_MSG) })}
          placeholder="ספרו לנו, במה נוכל לעזור?"
          aria-label="הודעה"
          maxLength={MAX_MSG}
          aria-invalid={tried && bad.message}
          className={`${field.replace("rounded-full", "rounded-[26px]")} min-h-[170px] resize-y py-4`}
        />
        <div className="flex items-start justify-between gap-4">
          <FieldNote show={tried && bad.message}>כתבו הודעה קצרה.</FieldNote>
          <span dir="ltr" className="mt-2 shrink-0 text-[15px] leading-none text-black/55 lg:text-[calc(var(--u)*16)]">
            {v.message.length} / {MAX_MSG}
          </span>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-4 lg:mt-[calc(var(--u)*28)]">
        <button
          type="submit"
          disabled={state === "sending"}
          className="inline-flex h-[54px] cursor-pointer items-center gap-3 rounded-full bg-black px-9 text-xl font-bold text-white transition-transform duration-200 hover:scale-[1.03] disabled:opacity-60 lg:h-[calc(var(--u)*56)] lg:text-[calc(var(--u)*20)]"
        >
          {state === "sending" ? "שולח…" : "שליחה"} <ArrowLeft className="size-5" aria-hidden />
        </button>
        <p aria-live="polite" className={`text-[17px] lg:text-[calc(var(--u)*18)] ${state === "error" ? "font-bold text-red-700" : "text-black/60"}`}>
          {state === "sent"
            ? "תודה! ההודעה נשלחה, נחזור אליכם בהקדם."
            : state === "error"
              ? "משהו השתבש. אפשר לנסות שוב או לפנות בטלפון."
              : "נחזור אליכם במייל. בלי רשימות תפוצה, אף פעם."}
        </p>
      </div>
    </form>
  );
}

function ContactRow({ href, icon, children, external }: { href: string; icon: ReactNode; children: ReactNode; external?: boolean }) {
  return (
    <a href={href} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})} className="group flex items-center gap-4 text-xl text-navy lg:text-[calc(var(--u)*24)]">
      <span className="grid size-11 shrink-0 place-items-center rounded-full bg-navy text-white transition-colors duration-300 group-hover:bg-brand-yellow group-hover:text-navy">{icon}</span>
      <span dir="ltr" className="underline-offset-4 group-hover:underline">
        {children}
      </span>
    </a>
  );
}

export function ContactView() {
  return (
    <>
      <PageHero title="צור קשר" crumbs={[HOME, { label: "צור קשר" }]} />
      <PageSections
        sections={[
          {
            key: "contact",
            label: "צור קשר",
            tone: "glow",
            children: (
              <div className="grid items-start gap-12 lg:grid-cols-[3fr_2fr] lg:gap-[calc(var(--u)*100)]">
                <div>
                  <Eyebrow>דברו איתנו</Eyebrow>
                  <h2 className={H2}>
                    <FoldHeading text="נשמח לשמוע מכם" />
                  </h2>
                  <div className="mt-8 lg:mt-[calc(var(--u)*40)]">
                    <ContactForm />
                  </div>
                </div>
                <div>
                  <h3 className="text-[28px] font-bold leading-[1.2] text-navy lg:mt-[calc(var(--u)*110)] lg:text-[calc(var(--u)*32)]">דרכים נוספות להתקשרות איתנו</h3>
                  <div className="mt-6 flex flex-col gap-5 lg:mt-[calc(var(--u)*30)]">
                    <ContactRow href="https://www.facebook.com/TheDanielleFoundation/" external icon={<Facebook className="size-5" />}>
                      קרן דניאלי בפייסבוק
                    </ContactRow>
                    <ContactRow href="tel:0505022213" icon={<Phone className="size-5" />}>
                      050-502-2213
                    </ContactRow>
                    <ContactRow href="mailto:office@kerendanielle.org" icon={<Mail className="size-5" />}>
                      office@kerendanielle.org
                    </ContactRow>
                  </div>
                </div>
              </div>
            ),
          },
        ]}
      />
    </>
  );
}
