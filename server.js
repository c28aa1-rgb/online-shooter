const http = require("http");
const path = require("path");
const fs = require("fs");
const { WebSocketServer } = require("ws");

const PORT = process.env.PORT || 3000;
const TICK_RATE = 60;
const DT = 1 / TICK_RATE;

const WORLDS = {
  ffa: { width: 2200, height: 1400 },
  goalrush: { width: 2600, height: 1500 },
};

const PLAYER_SPEED = 260;
const PLAYER_RADIUS = 18;
const PLAYER_HP = 100;
const BULLET_SPEED = 680;
const BULLET_RADIUS = 5;
const BULLET_DAMAGE = 25;
const BULLET_COOLDOWN = 0.2;
const RESPAWN_SECONDS = 2;
const TEAM_MAX = 5;
const GOALS_TO_WIN = 2;
const BALL_RADIUS = 16;

const rooms = new Map();
const clients = new Map();

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function rand(min, max) {
  return min + Math.random() * (max - min);
}

function getWorld(mode) {
  return WORLDS[mode] || WORLDS.ffa;
}

function randomSpawn(mode = "ffa") {
  const world = getWorld(mode);
  return {
    x: rand(80, world.width - 80),
    y: rand(80, world.height - 80),
  };
}

function teamSpawn(room, team) {
  const world = getWorld(room.mode);
  const midY = world.height / 2;
  if (team === "red") {
    return { x: rand(140, world.width * 0.32), y: rand(midY - 220, midY + 220) };
  }
  return { x: rand(world.width * 0.68, world.width - 140), y: rand(midY - 220, midY + 220) };
}

function getRoomCodeFromReq(req) {
  const full = new URL(req.url, `http://${req.headers.host}`);
  let room = (full.searchParams.get("room") || "lobby").trim().toLowerCase();
  room = room.replace(/[^a-z0-9_-]/g, "");
  if (!room) room = "lobby";
  return room.slice(0, 20);
}

function createGoalRushState() {
  return {
    scores: { red: 0, blue: 0 },
    matchActive: false,
    winner: "",
    ball: {
      x: WORLDS.goalrush.width / 2,
      y: WORLDS.goalrush.height / 2,
      vx: 0,
      vy: 0,
    },
    goals: {
      depth: 58,
      height: 280,
    },
  };
}

function getOrCreateRoom(code) {
  if (!rooms.has(code)) {
    rooms.set(code, {
      code,
      mode: "ffa",
      players: new Map(),
      bullets: [],
      killFeed: [],
      goalRush: createGoalRushState(),
    });
  }
  return rooms.get(code);
}

function pushKill(room, killerName, victimName) {
  room.killFeed.push({
    msg: `${killerName} tagged ${victimName}`,
    ttl: 4,
  });
  if (room.killFeed.length > 8) room.killFeed.shift();
}

function pushRoomToast(room, text) {
  broadcastRoom(room, { type: "toast", text });
}

function spawnPlayer(id, name, mode = "ffa") {
  const pos = randomSpawn(mode);
  return {
    id,
    name,
    x: pos.x,
    y: pos.y,
    angle: 0,
    hp: PLAYER_HP,
    alive: mode === "ffa",
    inLobby: mode !== "ffa",
    ready: false,
    team: "",
    weapon: "AR",
    character: "Vantage",
    secondary: "Pistol",
    respawnAt: 0,
    score: 0,
    deaths: 0,
    fireCooldown: 0,
    moveX: 0,
    moveY: 0,
    input: {
      up: false,
      down: false,
      left: false,
      right: false,
      shoot: false,
      angle: 0,
    },
  };
}

function resetPlayer(player, room) {
  const pos = room.mode === "goalrush" ? teamSpawn(room, player.team || "red") : randomSpawn(room.mode);
  player.x = pos.x;
  player.y = pos.y;
  player.hp = PLAYER_HP;
  player.alive = true;
  player.inLobby = false;
  player.fireCooldown = 0;
}

function clearBall(room) {
  if (room.mode !== "goalrush") return;
  room.goalRush.ball.x = WORLDS.goalrush.width / 2;
  room.goalRush.ball.y = WORLDS.goalrush.height / 2;
  room.goalRush.ball.vx = 0;
  room.goalRush.ball.vy = 0;
}

function teamCounts(room) {
  let red = 0;
  let blue = 0;
  for (const p of room.players.values()) {
    if (p.team === "red") red += 1;
    if (p.team === "blue") blue += 1;
  }
  return { red, blue };
}

function canJoinTeam(room, team, playerId) {
  const counts = teamCounts(room);
  const player = room.players.get(playerId);
  const current = player?.team || "";
  if (current === team) return true;

  if (team === "red") {
    const used = counts.red - (current === "red" ? 1 : 0);
    return used < TEAM_MAX;
  }

  if (team === "blue") {
    const used = counts.blue - (current === "blue" ? 1 : 0);
    return used < TEAM_MAX;
  }

  return false;
}

function assignTeam(room, player, team) {
  if (team !== "red" && team !== "blue") return false;
  if (!canJoinTeam(room, team, player.id)) return false;
  player.team = team;
  return true;
}

function everyoneReadyForGoalRush(room) {
  if (room.players.size < 2) return false;

  let redCount = 0;
  let blueCount = 0;
  for (const p of room.players.values()) {
    if (p.team === "red") redCount += 1;
    if (p.team === "blue") blueCount += 1;
    if (!p.ready || !p.team) return false;
  }

  return redCount > 0 && blueCount > 0;
}

function startGoalRushMatch(room) {
  room.goalRush.matchActive = true;
  room.goalRush.winner = "";
  room.goalRush.scores.red = 0;
  room.goalRush.scores.blue = 0;
  clearBall(room);

  for (const p of room.players.values()) {
    p.ready = false;
    if (p.team) resetPlayer(p, room);
  }

  pushRoomToast(room, "Goal Rush started. First to 2 goals wins.");
}

function scoreGoal(room, team) {
  if (room.mode !== "goalrush") return;

  room.goalRush.scores[team] += 1;
  const red = room.goalRush.scores.red;
  const blue = room.goalRush.scores.blue;

  pushRoomToast(room, `${team.toUpperCase()} scored! (${red}-${blue})`);

  if (room.goalRush.scores[team] >= GOALS_TO_WIN) {
    room.goalRush.matchActive = false;
    room.goalRush.winner = team;
    pushRoomToast(room, `${team.toUpperCase()} wins ${GOALS_TO_WIN}-${Math.min(red, blue)}!`);

    for (const p of room.players.values()) {
      p.alive = false;
      p.inLobby = true;
      p.ready = false;
    }
    clearBall(room);
    return;
  }

  clearBall(room);
  for (const p of room.players.values()) {
    if (p.team) resetPlayer(p, room);
  }
}

function sendPlayerToSetup(player) {
  player.alive = false;
  player.inLobby = true;
  player.ready = false;
  player.hp = PLAYER_HP;
  player.fireCooldown = 0;
}

function serializeRoomState(room) {
  const world = getWorld(room.mode);
  const counts = teamCounts(room);

  return {
    type: "state",
    world,
    mode: room.mode,
    teamMax: TEAM_MAX,
    teams: counts,
    goalRush: {
      ...room.goalRush,
      goalsToWin: GOALS_TO_WIN,
    },
    players: Array.from(room.players.values()).map((p) => ({
      id: p.id,
      name: p.name,
      x: p.x,
      y: p.y,
      angle: p.angle,
      hp: p.hp,
      alive: p.alive,
      score: p.score,
      deaths: p.deaths,
      team: p.team,
      ready: p.ready,
      inLobby: p.inLobby,
      weapon: p.weapon,
      character: p.character,
      secondary: p.secondary,
    })),
    bullets: room.bullets.map((b) => ({ x: b.x, y: b.y })),
    killFeed: room.killFeed.map((k) => k.msg),
  };
}

function updatePlayersAndBullets(room, dt) {
  const world = getWorld(room.mode);

  for (const player of room.players.values()) {
    if (!player.alive) {
      if (room.mode === "ffa" && Date.now() >= player.respawnAt) {
        resetPlayer(player, room);
      }
      continue;
    }

    let dx = 0;
    let dy = 0;
    if (player.input.up) dy -= 1;
    if (player.input.down) dy += 1;
    if (player.input.left) dx -= 1;
    if (player.input.right) dx += 1;

    player.moveX = 0;
    player.moveY = 0;

    if (dx !== 0 || dy !== 0) {
      const len = Math.hypot(dx, dy);
      dx /= len;
      dy /= len;
      player.moveX = dx;
      player.moveY = dy;
      player.x += dx * PLAYER_SPEED * dt;
      player.y += dy * PLAYER_SPEED * dt;
      player.x = clamp(player.x, PLAYER_RADIUS, world.width - PLAYER_RADIUS);
      player.y = clamp(player.y, PLAYER_RADIUS, world.height - PLAYER_RADIUS);
    }

    player.angle = Number.isFinite(player.input.angle) ? player.input.angle : player.angle;

    player.fireCooldown = Math.max(0, player.fireCooldown - dt);
    if (player.input.shoot && player.fireCooldown <= 0) {
      const vx = Math.cos(player.angle) * BULLET_SPEED;
      const vy = Math.sin(player.angle) * BULLET_SPEED;
      room.bullets.push({
        ownerId: player.id,
        x: player.x + Math.cos(player.angle) * (PLAYER_RADIUS + 2),
        y: player.y + Math.sin(player.angle) * (PLAYER_RADIUS + 2),
        vx,
        vy,
        life: 1.3,
      });
      player.fireCooldown = BULLET_COOLDOWN;
    }
  }

  for (const bullet of room.bullets) {
    bullet.x += bullet.vx * dt;
    bullet.y += bullet.vy * dt;
    bullet.life -= dt;
  }

  const survivors = [];
  for (const bullet of room.bullets) {
    if (bullet.life <= 0) continue;
    if (bullet.x < -20 || bullet.x > world.width + 20 || bullet.y < -20 || bullet.y > world.height + 20) continue;

    let hit = false;
    const owner = room.players.get(bullet.ownerId);
    for (const target of room.players.values()) {
      if (!target.alive || target.id === bullet.ownerId) continue;

      if (room.mode === "goalrush" && owner && target.team && owner.team && target.team === owner.team) {
        continue;
      }

      const dist = Math.hypot(target.x - bullet.x, target.y - bullet.y);
      if (dist <= PLAYER_RADIUS + BULLET_RADIUS) {
        target.hp = Math.max(0, target.hp - BULLET_DAMAGE);
        hit = true;

        if (target.hp <= 0) {
          target.deaths += 1;
          const killer = room.players.get(bullet.ownerId);
          if (killer) {
            killer.score += 1;
            pushKill(room, killer.name, target.name);
          }

          if (room.mode === "goalrush") {
            sendPlayerToSetup(target);
            pushRoomToast(room, `${target.name} was sent to setup.`);
          } else {
            target.alive = false;
            target.respawnAt = Date.now() + RESPAWN_SECONDS * 1000;
          }
        }
        break;
      }
    }

    if (!hit) survivors.push(bullet);
  }
  room.bullets = survivors;
}

function updateGoalRushBall(room, dt) {
  if (room.mode !== "goalrush") return;
  if (!room.goalRush.matchActive) return;

  const world = WORLDS.goalrush;
  const ball = room.goalRush.ball;
  const goal = room.goalRush.goals;

  for (const p of room.players.values()) {
    if (!p.alive) continue;
    const dx = ball.x - p.x;
    const dy = ball.y - p.y;
    const d = Math.hypot(dx, dy);
    const minDist = PLAYER_RADIUS + BALL_RADIUS;

    if (d > 0 && d < minDist + 4) {
      const nx = dx / d;
      const ny = dy / d;
      const pushSpeed = 330 + Math.hypot(p.moveX, p.moveY) * 220;
      ball.vx += nx * pushSpeed * dt;
      ball.vy += ny * pushSpeed * dt;
      ball.vx += p.moveX * 18;
      ball.vy += p.moveY * 18;

      const overlap = minDist - d;
      if (overlap > 0) {
        ball.x += nx * overlap;
        ball.y += ny * overlap;
      }
    }
  }

  ball.x += ball.vx * dt;
  ball.y += ball.vy * dt;
  ball.vx *= 0.988;
  ball.vy *= 0.988;

  const goalTop = world.height / 2 - goal.height / 2;
  const goalBottom = world.height / 2 + goal.height / 2;
  const inGoalY = ball.y >= goalTop && ball.y <= goalBottom;

  if (inGoalY && ball.x - BALL_RADIUS <= 0) {
    scoreGoal(room, "blue");
    return;
  }
  if (inGoalY && ball.x + BALL_RADIUS >= world.width) {
    scoreGoal(room, "red");
    return;
  }

  if (ball.y - BALL_RADIUS < 0) {
    ball.y = BALL_RADIUS;
    ball.vy = Math.abs(ball.vy) * 0.88;
  }
  if (ball.y + BALL_RADIUS > world.height) {
    ball.y = world.height - BALL_RADIUS;
    ball.vy = -Math.abs(ball.vy) * 0.88;
  }

  if (!inGoalY) {
    if (ball.x - BALL_RADIUS < 0) {
      ball.x = BALL_RADIUS;
      ball.vx = Math.abs(ball.vx) * 0.88;
    }
    if (ball.x + BALL_RADIUS > world.width) {
      ball.x = world.width - BALL_RADIUS;
      ball.vx = -Math.abs(ball.vx) * 0.88;
    }
  }
}

function updateRoom(room, dt) {
  if (room.mode === "goalrush" && !room.goalRush.matchActive && everyoneReadyForGoalRush(room)) {
    startGoalRushMatch(room);
  }

  updatePlayersAndBullets(room, dt);
  updateGoalRushBall(room, dt);

  for (const k of room.killFeed) k.ttl -= dt;
  room.killFeed = room.killFeed.filter((k) => k.ttl > 0);
}

function broadcastRoom(room, payload) {
  const serialized = JSON.stringify(payload);
  for (const player of room.players.values()) {
    const ws = clients.get(player.id)?.ws;
    if (ws && ws.readyState === 1) ws.send(serialized);
  }
}

const server = http.createServer((req, res) => {
  const filePath = path.join(__dirname, "public", req.url === "/" ? "index.html" : req.url);
  if (!filePath.startsWith(path.join(__dirname, "public"))) {
    res.writeHead(403);
    res.end("Forbidden");
    return;
  }

  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404);
      res.end("Not found");
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    const mime = {
      ".html": "text/html; charset=utf-8",
      ".css": "text/css; charset=utf-8",
      ".js": "application/javascript; charset=utf-8",
      ".json": "application/json; charset=utf-8",
    }[ext] || "application/octet-stream";

    res.writeHead(200, { "Content-Type": mime });
    res.end(data);
  });
});

const wss = new WebSocketServer({ server });

wss.on("connection", (ws, req) => {
  const roomCode = getRoomCodeFromReq(req);
  const room = getOrCreateRoom(roomCode);
  const id = Math.random().toString(36).slice(2, 10);

  const state = { ws, roomCode, id };
  clients.set(id, state);

  ws.send(
    JSON.stringify({
      type: "welcome",
      id,
      roomCode,
    }),
  );

  ws.on("message", (raw) => {
    let msg;
    try {
      msg = JSON.parse(raw.toString());
    } catch {
      return;
    }

    if (msg.type === "join") {
      const name = String(msg.name || "Player").trim().slice(0, 20) || "Player";
      const requestedMode = String(msg.mode || "ffa").toLowerCase();
      if (room.players.size === 0) {
        room.mode = requestedMode === "goalrush" ? "goalrush" : "ffa";
      }

      const player = spawnPlayer(id, name, room.mode);
      player.weapon = String(msg.weapon || "AR").slice(0, 20);
      player.character = String(msg.character || "Vantage").slice(0, 20);
      player.secondary = String(msg.secondary || "Pistol").slice(0, 20);

      if (room.mode === "goalrush") {
        const preferredTeam = msg.team === "red" || msg.team === "blue" ? msg.team : "red";
        if (!assignTeam(room, player, preferredTeam)) {
          assignTeam(room, player, preferredTeam === "red" ? "blue" : "red");
        }
      }

      room.players.set(id, player);
      pushRoomToast(room, `${name} joined room ${roomCode}`);
      return;
    }

    if (msg.type === "setup") {
      const player = room.players.get(id);
      if (!player) return;

      if (typeof msg.name === "string") {
        player.name = msg.name.trim().slice(0, 20) || player.name;
      }
      if (typeof msg.weapon === "string") player.weapon = msg.weapon.slice(0, 20);
      if (typeof msg.character === "string") player.character = msg.character.slice(0, 20);
      if (typeof msg.secondary === "string") player.secondary = msg.secondary.slice(0, 20);

      if (room.mode === "goalrush" && typeof msg.team === "string") {
        const nextTeam = msg.team.toLowerCase();
        if (!assignTeam(room, player, nextTeam)) {
          pushRoomToast(room, `${nextTeam.toUpperCase()} is full (max ${TEAM_MAX}).`);
        }
      }
      return;
    }

    if (msg.type === "ready") {
      const player = room.players.get(id);
      if (!player) return;

      player.ready = !!msg.ready;

      if (room.mode === "goalrush" && room.goalRush.matchActive && player.ready && player.team && player.inLobby) {
        resetPlayer(player, room);
        player.ready = false;
        pushRoomToast(room, `${player.name} respawned.`);
      }
      return;
    }

    if (msg.type === "input") {
      const player = room.players.get(id);
      if (!player) return;
      player.input = {
        up: !!msg.up,
        down: !!msg.down,
        left: !!msg.left,
        right: !!msg.right,
        shoot: !!msg.shoot,
        angle: Number(msg.angle) || 0,
      };
    }
  });

  ws.on("close", () => {
    const leaving = room.players.get(id);
    if (leaving) {
      room.players.delete(id);
      pushRoomToast(room, `${leaving.name} left`);
    }
    clients.delete(id);

    if (room.players.size === 0 && room.bullets.length === 0) {
      rooms.delete(roomCode);
    }
  });
});

setInterval(() => {
  for (const room of rooms.values()) {
    updateRoom(room, DT);
    broadcastRoom(room, serializeRoomState(room));
  }
}, 1000 / TICK_RATE);

server.listen(PORT, () => {
  console.log(`Shooter server running on http://localhost:${PORT}`);
});
