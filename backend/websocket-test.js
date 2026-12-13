
const { Client } = require('@stomp/stompjs');
const WebSocket = require('ws');

const token = 'eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJyYXp2YW4udGVzdEBzY2hpcm8ucm8iLCJ1c2VySWQiOjIsIm5hbWUiOiJSYXp2YW4gVGVzdCIsInJvbGUiOiJVU0VSIiwiaWF0IjoxNzk2MjAzODAxLCJleHAiOjE3OTYyOTAyMDF9.Do2dVHHjkyqJnE_oXgbjse1YJe737R6uutgUgO-5Ztg';

const client = new Client({
    webSocketFactory: () => new WebSocket(
        'ws://localhost:8080/ws',
        {
            headers: {
                Authorization: `Bearer ${token}`
            }
        }
    ),

    connectHeaders: {
        Authorization: `Bearer ${token}`
    },

    debug: (message) => console.log(message),

    reconnectDelay: 0,

    onConnect: () => {
        console.log('\nSTOMP CONNECTED!');
        console.log('Abonare la /topic/status-updates...\n');

        client.subscribe('/topic/status-updates', (message) => {
            console.log('NOTIFICARE PRIMITA:');
            console.log(JSON.parse(message.body));
        });
    },

    onStompError: (frame) => {
        console.error('Eroare STOMP:', frame.headers['message']);
        console.error(frame.body);
    },

    onWebSocketError: (error) => {
        console.error('Eroare WebSocket:', error);
    },

    onWebSocketClose: () => {
        console.log('Conexiunea WebSocket s-a inchis.');
    }
});

client.activate();
