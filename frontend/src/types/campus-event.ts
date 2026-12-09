export type Category = "Seminer" | "Atölye" | "Konferans" | "Söyleşi" | "Yarışma";

export const EVENT_CATEGORIES: Category[] = [
    "Seminer",
    "Atölye",
    "Konferans",
    "Söyleşi",
    "Yarışma",
];

export interface User {
    _id: string;
    name: string;
    email: string;
}

export interface CampusEvent {
    _id: string;
    title: string;
    category: Category;
    date: string;
    time: string;
    location: string;
    description: string;
    capacity: number;
    owner: string;
    image?: string;
}

export interface EventPayload {
    title: string;
    category: Category;
    date: string;
    time: string;
    location: string;
    description: string;
    capacity: number;
    image?: string;
}

export interface EventFormData {
    title: string;
    category: Category | "";
    date: string;
    time: string;
    location: string;
    description: string;
    capacity: string;
    image?: string;
}

export type EventFormErrors = Partial<Record<keyof EventFormData, string>>;
