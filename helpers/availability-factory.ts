
import { APIRequestContext } from '@playwright/test';
import { randomInt } from 'node:crypto';
import { addDays } from './booking-factory';

interface AvailableRoom {
    roomid: number;
    roomName: string;
    roomPrice: number;
    type: string;
}

interface AvailabilityResponse {
    rooms: AvailableRoom[];
}

interface BookingInterval {
    start: string;
    end: string;
}

export interface AvailableBooking {
    room: AvailableRoom;
    checkin: string;
    checkout: string;
}

export async function findAvailableRoom(
    request: APIRequestContext,
    nights = 1,
    maxAttempts = 10
): Promise<AvailableBooking> {
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
        const checkin = addDays(
            new Date().toISOString().slice(0, 10),
            randomInt(30, 365)
        );

        const checkout = addDays(checkin, nights);

        const response = await request.get('/ui-api/room', {
            params: { checkin, checkout },
        });

        if (!response.ok()) {
            throw new Error(
                `Ошибка поиска номеров: HTTP ${response.status()}`
            );
        }

        const body: AvailabilityResponse = await response.json();
        const rooms = [...body.rooms];

        while (rooms.length > 0) {
            const [room] = rooms.splice(
                randomInt(0, rooms.length),
                1
            );

            const reportResponse = await request.get(
                `/ui-api/report/room/${room.roomid}`
            );

            if (!reportResponse.ok()) {
                throw new Error(
                    `Ошибка получения отчёта номера ${room.roomid}: ` +
                    `HTTP ${reportResponse.status()}`
                );
            }

            const report = await reportResponse.json();

            const intervals: BookingInterval[] = Array.isArray(report)
                ? report
                : report.value;

            if (!Array.isArray(intervals)) {
                throw new Error('Неожиданный формат отчёта по номеру');
            }

            // BUG-009: поиск может возвращать занятые номера.
            // Дополнительно проверяем пересечение интервалов.
            const hasOverlap = intervals.some(
                interval =>
                    checkin < interval.end &&
                    checkout > interval.start
            );

            if (hasOverlap) {
                continue;
            }

            console.log(
                `Найдена свободная комната: ${room.type}, ID: ${room.roomid}`
            );
            console.log(`Даты: ${checkin} - ${checkout}`);

            return { room, checkin, checkout };
        }

        console.log(
            `Попытка ${attempt}/${maxAttempts}: свободных комнат нет`
        );
    }

    throw new Error(
        `Не удалось найти свободную комнату за ${maxAttempts} попыток`
    );
}
