import { useEffect } from "react";
import { useLocation, matchPath } from "react-router-dom";
import { useEvents } from "../../context/EventsContext";

const routesMeta = [
    { path: "/", title: "Kampüs Etkinlikleri", text: "Fakültedeki seminer, atölye ve söyleşileri tek yerden takip edin." },
    { path: "/events", title: "Tüm Etkinlikler", text: "Kampüste düzenlenen etkinlikler." },
    { path: "/admin", title: "Etkinlik Yönetimi" },
    { path: "/admin/new", title: "Etkinlik Ekle" },
    { path: "/login", title: "Giriş Yap" },
    { path: "/register", title: "Kayıt Ol" },
    { path: "/forgot-password", title: "Şifremi Unuttum" },
];

function Header() {
    const { pathname } = useLocation();
    const { events } = useEvents();

    const detailMatch = matchPath("/events/:id", pathname);
    const editMatch = matchPath("/admin/:id/edit", pathname);
    const match = detailMatch ?? editMatch;
    const event = match
        ? events.find((e) => e._id === (match.params.id ?? ""))
        : undefined;
    const currentRoute = routesMeta.find((r) => matchPath(r.path, pathname));

    const title = event
        ? event.title
        : detailMatch
          ? "Etkinlik Detayı"
          : editMatch
            ? "Etkinlik Güncelle"
            : currentRoute
              ? currentRoute.title
              : "Sayfa Bulunamadı";
    const text = event ? `${event.category} · ${event.location}` : currentRoute?.text;

    useEffect(() => {
        const site = "Kampüs Etkinlikleri";
        document.title = title === site ? site : `${title} — ${site}`;
    }, [title]);

    return (
        <header className="site-baslik">
            <h1>{title}</h1>
            {text && <p>{text}</p>}
        </header>
    );
}

export default Header;
