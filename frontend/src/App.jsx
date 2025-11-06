import { useEffect, useState, useRef } from "react";
import FullCalendar from "@fullcalendar/react";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin from "@fullcalendar/interaction";
import trLocale from "@fullcalendar/core/locales/tr";
import "./App.css";

function formatTime(date) {
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

export default function App() {
  const [events, setEvents] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const calendarRef = useRef(null);

  // Sabit DOLU randevular (3 ve 5 Kasım)
  const existingAppointments = [
    {
      start: new Date("2025-11-03T10:00:00"),
      end: new Date("2025-11-03T11:00:00"),
      title: "DOLU",
      backgroundColor: "#274472", // navy blue
      display: "block",
    },
    {
      start: new Date("2025-11-05T14:00:00"),
      end: new Date("2025-11-05T15:00:00"),
      title: "DOLU",
      backgroundColor: "#274472",
      display: "block",
    },
  ];

  // Başlangıçta mevcut randevuları ekle
  useEffect(() => {
    setEvents(existingAppointments);
  }, []);

  // Türkiye saati hafta sonu kontrolü
  const getTurkeyDay = () => {
    const now = new Date();
    const trDate = new Date(
      now.toLocaleString("en-US", { timeZone: "Europe/Istanbul" })
    );
    return trDate.getDay();
  };
  const isWeekend = [0, 6].includes(getTurkeyDay());

  const handleSelect = (info) => {
    const now = new Date();
    const start = new Date(info.start);
    const day = start.getDay();

    // Doluluk veya geçersiz saat kontrolü
    const isOverlapping = events.some(
      (evt) =>
        (start >= evt.start && start < evt.end) ||
        (info.end > evt.start && info.end <= evt.end) ||
        (start <= evt.start && info.end >= evt.end)
    );

    if (day === 0 || day === 6 || start < now || isOverlapping) return;

    setSelectedSlot({ start: info.start, end: info.end });
  };

  const handleSaveAppointment = () => {
    if (!selectedSlot) return;

    const newAppointment = {
      start: new Date(selectedSlot.start),
      end: new Date(selectedSlot.end),
      title: `${formatTime(selectedSlot.start)} - ${formatTime(selectedSlot.end)}`,
      backgroundColor: "#274472", // DOLU rengi
      display: "block",
    };

    setEvents((prev) => [...prev, newAppointment]);
    setSelectedSlot(null);
    alert("Randevu başarıyla alındı!");
  };

  const handleGoToToday = () => {
    const calendarApi = calendarRef.current?.getApi();
    calendarApi?.today();
  };

  // Takvim için event listesi: mevcut + geçici seçilen slot
  const calendarEvents = [
    ...events,
    ...(selectedSlot
      ? [
          {
            start: selectedSlot.start,
            end: selectedSlot.end,
            title: `${formatTime(selectedSlot.start)} - ${formatTime(selectedSlot.end)}`,
            backgroundColor: "#4a90e2", // geçici seçilen randevu rengi
            display: "block",
          },
        ]
      : []),
  ];

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center py-6 relative">
      <div className="flex justify-between items-center w-4/5 max-w-7xl mb-4">
        <h1 className="text-3xl font-semibold text-blue-600">Randevu Takvimi</h1>
        {!isWeekend && (
          <button
            onClick={handleGoToToday}
            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg shadow-md transition"
          >
            Bugün
          </button>
        )}
      </div>

      <div className="bg-white shadow-lg rounded-2xl p-4 w-4/5 max-w-7xl">
        <FullCalendar
          ref={calendarRef}
          plugins={[timeGridPlugin, interactionPlugin]}
          initialView="timeGridWeek"
          slotMinTime="08:00:00"
          slotMaxTime="17:00:00"
          slotDuration="01:00:00"
          allDaySlot={false}
          selectable={true}
          themeSystem="standard"
          selectMirror={false} // <-- artık ilk tıklamada saat görünüyor
          select={handleSelect}
          nowIndicator={true}
          selectAllow={(selectInfo) => {
            const start = selectInfo.start;
            const end = selectInfo.end;
            const startDay = start.getDay();
            const endDay = end.getDay();

            if (startDay === 0 || startDay === 6) return false;
            if (endDay === 0 || endDay === 6) return false;
            if (start.toDateString() !== end.toDateString()) return false;
            if (start < new Date()) return false;

            for (let evt of events) {
              if (
                (start >= evt.start && start < evt.end) ||
                (end > evt.start && end <= evt.end) ||
                (start <= evt.start && end >= evt.end)
              )
                return false;
            }
            return true;
          }}
          dayCellClassNames={(arg) => {
            const today = new Date();
            const isWeekend = arg.date.getDay() === 0 || arg.date.getDay() === 6;
            const isPastDay = arg.date < new Date(today.setHours(0, 0, 0, 0));
            if (isWeekend) return 'fc-weekend-disabled';
            if (isPastDay) return 'fc-past-day';
            return '';
          }}
          events={calendarEvents}
          expandRows={true}
          height="80vh"
          hiddenDays={[]}
          locale={trLocale}
          slotLabelFormat={{ hour: "2-digit", minute: "2-digit", hour12: false }}
          dayHeaderFormat={{ weekday: "short", month: "numeric", day: "numeric" }}
          eventContent={(arg) => {
            return (
              <div
                style={{
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  color: "#fff",
                  fontWeight: "600",
                  fontSize: "0.8rem",
                  height: "100%",
                }}
              >
                {arg.event.title}
              </div>
            );
          }}
        />
      </div>

      {selectedSlot && (
        <button
          onClick={handleSaveAppointment}
          className="fixed bottom-6 right-6 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-xl shadow-xl transition"
        >
          Randevu Al ({formatTime(selectedSlot.start)} - {formatTime(selectedSlot.end)})
        </button>
      )}
    </div>
  );
}
