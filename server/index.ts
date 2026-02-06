import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import ip from 'ip';
import { db } from './db';

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
    cors: {
        origin: "*", // LAN access
        methods: ["GET", "POST"]
    }
});

let currentSessionCode: string | null = null;

// Generate a random 6-digit code
function generateCode() {
    return Math.floor(100000 + Math.random() * 900000).toString();
}

io.on('connection', (socket) => {
    console.log('Client connected:', socket.id);

    socket.on('join-session', ({ code, name }) => {
        if (currentSessionCode && code === currentSessionCode) {
            socket.join('session-room');

            // Store student
            try {
                const stmt = db.prepare('INSERT INTO students (session_id, socket_id, name) VALUES ((SELECT id FROM sessions WHERE code = ? AND is_active = 1), ?, ?)');
                stmt.run(code, socket.id, name || 'Student');

                socket.emit('session-joined', { success: true });
                // Notify professor
                io.to('professor-room').emit('student-joined', { id: socket.id, name });
            } catch (e) {
                console.error("Join error", e);
            }
        } else {
            socket.emit('session-error', { message: 'Invalid code' });
        }
    });

    socket.on('professor-identify', () => {
        socket.join('professor-room');
        if (!currentSessionCode) {
            currentSessionCode = generateCode();
            // Create session in DB
            db.prepare('INSERT INTO sessions (code) VALUES (?)').run(currentSessionCode);
        }
        socket.emit('session-created', { code: currentSessionCode, ip: ip.address() });
    });

    // Screen share signaling
    socket.on('offer', (payload) => {
        socket.to(payload.target).emit('offer', payload);
    });

    socket.on('answer', (payload) => {
        socket.to(payload.target).emit('answer', payload);
    });

    socket.on('ice-candidate', (payload) => {
        socket.to(payload.target).emit('ice-candidate', payload);
    });

    // Focus tracking
    socket.on('student-focus-change', ({ focused }) => {
        // Update DB
        db.prepare('UPDATE students SET is_focused = ? WHERE socket_id = ?').run(focused ? 1 : 0, socket.id);
        io.to('professor-room').emit('student-focus-update', { id: socket.id, focused });
    });

    socket.on('disconnect', () => {
        console.log('Client disconnected:', socket.id);
        db.prepare('UPDATE students SET is_focused = 0 WHERE socket_id = ?').run(socket.id); // Or remove
        io.to('professor-room').emit('student-disconnected', { id: socket.id });
    });
});

export function startServer(port = 3000) {
    httpServer.listen(port, '0.0.0.0', () => {
        console.log(`Server running on http://0.0.0.0:${port}`);
        console.log(`Local IP: ${ip.address()}`);
    });
    return { io, app, httpServer };
}
