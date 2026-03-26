const express = require('express');
const app = express();
const http = require('http').createServer(app);
const io = require('socket.io')(http, {
    cors: { origin: "*" } // Critical: Allows your frontend to talk to Render
});

let activeServers = {};

io.on('connection', (socket) => {
    console.log(`User connected: ${socket.id}`);

    socket.emit('updateServerList', Object.values(activeServers));

    socket.on('createServer', (serverName) => {
        const serverId = Date.now().toString();
        activeServers[serverId] = {
            id: serverId,
            name: serverName,
            host: socket.id,
            players: 1,
            maxPlayers: 4
        };
        
        socket.join(serverId);
        console.log(`Server Created: ${serverName} by ${socket.id}`);
        
        io.emit('updateServerList', Object.values(activeServers));
        socket.emit('joinedServer', serverId);
    });

    socket.on('disconnect', () => {
        console.log(`User disconnected: ${socket.id}`);
        // If the host disconnects, you'd delete the server here
    });
});

const listener = http.listen(process.env.PORT || 3000, () => {
    console.log("Zombies Matchmaking Server is online!");
});
