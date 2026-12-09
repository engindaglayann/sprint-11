/**
 * API'den gelen GG-AA-YYYY tarihini HTML input type="date" biçimine (YYYY-AA-GG) çevirir.
 */
export function apiDateToInput(apiDate: string): string {
    const match = /^(\d{2})-(\d{2})-(\d{4})$/.exec(apiDate);
    if (!match) return apiDate;
    const [, day, month, year] = match;
    return `${year}-${month}-${day}`;
}

/**
 * HTML input type="date" biçimindeki (YYYY-AA-GG) tarihi API biçimine (GG-AA-YYYY) çevirir.
 */
export function inputDateToApi(inputDate: string): string {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(inputDate);
    if (!match) return inputDate;
    const [, year, month, day] = match;
    return `${day}-${month}-${year}`;
}

/**
 * GG-AA-YYYY veya YYYY-AA-GG tarihini Türkçe okunabilir biçimde gösterir.
 */
export function formatDate(date: string): string {
    const isoDate = apiDateToInput(date);
    const parsed = new Date(`${isoDate}T00:00:00`);
    if (Number.isNaN(parsed.getTime())) return date;
    return parsed.toLocaleDateString("tr-TR", {
        day: "numeric",
        month: "long",
        year: "numeric",
    });
}
