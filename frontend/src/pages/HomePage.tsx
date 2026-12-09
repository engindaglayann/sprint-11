import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import type { CampusEvent } from "../types/campus-event";
import { getUpcomingEvents } from "../api/event-service";
import { getApiErrorMessage } from "../api/client";
import EventList from "../components/events/EventList";

function HomePage() {
    const [upcoming, setUpcoming] = useState<CampusEvent[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string>("");

    useEffect(() => {
        let cancelled = false;

        getUpcomingEvents()
            .then((data) => {
                if (!cancelled) {
                    setUpcoming(data.slice(0, 2));
                    setError("");
                }
            })
            .catch((err) => {
                if (!cancelled) {
                    setError(getApiErrorMessage(err));
                }
            })
            .finally(() => {
                if (!cancelled) {
                    setLoading(false);
                }
            });

        return () => {
            cancelled = true;
        };
    }, []);

    return (
        <>
            <h2 className="bolum-baslik">Yaklaşan 2 Etkinlik</h2>
            {loading ? (
                <p className="sonuc">Yükleniyor...</p>
            ) : error ? (
                <p className="mesaj mesaj-hata" role="alert">
                    {error}
                </p>
            ) : (
                <EventList events={upcoming} emptyText="Henüz etkinlik yok." />
            )}
            <p>
                <Link className="buton" to="/events">
                    Tüm etkinlikleri gör
                </Link>
            </p>
        </>
    );
}

export default HomePage;
