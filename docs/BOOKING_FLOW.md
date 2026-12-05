# Consultation Booking Modal Guide (`src/components/doctors/booking`)

This guide documents the **Book Appointment Modal** UI (`<BookAppointmentModal />`), which lets patients choose between **In-Clinic Queue Token Consultation** and **1-on-1 Video Consultation** across mobile, tablet, and desktop screens.

---

## 1. Where the Modal Opens (Entry Points)

| Screen / Component | File | Trigger Action |
| --- | --- | --- |
| **Find Doctors Card** | [`src/app/(tabs)/doctors.tsx`](../src/app/(tabs)/doctors.tsx) -> [`DoctorCard.tsx`](../src/components/doctors/DoctorCard.tsx) | Tapping **Book Appointment** on any doctor card opens `<BookAppointmentModal />` directly for that doctor. |
| **Doctor Details Booking Card** | [`src/app/doctors/[id].tsx`](../src/app/doctors/[id].tsx) -> [`ProfileBookingCard.tsx`](../src/components/doctors/detail/ProfileBookingCard.tsx) | Tapping **Book Appointment** opens `<BookAppointmentModal />` pre-filled with the selected mode (`IN_CLINIC` / `VIDEO`), clinic, and day. |
| **Doctor Details Sticky Mobile Bar** | [`src/app/doctors/[id].tsx`](../src/app/doctors/[id].tsx) | Tapping the bottom sticky **Book Appointment** CTA on phones/tablets opens `<BookAppointmentModal />`. |

---

## 2. Two Consultation Options Inside the Modal

### Option 1: In-Clinic Consultation (Queue Token System)
- **Goal:** Patient books a clinic queue token and sees their exact token number plus **how many patients are ahead of their turn**.
- **UI Components ([`InClinicTokenForm.tsx`](../src/components/doctors/booking/InClinicTokenForm.tsx)):**
  - **Clinic Queue Token Preview Banner:** Displays **Your Token (`#T-16`)**, **People Ahead (`4 people`)**, **Currently Serving (`#T-11`)**, and **Estimated Wait (`~28 mins`)**.
  - **Select Clinic:** Radio list of the doctor's active clinic locations.
  - **Select Visit Day:** `Today`, `Tomorrow`, `Day After`.
  - **Preferred OPD Session:** `Morning OPD`, `Afternoon OPD`, `Evening OPD`.
- **Confirmation Pass ([`BookingConfirmationView.tsx`](../src/components/doctors/booking/BookingConfirmationView.tsx)):**
  - Displays the reserved **Clinic Token Number (`#T-16`)**, exact people-ahead badge (`4 people ahead of your number`), clinic details, OPD session, and booking reference (`TKN-...`).

### Option 2: Video Consultation (Online Video Call)
- **Goal:** Patient schedules a 1-on-1 HD video call with the doctor from home and receives a digital prescription.
- **UI Components ([`VideoConsultationForm.tsx`](../src/components/doctors/booking/VideoConsultationForm.tsx)):**
  - **1-on-1 Video Call Overview Banner:** Highlights call duration, instant video link, digital prescription, and privacy.
  - **Select Consultation Date:** `Today`, `Tomorrow`, `Day After`.
  - **Select Video Call Slot:** Responsive 3-column time-slot grid (`10:30 AM`, `11:15 AM`, `12:00 PM`, `04:30 PM`, `06:00 PM`, `07:30 PM`).
- **Confirmation Pass ([`BookingConfirmationView.tsx`](../src/components/doctors/booking/BookingConfirmationView.tsx)):**
  - Displays scheduled date & time slot, call duration, booking reference (`VID-...`), and notice that **Join Video Call** activates 5 minutes before the scheduled time.

---

## 3. Modular File Structure

```text
src/components/doctors/booking/
├── booking.types.ts              # Types, `toBookingDoctorTarget()` adapter, and preview queue helpers
├── ConsultationModeSelector.tsx  # 2 selectable cards: In-Clinic Token vs Video Consultation
├── InClinicTokenForm.tsx         # Live queue metrics, clinic picker, visit day & OPD session
├── VideoConsultationForm.tsx     # Video call info, date picker & time-slot grid
├── BookingConfirmationView.tsx   # Reserved Token Ticket / Video Call Scheduled pass
├── BookAppointmentModal.tsx      # Responsive bottom-sheet (mobile) / centered dialog (tablet & desktop)
└── index.ts                      # Clean barrel exports
```

---

## 4. Responsive Layout Behavior

- **Mobile (`< 768dp`):** Slide-up **bottom sheet** (`maxHeight: 92%`) with drag handle, scrollable body, and safe-area sticky bottom CTA bar showing the fee + primary booking button.
- **Tablet & Desktop (`>= 768dp`):** Centered **dialog card** (`maxWidth: 620`, `maxHeight: 90%`) with side-by-side 2-column consultation option cards.

---

## 5. Upcoming Backend API Integration Points

When the Booking / Queue Token / Video Consultation backend endpoints are ready:
1. Create `src/services/appointments/appointments.api.ts` calling `apiCall` (never raw `axios`).
2. Create `src/store/slices/appointments/` (`slice`, `thunks`, `selectors`).
3. Replace `getPreviewQueueMetrics(...)` in [`BookAppointmentModal.tsx`](../src/components/doctors/booking/BookAppointmentModal.tsx) with live queue token status from Redux, and dispatch `createClinicTokenBooking` / `createVideoBooking` inside `handleConfirmBooking()`.
