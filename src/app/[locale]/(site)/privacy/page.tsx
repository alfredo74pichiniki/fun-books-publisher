import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';

export const dynamic = 'force-static';
export const generateStaticParams = () => [{ locale: 'en' }, { locale: 'es' }];

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { locale } = await params;
    const es = locale === 'es';
    return {
        title: es ? 'Política de privacidad | Fun Books Publisher' : 'Privacy policy | Fun Books Publisher',
        description: es
            ? 'Qué datos recoge esta web, qué cookies usa y cómo evitarlas.'
            : 'What data this website collects, which cookies it uses and how to avoid them.',
        alternates: { canonical: es ? '/es/privacy' : '/privacy', languages: { en: '/privacy', es: '/es/privacy', 'x-default': '/privacy' } },
    };
}

const CORREO = 'customerservice@funbookpublisher.com';

// What this policy says is what the code does (checked 1 dec 2026): Meta Pixel only on the ad pages under /lp and
// /es/lp, and only after "Accept"; Vercel Web Analytics without cookies, with the track() calls of the gift pages;
// localStorage for the Amazon store (bonus/[slug]/TiendaAmazon.tsx) and the pixel choice (PixelConConsentimiento);
// the NEXT_LOCALE session cookie of next-intl; the contact form goes by email (with the page
// language), and its IP address stays in the memory of the server (api/contacto). A new track() or a new stored value
// has to be added here too.
export default async function PrivacyPage({ params }: Props) {
    const { locale } = await params;
    setRequestLocale(locale);
    if (locale === 'es') {
        return (
            <div className="aTexto">
                <h1>Política de privacidad</h1>
                <p className="aFecha"><strong>Última actualización:</strong> diciembre de 2026</p>
                <h2>Quiénes somos</h2>
                <p>Esta web es de Fun Books Publisher LLC (Wyoming, Estados Unidos). Para cualquier cosa sobre sus datos, escriba a <a href={`mailto:${CORREO}`}>{CORREO}</a>.</p>
                <h2>Cookies de publicidad: solo en las páginas de anuncios</h2>
                <p>Las páginas a las que llevan nuestros anuncios de Facebook e Instagram (las que empiezan por /lp/ o /es/lp/) pueden usar el píxel de Meta (Meta Platforms). Sirve para saber si un anuncio trae lectores y si pulsan el botón para ir a Amazon. Pone cookies de Meta, como _fbp (en nuestra web) y fr (en facebook.com), y envía a Meta datos de la visita.</p>
                <p>El píxel no se carga hasta que usted pulsa «Accept» en el aviso de esa página. Si pulsa «No thanks» o no elige nada, no se carga y no se pone ninguna cookie de Meta. Puede cambiar su elección con el botón del pie de esa página: si retira el permiso, borramos la cookie _fbp y la página se recarga sin el píxel. La cookie fr es de facebook.com y solo se puede borrar desde su navegador, donde también puede bloquear las cookies de terceros.</p>
                <p>El resto de la web (portada, libros, descargas, blog y estas páginas) no usa cookies de publicidad.</p>
                <h2>Estadísticas de visitas</h2>
                <p>Contamos las visitas con Vercel Web Analytics, que no usa cookies y no guarda datos que le identifiquen. Con él también contamos, sin saber quién, estas acciones:</p>
                <p><strong>Descargas.</strong> Cuando se pulsa el botón principal de descarga en la página de un libro: qué libro o archivo es.</p>
                <p><strong>Botones y tienda de Amazon.</strong> En las páginas donde se puede elegir la tienda de Amazon, cuando se pulsa un botón que lleva a Amazon o el que descarga una muestra: qué botón es, de qué libro es la página y qué tienda está seleccionada. Si se pulsa el enlace a Facebook o a Instagram: de qué libro es la página y cuál de las dos redes es.</p>
                <p><strong>Birthday Trivia.</strong> En su página de regalo, cuando se guarda o se comparte una tarjeta de año de nacimiento: el año de la tarjeta. Cuando se empieza el concurso: la década y la ronda.</p>
                <p><strong>The Empty Nail.</strong> En su página, cuando se pulsa un botón o enlace que lleva a Amazon: qué botón o enlace es, de qué libro es la página y qué tienda de Amazon abre.</p>
                <p>Con cada visita o acción, Vercel también puede guardar la fecha y la hora, la dirección de la página, la web desde la que llega, su ubicación aproximada y el tipo de dispositivo, sistema y navegador.</p>
                <h2>Lo que guarda su navegador</h2>
                <p><strong>La tienda de Amazon.</strong> En las páginas donde se puede elegir, la página propone una tienda según la zona horaria y el idioma de su navegador. Si usted la cambia, su navegador guarda la tienda que elige, solo para recordarla la próxima vez. No es una cookie: se queda en su navegador (almacenamiento local) hasta que usted borre los datos de esta web. La tienda seleccionada, propuesta o elegida, es la que se cuenta al pulsar los botones, como se explica arriba.</p>
                <p><strong>Su respuesta al aviso del píxel.</strong> En las páginas de anuncios, su navegador guarda del mismo modo si pulsó «Accept» o «No thanks», para recordarlo.</p>
                <p><strong>El idioma.</strong> La web puede poner una cookie llamada NEXT_LOCALE, que solo contiene el idioma de la página (en o es). No es de publicidad y no tiene fecha de caducidad: normalmente se borra al cerrar el navegador.</p>
                <h2>Formulario de contacto</h2>
                <p>Si nos escribe, su nombre, su correo y su mensaje nos llegan por correo electrónico (lo envía el servicio Resend) para poder contestarle. También nos llega el idioma de la página desde la que escribe. No le apuntamos a ninguna lista.</p>
                <p>Para limitar el spam, el servidor guarda durante un tiempo la dirección IP desde la que se envía el mensaje. La guarda en su memoria temporal, no en una base de datos.</p>
                <h2>Correos que recogimos antes</h2>
                <p>Hasta noviembre de 2026 esta web tenía un boletín y pedía el correo para algunos regalos. Esos correos están guardados en nuestra base de datos (Supabase). Si quiere que borremos el suyo, escríbanos.</p>
                <h2>Amazon</h2>
                <p>Nuestros libros se compran en Amazon. Al pulsar un enlace a Amazon se aplican las normas de privacidad de Amazon.</p>
                <h2>Sus derechos</h2>
                <p>Puede pedirnos qué datos suyos tenemos, que los corrijamos o que los borremos, escribiendo a <a href={`mailto:${CORREO}`}>{CORREO}</a>.</p>
            </div>
        );
    }
    return (
        <div className="aTexto">
            <h1>Privacy policy</h1>
            <p className="aFecha"><strong>Last updated:</strong> December 2026</p>
            <h2>Who we are</h2>
            <p>This website belongs to Fun Books Publisher LLC (Wyoming, USA). For anything about your data, write to <a href={`mailto:${CORREO}`}>{CORREO}</a>.</p>
            <h2>Advertising cookies: only on our ad pages</h2>
            <p>The pages our Facebook and Instagram ads lead to (the ones whose address starts with /lp/ or /es/lp/) can use the Meta Pixel (Meta Platforms). It tells us whether an ad brings readers and whether they press the button that takes them to Amazon. It sets Meta cookies, such as _fbp (on our site) and fr (on facebook.com), and sends data about the visit to Meta.</p>
            <p>The pixel does not load until you press &quot;Accept&quot; in the notice on that page. If you press &quot;No thanks&quot;, or choose nothing, it does not load and no Meta cookie is set. You can change your choice with the button at the bottom of that page: if you withdraw it, we delete the _fbp cookie and the page reloads without the pixel. The fr cookie belongs to facebook.com and can only be deleted from your browser, where you can also block third party cookies.</p>
            <p>The rest of the website (home, books, downloads, blog and these pages) uses no advertising cookies.</p>
            <h2>Visit statistics</h2>
            <p>We count visits with Vercel Web Analytics, which uses no cookies and keeps no data that identifies you. With it we also count these actions, without knowing who takes them:</p>
            <p><strong>Downloads.</strong> When the main download button on a book&apos;s page is pressed: which book or file it is.</p>
            <p><strong>Buttons and Amazon store.</strong> On pages where you can choose your Amazon store, when a button that goes to Amazon or the one that downloads a sample is pressed: which button it is, which book the page belongs to and which store is selected. If the Facebook or Instagram link is pressed: which book the page belongs to and which of the two networks it is.</p>
            <p><strong>Birthday Trivia.</strong> On its gift page, when a birth year card is saved or shared: the year on the card. When the game show is started: the decade and the round.</p>
            <p><strong>The Empty Nail.</strong> On its page, when a button or link that goes to Amazon is pressed: which button or link it is, which book the page belongs to and which Amazon store it opens.</p>
            <p>With each visit or action, Vercel can also store the date and time, the page address, the website you came from, your approximate location, and the type of device, system and browser.</p>
            <h2>What your browser stores</h2>
            <p><strong>Your Amazon store.</strong> On pages where you can choose it, the page suggests a store based on your browser&apos;s time zone and language. If you change it, your browser saves the store you choose, only to remember it next time. It is not a cookie: it stays in your browser (local storage) until you clear this website&apos;s data. The selected store, suggested or chosen, is the one counted when you press the buttons, as explained above.</p>
            <p><strong>Your answer to the pixel notice.</strong> On our ad pages, your browser saves in the same way whether you pressed &quot;Accept&quot; or &quot;No thanks&quot;, to remember it.</p>
            <p><strong>Language.</strong> The website can set a cookie called NEXT_LOCALE, which only holds the language of the page (en or es). It is not for advertising and has no expiry date: it is normally deleted when you close your browser.</p>
            <h2>Contact form</h2>
            <p>If you write to us, your name, email and message reach us by email (sent through the Resend service) so we can reply. We also receive the language of the page you write from. We do not add you to any list.</p>
            <p>To limit spam, the server keeps for a while the IP address the message is sent from. It keeps it in its temporary memory, not in a database.</p>
            <h2>Emails we collected before</h2>
            <p>Until November 2026 this website had a newsletter and asked for an email for some gifts. Those emails are stored in our database (Supabase). If you want yours deleted, write to us.</p>
            <h2>Amazon</h2>
            <p>Our books are bought on Amazon. When you follow a link to Amazon, Amazon&apos;s privacy rules apply.</p>
            <h2>Your rights</h2>
            <p>You can ask us what data we hold about you, to correct it or to delete it, by writing to <a href={`mailto:${CORREO}`}>{CORREO}</a>.</p>
        </div>
    );
}
