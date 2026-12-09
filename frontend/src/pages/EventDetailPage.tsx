import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import type { CampusEvent } from "../types/campus-event";
import { getEventById } from "../api/event-service";
import { getApiErrorMessage } from "../api/client";
import EventDetail from "../components/events/EventDetail";

function EventDetailPage() {
    const { id } = useParams();
    const [event, setEvent] = useState<CampusEvent | null>(null);
    const [loadedId, setLoadedId] = useState<string | undefined>(undefined);
    const [error, setError] = useState<string>("");

    useEffect(() => {
        if (!id) return;

        let cancelled = false;

        getEventById(id)
            .then((data) => {
                if (!cancelled) {
                    setEvent(data);
                    setError("");
                    setLoadedId(id);
                }
            })
            .catch((err) => {
                if (!cancelled) {
                    setEvent(null);
                    setError(getApiErrorMessage(err));
                    setLoadedId(id);
                }
            });

        return () => {
            cancelled = true;
        };
    }, [id]);

    if (!id) {
        return (
            <>
                <p className="mesaj mesaj-hata" role="alert">
                    Kayıt bulunamadı.
                </p>
                <p>
                    <Link className="buton" to="/events">
                        ← Listeye dön
                    </Link>
                </p>
            </>
        );
    }

    if (loadedId !== id) {
        return <p className="sonuc">Yükleniyor...</p>;
    }

    if (error || !event) {
        return (
            <>
                <p className="mesaj mesaj-hata" role="alert">
                    {error || "Kayıt bulunamadı."}
                </p>
                <p>
                    <Link className="buton" to="/events">
                        ← Listeye dön
                    </Link>
                </p>
            </>
        );
    }

    return <EventDetail event={event} />;
}

export default EventDetailPage;
