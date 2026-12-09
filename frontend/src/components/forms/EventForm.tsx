import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import {
    EVENT_CATEGORIES,
    type EventFormData,
    type EventFormErrors,
} from "../../types/campus-event";
import { validateEvent } from "../../utils/validate-event";
import { getApiErrorMessage } from "../../api/client";

interface EventFormProps {
    initialData: EventFormData;
    submitText: string;
    onSubmit: (data: EventFormData) => Promise<void> | void;
}

function EventForm({ initialData, submitText, onSubmit }: EventFormProps) {
    const [data, setData] = useState<EventFormData>(initialData);
    const [errors, setErrors] = useState<EventFormErrors>({});
    const [apiError, setApiError] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const submittingRef = useRef(false);

    function handleChange(
        e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
    ) {
        setData({
            ...data,
            [e.target.name]: e.target.value,
        });
    }

    async function handleSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        if (submittingRef.current) return;

        const found = validateEvent(data);
        setErrors(found);
        setApiError("");
        if (Object.keys(found).length > 0) return;

        try {
            submittingRef.current = true;
            setSubmitting(true);
            await onSubmit(data);
        } catch (err) {
            setApiError(getApiErrorMessage(err));
        } finally {
            submittingRef.current = false;
            setSubmitting(false);
        }
    }

    return (
        <>
            {apiError && (
                <p className="mesaj mesaj-hata" role="alert">
                    {apiError}
                </p>
            )}
            <form className="form" noValidate onSubmit={handleSubmit}>
                <p className="alan">
                    <label htmlFor="title">Etkinlik Adı</label>
                    <input
                        type="text"
                        id="title"
                        name="title"
                        value={data.title}
                        onChange={handleChange}
                        aria-invalid={errors.title ? true : undefined}
                    />
                    <span className="hata-metni">{errors.title}</span>
                </p>
                <p className="alan">
                    <label htmlFor="category">Kategori</label>
                    <select
                        id="category"
                        name="category"
                        value={data.category}
                        onChange={handleChange}
                        aria-invalid={errors.category ? true : undefined}
                    >
                        <option value="">Seçiniz</option>
                        {EVENT_CATEGORIES.map((cat) => (
                            <option key={cat} value={cat}>
                                {cat}
                            </option>
                        ))}
                    </select>
                    <span className="hata-metni">{errors.category}</span>
                </p>
                <p className="alan">
                    <label htmlFor="date">Tarih</label>
                    <input
                        type="date"
                        id="date"
                        name="date"
                        value={data.date}
                        onChange={handleChange}
                        aria-invalid={errors.date ? true : undefined}
                    />
                    <span className="hata-metni">{errors.date}</span>
                </p>
                <p className="alan">
                    <label htmlFor="time">Saat</label>
                    <input
                        type="time"
                        id="time"
                        name="time"
                        value={data.time}
                        onChange={handleChange}
                        aria-invalid={errors.time ? true : undefined}
                    />
                    <span className="hata-metni">{errors.time}</span>
                </p>
                <p className="alan">
                    <label htmlFor="location">Yer</label>
                    <input
                        type="text"
                        id="location"
                        name="location"
                        value={data.location}
                        onChange={handleChange}
                        aria-invalid={errors.location ? true : undefined}
                    />
                    <span className="hata-metni">{errors.location}</span>
                </p>
                <p className="alan">
                    <label htmlFor="capacity">Kontenjan</label>
                    <input
                        type="number"
                        id="capacity"
                        name="capacity"
                        value={data.capacity}
                        onChange={handleChange}
                        aria-invalid={errors.capacity ? true : undefined}
                    />
                    <span className="hata-metni">{errors.capacity}</span>
                </p>
                <p className="alan">
                    <label htmlFor="description">Açıklama</label>
                    <textarea
                        id="description"
                        name="description"
                        rows={5}
                        value={data.description}
                        onChange={handleChange}
                        aria-invalid={errors.description ? true : undefined}
                    />
                    <span className="hata-metni">{errors.description}</span>
                </p>
                <p className="form-butonlar">
                    <button type="submit" className="buton" disabled={submitting}>
                        {submitting ? "Gönderiliyor..." : submitText}
                    </button>
                </p>
            </form>
        </>
    );
}

export default EventForm;
