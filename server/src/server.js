import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import http from "http";
import { Server } from "socket.io";

import { setupSocket }
from "./websocket/callHandler.js";

dotenv.config();

const app = express();

app.use(cors());

const server =
  http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173"
  }
});

setupSocket(io);

server.listen(
  process.env.PORT,
  () => {
    console.log(
      "Server Running"
    );
  }
);