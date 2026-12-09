import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useEvents } from "../context/EventsContext";
import { useAuth } from "../context/AuthContext";
import type { CampusEvent } from "../types/campus-event";
import { getEventById } from "../api/event-service";
import { getApiErrorMessage } from "../api/client";
import { apiDateToInput } from "../utils/format-date";
import EventForm from "../components/forms/EventForm";

function EditEventPage() {
    const { id } = useParams();
    const { updateEvent } = useEvents();
    const { user } = useAuth();
    const navigate = useNavigate();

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
                    <Link className="buton" to="/admin">
                        ← Yönetime dön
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
                    <Link className="buton" to="/admin">
                        ← Yönetime dön
                    </Link>
                </p>
            </>
        );
    }

    if (!user || event.owner !== user._id) {
        return (
            <>
                <p className="mesaj mesaj-hata" role="alert">
                    Bu etkinliği düzenleme yetkiniz yok. Bu etkinlik size ait değil.
                </p>
                <p>
                    <Link className="buton" to="/admin">
                        ← Yönetime dön
                    </Link>
                </p>
            </>
        );
    }

    return (
        <>
            <h2 className="bolum-baslik">Etkinlik Güncelle</h2>
            <EventForm
                initialData={{
                    title: event.title,
                    category: event.category,
                    date: apiDateToInput(event.date),
                    time: event.time,
                    location: event.location,
                    description: event.description,
                    capacity: String(event.capacity),
                    image: event.image,
                }}
                submitText="Güncelle"
                onSubmit={async (data) => {
                    await updateEvent(event._id, data);
                    navigate("/admin");
                }}
            />
        </>
    );
}

export default EditEventPage;
