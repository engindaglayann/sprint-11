import { useState } from "react";
import { Link } from "react-router-dom";
import { useEvents } from "../context/EventsContext";
import { useAuth } from "../context/AuthContext";
import { formatDate } from "../utils/format-date";
import { getApiErrorMessage } from "../api/client";

function AdminPage() {
    const { events, loading, error, deleteEvent } = useEvents();
    const { user } = useAuth();
    const [actionError, setActionError] = useState("");
    const [deletingId, setDeletingId] = useState<string | null>(null);

    async function handleDelete(id: string, title: string) {
        if (!window.confirm(`"${title}" silinsin mi?`)) return;

        try {
            setActionError("");
            setDeletingId(id);
            await deleteEvent(id);
        } catch (err) {
            setActionError(getApiErrorMessage(err));
        } finally {
            setDeletingId(null);
        }
    }

    return (
        <>
            <p>
                <Link className="buton" to="/admin/new">
                    + Yeni etkinlik
                </Link>
            </p>
            {actionError && (
                <p className="mesaj mesaj-hata" role="alert">
                    {actionError}
                </p>
            )}
            {loading ? (
                <p className="sonuc">Yükleniyor...</p>
            ) : error ? (
                <p className="mesaj mesaj-hata" role="alert">
                    {error}
                </p>
            ) : events.length === 0 ? (
                <p className="sonuc">Henüz etkinlik yok.</p>
            ) : (
                <table className="tablo">
                    <thead>
                        <tr>
                            <th>Etkinlik</th>
                            <th>Tarih</th>
                            <th>Kategori</th>
                            <th>İşlemler</th>
                        </tr>
                    </thead>
                    <tbody>
                        {events.map((event) => {
                            const isOwner = Boolean(user && event.owner === user._id);
                            return (
                                <tr key={event._id}>
                                    <td data-baslik="Etkinlik">{event.title}</td>
                                    <td data-baslik="Tarih">{formatDate(event.date)}</td>
                                    <td data-baslik="Kategori">{event.category}</td>
                                    <td className="islemler">
                                        {isOwner ? (
                                            <>
                                                <Link
                                                    className="buton"
                                                    to={`/admin/${event._id}/edit`}
                                                >
                                                    Düzenle
                                                </Link>
                                                <button
                                                    type="button"
                                                    className="buton buton-sil"
                                                    disabled={deletingId === event._id}
                                                    onClick={() =>
                                                        handleDelete(event._id, event.title)
                                                    }
                                                >
                                                    {deletingId === event._id
                                                        ? "Siliniyor..."
                                                        : "Sil"}
                                                </button>
                                            </>
                                        ) : (
                                            <span className="bilgi">Başkasına ait</span>
                                        )}
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            )}
        </>
    );
}

export default AdminPage;
