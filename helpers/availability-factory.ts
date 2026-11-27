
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

export interface AvailableBooking {
    room: AvailableRoom;
    checkin: string;
    checkout: string;
}

export async function findAvailableRoom(
    request: APIRequestContext,
    maxAttempts = 10
): Promise<AvailableBooking> {
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
        // Случайная дата заезда от 30 до 365 дней вперед
        const checkin = addDays(
            new Date().toISOString().slice(0, 10),
            randomInt(30, 365)
        );

        // Продолжительность проживания - одна ночь
        const checkout = addDays(checkin, 1);

        const response = await request.get('/ui-api/room', {
            params: {
                checkin,
                checkout,
            },
        });

        if (!response.ok()) {
            throw new Error(
                `Ошибка проверки доступности: HTTP ${response.status()}`
            );
        }

        const body: AvailabilityResponse = await response.json();

        if (body.rooms.length > 0) {
            const room = body.rooms[randomInt(0, body.rooms.length)];

            console.log(
                `Найдена свободная комната: ${room.type}, ID: ${room.roomid}`
            );
            console.log(`Даты: ${checkin} - ${checkout}`);

            return {
                room,
                checkin,
                checkout,
            };
        }

        console.log(
            `Попытка ${attempt}/${maxAttempts}: свободных комнат нет`
        );
    }

    throw new Error(
        `Не удалось найти свободную комнату за ${maxAttempts} попыток`
    );
}
