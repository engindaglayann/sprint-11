import client from "./client";
import type { CampusEvent, EventPayload } from "../types/campus-event";

export interface GetEventsParams {
    search?: string;
    category?: string;
    signal?: AbortSignal;
}

export async function getEvents(params: GetEventsParams = {}): Promise<CampusEvent[]> {
    const { search, category, signal } = params;
    const response = await client.get<CampusEvent[]>("/events", {
        params: {
            search: search?.trim() || undefined,
            category: category || undefined,
        },
        signal,
    });
    return response.data;
}

export async function getUpcomingEvents(): Promise<CampusEvent[]> {
    const response = await client.get<CampusEvent[]>("/events/upcoming");
    return response.data;
}

export async function getEventById(id: string): Promise<CampusEvent> {
    const response = await client.get<CampusEvent>(`/events/${id}`);
    return response.data;
}

export async function createEvent(payload: EventPayload): Promise<CampusEvent> {
    const response = await client.post<CampusEvent>("/events", payload);
    return response.data;
}

export async function updateEvent(
    id: string,
    payload: Partial<EventPayload>
): Promise<CampusEvent> {
    const response = await client.patch<CampusEvent>(`/events/${id}`, payload);
    return response.data;
}

export async function deleteEvent(id: string): Promise<void> {
    await client.delete(`/events/${id}`);
}
