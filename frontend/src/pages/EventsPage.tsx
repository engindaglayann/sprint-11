import { useEffect, useState } from "react";
import axios from "axios";
import { EVENT_CATEGORIES, type CampusEvent, type Category } from "../types/campus-event";
import { getEvents } from "../api/event-service";
import { getApiErrorMessage } from "../api/client";
import EventFilter from "../components/events/EventFilter";
import EventList from "../components/events/EventList";

function EventsPage() {
    const [events, setEvents] = useState<CampusEvent[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string>("");
    const [searchText, setSearchText] = useState("");
    const [category, setCategory] = useState<Category | "">("");

    function handleSearchChange(text: string) {
        setSearchText(text);
        setLoading(true);
        setError("");
    }

    function handleCategoryChange(cat: Category | "") {
        setCategory(cat);
        setLoading(true);
        setError("");
    }

    useEffect(() => {
        const controller = new AbortController();

        getEvents({ search: searchText, category, signal: controller.signal })
            .then((data) => {
                setEvents(data);
                setError("");
            })
            .catch((err) => {
                if (axios.isCancel(err)) return;
                setError(getApiErrorMessage(err));
            })
            .finally(() => {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            });

        return () => {
            controller.abort();
        };
    }, [searchText, category]);

    const emptyText =
        searchText.trim() || category
            ? "Aramanıza uygun etkinlik bulunamadı."
            : "Henüz etkinlik yok.";

    return (
        <>
            <EventFilter
                searchText={searchText}
                onSearchChange={handleSearchChange}
                category={category}
                categories={EVENT_CATEGORIES}
                onCategoryChange={handleCategoryChange}
            />
            {loading ? (
                <p className="sonuc">Yükleniyor...</p>
            ) : error ? (
                <p className="mesaj mesaj-hata" role="alert">
                    {error}
                </p>
            ) : (
                <>
                    {events.length > 0 && (
                        <p className="sonuc">{events.length} etkinlik listeleniyor.</p>
                    )}
                    <EventList events={events} emptyText={emptyText} />
                </>
            )}
        </>
    );
}

export default EventsPage;
