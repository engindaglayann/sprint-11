import {
    createContext,
    useContext,
    useEffect,
    useState,
    type ReactNode,
} from "react";
import type {
    CampusEvent,
    Category,
    EventFormData,
    EventPayload,
} from "../types/campus-event";
import { getApiErrorMessage } from "../api/client";
import * as eventService from "../api/event-service";
import { inputDateToApi } from "../utils/format-date";

interface EventsContextValue {
    events: CampusEvent[];
    loading: boolean;
    error: string;
    addEvent: (data: EventFormData) => Promise<void>;
    updateEvent: (id: string, data: EventFormData) => Promise<void>;
    deleteEvent: (id: string) => Promise<void>;
}

const EventsContext = createContext<EventsContextValue | null>(null);

function toEventPayload(data: EventFormData): EventPayload {
    return {
        title: data.title.trim(),
        category: data.category as Category,
        date: inputDateToApi(data.date),
        time: data.time,
        location: data.location.trim(),
        description: data.description.trim(),
        capacity: Number(data.capacity),
        image: data.image?.trim() || undefined,
    };
}

export function EventsProvider({ children }: { children: ReactNode }) {
    const [events, setEvents] = useState<CampusEvent[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string>("");

    useEffect(() => {
        let cancelled = false;

        eventService
            .getEvents()
            .then((data) => {
                if (!cancelled) {
                    setEvents(data);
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

    async function addEvent(data: EventFormData): Promise<void> {
        const created = await eventService.createEvent(toEventPayload(data));
        setEvents((prev) => [...prev, created]);
    }

    async function updateEvent(id: string, data: EventFormData): Promise<void> {
        const updated = await eventService.updateEvent(id, toEventPayload(data));
        setEvents((prev) => prev.map((e) => (e._id === id ? updated : e)));
    }

    async function deleteEvent(id: string): Promise<void> {
        await eventService.deleteEvent(id);
        setEvents((prev) => prev.filter((e) => e._id !== id));
    }

    return (
        <EventsContext.Provider
            value={{ events, loading, error, addEvent, updateEvent, deleteEvent }}
        >
            {children}
        </EventsContext.Provider>
    );
}

// oxlint-disable-next-line react/only-export-components
export function useEvents() {
    const value = useContext(EventsContext);
    if (value === null) {
        throw new Error("useEvents bir EventsProvider içinde kullanılmalıdır.");
    }
    return value;
}
