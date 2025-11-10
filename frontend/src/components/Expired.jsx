export default function expired(event){
    const dateStr = event.datum || "1960-01-01";
    const timeStr = event.vrijeme || "00:00:00";

    const [y, m, d] = dateStr.split("-").map(Number);
    const [hh, mm, ss] = timeStr.split(":").map(Number);

    const eventDate = new Date(y, m - 1, d, hh, mm, ss);
    const now = new Date();

    if (eventDate.getTime() < now.getTime()){
        return true;
    }
    return false;
}