
-- MediSync Demo Appointment Availability
-- Local demo database only

INSERT INTO slots (
    doctor_id,
    starts_at,
    ends_at
)
SELECT
    d.user_id,

    (
        (NOW() AT TIME ZONE 'Asia/Kolkata')::date
        + days.day_offset
        + times.slot_time
    ) AT TIME ZONE 'Asia/Kolkata',

    (
        (NOW() AT TIME ZONE 'Asia/Kolkata')::date
        + days.day_offset
        + times.slot_time
        + INTERVAL '30 minutes'
    ) AT TIME ZONE 'Asia/Kolkata'

FROM doctors d
JOIN users u ON u.id = d.user_id

CROSS JOIN generate_series(1, 7)
    AS days(day_offset)

CROSS JOIN (
    VALUES
        (TIME '10:00'),
        (TIME '10:30'),
        (TIME '11:00'),
        (TIME '11:30'),
        (TIME '12:00'),
        (TIME '12:30'),
        (TIME '16:00'),
        (TIME '16:30'),
        (TIME '17:00'),
        (TIME '17:30')
) AS times(slot_time)

WHERE u.name = 'Demo Doctor'
   OR u.email IN (
       'cardiology@medisync.test',
       'dermatology@medisync.test',
       'orthopedics@medisync.test',
       'pediatrics@medisync.test'
   )

ON CONFLICT (doctor_id, starts_at)
DO NOTHING;
