const VERSION_LOCKED = false; //set false to unlock
const VERSION_LOCK_MESSAGE = "Version Old. Check to see if there is a newer version.";
let versionWarnUntil = 0;


const BASE_ROOM = new URLSearchParams(window.location.search).get("room") || "party1";
const URL_MODE = new URLSearchParams(window.location.search).get("mode") || "ffa";
const ROOM = BASE_ROOM
const PARTY_APPS = {
  ffa: "p5-shooter-ffa",
  goalrush: "p5-shooter-goalrush"
};

let selectedModeKey = URL_MODE;

function partyRoomForMode(modeKey) {
  return `${BASE_ROOM}-${modeKey}`;
}
function partyAppForMode(modeKey) {
  return PARTY_APPS[modeKey] || PARTY_APPS.ffa;
}

const GAME_VERSION = "Beta 0.5.1";
let versionP;
const PLAYER_R = 16;
const PLAYER_SPEED = 4;
const SUGGESTIONS_URL = "https://docs.google.com/forms/d/e/1FAIpQLSccFxi2V8Byvj27nLGFvDuRZsdJHeQyM5JEN9gWVraYQykuDA/viewform?usp=publish-editor";
let suggestionsBtn;
const BULLET_R = 4;
const WEAPONS = {
  shotgun: { label: "Shotgun", cooldown: 650, damage: 18, speed: 11, range: 320, pellets: 7, spread: 0.38, mag: 2, reloadMs: 1500 },
  smg: { label: "SMG", cooldown: 85, damage: 15, speed: 12, range: 760, pellets: 1, spread: 0.0, mag: 28, reloadMs: 1100 },
  ar: { label: "AR", cooldown: 150, damage: 25, speed: 16, range: 860, pellets: 1, spread: 0.03, mag: 12, reloadMs: 1300 },
  sniper: { label: "Sniper", cooldown: 900, damage: 100, speed: 22, range: 1300, pellets: 1, spread: 0.0, mag: 1, reloadMs: 2300 },
  pistol: { label: "Pistol", cooldown: 220, damage: 22, speed: 12, range: 720, pellets: 1, spread: 0.0, mag: 10, reloadMs: 1200 },
  raze_blaster: { label: "Raze Blaster", cooldown: 130, damage: 40, speed: 18, range: 900, pellets: 1, spread: 0.0, mag: 6, reloadMs: 0 },
  uzi: { label: "Uzi", cooldown: 70, damage: 9,  speed: 12,  range: 520,  pellets: 1,  spread: 0.02,  mag: 18,  reloadMs: 850},
  grenade_launcher: {  label: "Grenade Launcher",  cooldown: 420,  damage: 0, speed: 10,  range: 520, pellets: 1,  spread: 0.0,  mag: 1,  reloadMs: 1400},
  flamethrower: {  label: "Flamethrower",  cooldown: 70,  damage: 0,  speed: 10,  range: 420,  pellets: 1,  spread: 0.16,  mag: 62,  reloadMs: 2300},
  sawedoff: {label: "Sawed-Off Shotgun",  cooldown: 650,  damage: 18,  speed: 11,  range: 300,  pellets: 4,  spread: 0.34,  mag: 2,  reloadMs: 1500}
};
const GAME_MODES = {
  ffa: { label: "Free for All", map: "classic" },
  goalrush: { label: "Goal Rush", map: "goalrush" }
};

let modeLabelP, modeSelect, modeContinueBtn, backToModeBtn;
const URL_PARAMS = new URLSearchParams(window.location.search);
const BASE_ROOM = URL_PARAMS.get("room") || "party1";
const URL_MODE = URL_PARAMS.get("mode");
const HAS_MODE_PARAM = URL_PARAMS.has("mode");

let selectedModeKey = (URL_MODE === "goalrush") ? "goalrush" : "ffa";

// mode | start | dead | playing
let screenMode = "mode";
const REGEN_DELAY_MS = 7000;   // wait 7s after combat
const REGEN_PER_SEC = 14;      // hp per second
const GRENADE_COOLDOWN_MS = 6000;
const GRENADE_FUSE_MS = 900;
const GRENADE_SPEED = 7;
const GRENADE_RANGE = 260;
const GRENADE_BLAST_RADIUS = 110;
const GRENADE_DAMAGE = 80;
const VANTAGE_RING_MULT = 2.5;
const TEAM_MAX = 5;
const GOALS_TO_WIN = 2;
const GOAL_W = 80;
const GOAL_H = 260;
const BALL_R = 16;
const BALL_FRICTION = 0.985;
const BALL_PUSH = 0.9;
const WORLD_W = 2000;
const RAZE_LOCK_TURN_RATE = 0.14;      // radians per frame; higher = tighter curve
const RAZE_LOCK_MAX_RANGE = 1800;      // optional guard
const WORLD_H = 1300;
const ABILITY_CHARGE_MS_PER_DAMAGE = 120;     // 1 damage = 120ms cooldown refund
const ABILITY_CHARGE_MAX_PER_HIT_MS = 2500;   // cap per hit
const IRONCLAD_SHIELD_DURATION_MS = 10000;   // 10s
const IRONCLAD_SHIELD_COOLDOWN_MS = 53000;   //  53s
const ADS_SLOW_MULT = 0.35; // hold Shift = slower movement
const VIS_RAYS = 180;        // increase for smoother edges, lower for performance
const VIS_RADIUS = 520;
const VIS_DARK_ALPHA = 245;  // 255 = fully black outside vision
const RESPAWN_DELAY_MS = 5000;
const SPAWN_PROTECT_MS = 3000;
const MEDKIT_HEAL = 50;
const VANTAGE_RECON_COOLDOWN_MS = 45000; // changed from 45s to 30s
const PIERCE_ABILITY_DURATION_MS = 5000; // 5s
const PIERCE_ABILITY_COOLDOWN_MS = 38000; // 38s
const RAZE_ABILITY_COOLDOWN_MS = 53000; // 53s
const MEDKIT_RADIUS = 12;
const DESPAWN_DELAY_MS = 4000;
const MEDKIT_COUNT = 5;
const MEDKIT_SPAWN_MARGIN = 40;
const MEDKIT_MIN_SEP = 120;
const MEDKIT_SEED_SALT = "medkits-v1";
const FLAME_TICK_MS = 1.25;
const FLAME_DAMAGE = 5;
const FLAME_PARTICLE_R = 12;
const FLAME_PARTICLE_LIFE_MS = 720;
let teamSelect, teamLabelP;
let readyState = false;
let goalRush = {
  active: false,
  winner: "",
  scoreRed: 0,
  scoreBlue: 0,
  ball: { x: 0, y: 0, vx: 0, vy: 0 }
};

let flameTickMeByOwner = {};     // ownerPid -> last damage ms on me
let flameTickGuestsByPid = {};   // guestPid -> last damage ms from my flame
let statRealDeaths = 0;
let despawnRequestedAt = 0;
const AFK_KICK_MS = 60000;
const AFK_SPAWN_GRACE_MS = 4000;
let afkGraceUntil = 0;
let characterSelect, primarySelect, secondarySelect, spawnBtn;
let characterSelectLabelP, primarySelectLabelP, secondarySelectLabelP;
const VANTAGE_RECON_DURATION_MS = 10000;  // 10s
const MEDKIT_RESPAWN_MS = 45000; // long respawn (45s)
const FEED_TTL_MS = 7000; // medium delay
const CHARACTERS = {
  vantage: { name: "Vantage", color: "#6ee7ff" },
  ironclad: { name: "Ironclad", color: "#9ca3af" },
  raze: { name: "Raze", color: "#ff8a5b" },
  pierce: { name: "Pierce", color: "#c084fc" }
};
let lastInputAt = Date.now();
let selectedCharacterKey = "vantage";
let characterButtons = {};
let statShotsFired = 0;
let statShotsHit = 0;
let statCurrentStreak = 0;
let statBestStreak = 0;
let infoBtn, characterLabelP, weaponLabelP;
let medkits = [];              // fixed spawn points
let medkitState = {};          // id -> nextRespawnAt
let medkitEventSeen = {};      // "pid:eventId" -> true
let deathBursts = []; // {x,y,t}
let deathAt = 0;
let me, guests;
let lastCombatAt = 0;
let lastShotAt = 0;
let myBullets = [];
let guestBullets = [];
let shooterTrack = {};
let deathTrack = {};
let fogLayer;          // { text, t }
let seenKillEvents = {};     // key -> true
let centerNotif = "";        // "Eliminated X" / "Killed by X"
let centerNotifUntil = 0;
let commandEventSeen = {};
let lifeSeq = 0;
let despawnLifeSeq = 0;
let lastGrenadeAt = 0;
let myGrenades = [];
let guestGrenades = [];
let grenadeTrack = {};
let explosions = [];
let grenadeCharging = false;
let grenadeChargeStart = 0;
let remoteDeathBursts = [];
let deathFxTrack = {};
let razeLockPid = "";
let camX = WORLD_W / 2;
let camY = WORLD_H / 2;
let chatInput;
let chatActive = false;
let chatFeed = [];
let chatSeen = {};
const CHAT_MAX = 8;
const CAMERA_LERP = 0.18;
const GRENADE_MAX_CHARGE_MS = 700;
const GRENADE_MIN_THROW = 20;
const CORNER_KICK_MS = 5000;   // 5s
const CORNER_ZONE_W = 260;     // corner box width
const CORNER_ZONE_H = 170;     // corner box height
let cornerDangerStartAt = 0;
let nameInput, titleP, subP;
let weaponButtons = {};
let infoOpen = false;
let infoCloseBtn;
let obstacles = [];
let tabHeld = false;

function isVantageInvisibleToViewer(p, isMe) {
  if (!p) return false;
  if (p.character !== "vantage") return false;
  if (isMe) return false; // you always see yourself
  return isAbilityActiveForPlayer(p);
}

function getBulletDamageForCharge(b) {
  let dmg = b.damage || 10;
  if (b.weapon === "sniper") {
    const maxR = WEAPONS.sniper.range || 1300;
    const t = constrain((b.travel || 0) / maxR, 0, 1);
    if (t <= 0.5) dmg = round(lerp(50, 150, t / 0.5));
    else dmg = round(lerp(150, 300, (t - 0.5) / 0.5));
  }
  return max(1, round(dmg));
}

function applySelectedMode() {
  if (selectedModeKey === "goalrush") {
    buildObstaclesGoalRush();
    medkits = [];
    goalRush.active = false;
    goalRush.winner = "";
    goalRush.scoreRed = 0;
    goalRush.scoreBlue = 0;
    goalRush.ball.x = WORLD_W / 2;
    goalRush.ball.y = WORLD_H / 2;
    goalRush.ball.vx = 0;
    goalRush.ball.vy = 0;
  } else {
    buildObstaclesFFA();
    buildMedkits();
  }
}


function chargeAbilityFromDamage(dmg) {
  if (!me || !me.active || !me.alive) return;
  const now = millis();
  if ((me.abilityCooldownEnd || 0) <= now) return; // already ready

  const reduce = min(
    ABILITY_CHARGE_MAX_PER_HIT_MS,
    round(max(1, dmg) * ABILITY_CHARGE_MS_PER_DAMAGE)
  );

  me.abilityCooldownEnd = max(now, (me.abilityCooldownEnd || now) - reduce);
}

function isPierceActive() {
  return me && me.character === "pierce" && millis() < (me.abilityActiveUntil || 0);
}

function getGuestByPid(pid) {
  if (!pid) return null;
  for (const g of getLiveGuests({ aliveOnly: true })) {
    if (g && g.pid === pid) return g;
  }
  return null;
}

function roomForMode(modeKey) {
  return `${BASE_ROOM}-${modeKey || "ffa"}`;
}

function getRazeLockTarget() {
  if (!me || !me.razeUltActive || me.secondaryWeapon !== "raze_blaster") {
    razeLockPid = "";
    return null;
  }

  const t = getGuestByPid(razeLockPid);
  if (!t || !t.active || !t.alive) {
    razeLockPid = "";
    return null;
  }

  // keep lock even through walls/shadow
  const d = dist(me.x, me.y, t.x, t.y);
  if (d > RAZE_LOCK_MAX_RANGE) {
    razeLockPid = "";
    return null;
  }

  return t;
}

function setup() {
  createCanvas(windowWidth, windowHeight);

  if (typeof partyConnect !== "function") {
    console.error("p5.party not loaded");
    return;
  }

  // Mode-specific server channel
  partyConnect(
    "wss://demoserver.p5party.org",
    partyAppForMode(selectedModeKey),
    partyRoomForMode(selectedModeKey)
  );

  me = partyLoadMyShared({
    pid: "p" + floor(random(1e9)),
    x: 200, y: 200, a: 0,
    hp: 100, maxHp: 100,
    alive: false, active: false,
    deaths: 0, kills: 0,
    shotSeq: 0, shots: [],
    grenadeSeq: 0, grenades: [],
    weapon: "ar", name: "",
    character: "vantage",
    team: "red",
    ready: false,
    activeSlot: "primary",
    ammo: 0, maxAmmo: 0,
    secondaryWeapon: "pistol",
    secondaryAmmo: 10, secondaryMaxAmmo: 10,
    reloading: false, reloadStart: 0, reloadEnd: 0,
    secondaryReloading: false, secondaryReloadStart: 0, secondaryReloadEnd: 0,
    abilityCooldownEnd: 0, abilityActiveUntil: 0, abilityMsLeft: 0, abilityDurationMs: 0,
    spawnProtected: false, spawnProtectedUntil: 0, spawnProtectedMsLeft: 0,
    killedBy: "", deathSeq: 0, lastDeathWeapon: "",
    medkitEventSeq: 0, medkitEvents: [],
    cmdSeq: 0, cmdEvents: [],
    chatSeq: 0, chatEvents: [],
    chatBanned: false,
    grenadeCharge: 0, grenadeCooldownStart: 0, grenadeCooldownEnd: 0,
    razeUltActive: false,
    razePrevSecondaryWeapon: "pistol",
    razePrevSecondaryAmmo: 0,
    razePrevSecondaryMaxAmmo: 0,
    killEventSeq: 0, killEvents: [],
    deathFxSeq: 0, deathFx: [],
    lastSeen: 0
  });

  guests = partyLoadGuestShareds();

  if (selectedModeKey === "goalrush") {
    buildObstaclesGoalRush();
    medkits = [];
  } else {
    buildObstaclesFFA();
    buildMedkits();
  }

  fogLayer = createGraphics(WORLD_W, WORLD_H);

  titleP = createP("Battle Grid");
  titleP.style("color", "white");
  titleP.style("font-size", "48px");
  titleP.style("margin", "0");
  titleP.style("font-weight", "700");

  subP = createP("Select a mode to continue.");
  subP.style("color", "#d8e2f2");
  subP.style("margin", "10px 0 0 0");
  subP.style("font-size", "18px");

  versionP = createP(GAME_VERSION);
  versionP.style("color", "#9fb0cc");
  versionP.style("margin", "0");
  versionP.style("font-size", "13px");
  versionP.style("letter-spacing", "0.3px");

  characterLabelP = createP("Character");
  characterLabelP.style("color", "white");
  characterLabelP.style("margin", "0");
  characterLabelP.style("font-size", "15px");
  characterLabelP.style("font-weight", "600");

  primaryLabelP = createP("Primary");
  primaryLabelP.style("color", "white");
  primaryLabelP.style("margin", "0");
  primaryLabelP.style("font-size", "15px");
  primaryLabelP.style("font-weight", "600");

  secondaryLabelP = createP("Secondary");
  secondaryLabelP.style("color", "white");
  secondaryLabelP.style("margin", "0");
  secondaryLabelP.style("font-size", "15px");
  secondaryLabelP.style("font-weight", "600");

  teamLabelP = createP("Team");
  teamLabelP.style("color", "white");
  teamLabelP.style("margin", "0");
  teamLabelP.style("font-size", "15px");
  teamLabelP.style("font-weight", "600");

  modeLabelP = createP("Game Mode");
  modeLabelP.style("color", "white");
  modeLabelP.style("margin", "0");
  modeLabelP.style("font-size", "15px");
  modeLabelP.style("font-weight", "600");

  modeSelect = createSelect();
  modeSelect.option("Free for All", "ffa");
  modeSelect.option("Goal Rush", "goalrush");
  modeSelect.selected(selectedModeKey || "ffa");
  modeSelect.style("font-size", "18px");
  modeSelect.style("padding", "10px 12px");
  modeSelect.style("background", "#151d29");
  modeSelect.style("color", "#eaf2ff");
  modeSelect.style("border", "2px solid #5b677a");
  modeSelect.style("border-radius", "6px");

  modeContinueBtn = createButton("Continue");
  modeContinueBtn.style("font-size", "22px");
  modeContinueBtn.style("font-weight", "700");
  modeContinueBtn.style("padding", "12px 0");
  modeContinueBtn.style("background", "#ffd166");
  modeContinueBtn.style("color", "#121826");
  modeContinueBtn.style("border", "0");
  modeContinueBtn.style("border-radius", "8px");

  // FULL modeContinueBtn handler (mode-specific server switch)
  modeContinueBtn.mousePressed(() => {
    const nextMode = (modeSelect && modeSelect.value()) || "ffa";
    const u = new URL(window.location.href);
    u.searchParams.set("room", BASE_ROOM);
   u.searchParams.set("mode", nextMode);
    window.location.href = u.toString();
  });


  
  nameInput = createInput("Player" + floor(random(100, 999)));
  nameInput.attribute("maxlength", "16");
  nameInput.style("font-size", "28px");
  nameInput.style("padding", "8px 10px");

  const savedName = localStorage.getItem("shooter_player_name");
  if (savedName && savedName.trim().length > 0) {
    nameInput.value(savedName.trim().slice(0, 16));
  }

  characterSelect = createSelect();
  characterSelect.option("Vantage", "vantage");
  characterSelect.option("Ironclad", "ironclad");
  characterSelect.option("Raze", "raze");
  characterSelect.option("Pierce", "pierce");
  characterSelect.selected("vantage");

  primarySelect = createSelect();
  primarySelect.option("Shotgun", "shotgun");
  primarySelect.option("SMG", "smg");
  primarySelect.option("AR", "ar");
  primarySelect.option("Flamethrower", "flamethrower");
  primarySelect.option("Sniper", "sniper");
  primarySelect.selected("ar");

  secondarySelect = createSelect();
  secondarySelect.option("Pistol", "pistol");
  secondarySelect.option("Uzi", "uzi");
  secondarySelect.option("Grenade Launcher", "grenade_launcher");
  secondarySelect.option("Sawed-Off Shotgun", "sawedoff");
  secondarySelect.selected("pistol");

  teamSelect = createSelect();
  teamSelect.option("Red", "red");
  teamSelect.option("Blue", "blue");
  teamSelect.selected("red");

  for (const s of [characterSelect, primarySelect, secondarySelect, teamSelect]) {
    s.style("font-size", "18px");
    s.style("padding", "10px 12px");
    s.style("background", "#151d29");
    s.style("color", "#eaf2ff");
    s.style("border", "2px solid #5b677a");
    s.style("border-radius", "6px");
  }

  spawnBtn = createButton("SPAWN");
  spawnBtn.style("font-size", "24px");
  spawnBtn.style("font-weight", "700");
  spawnBtn.style("padding", "14px 0");
  spawnBtn.style("background", "#ffd166");
  spawnBtn.style("color", "#121826");
  spawnBtn.style("border", "0");
  spawnBtn.style("border-radius", "8px");
  spawnBtn.mousePressed(() => {
    if (selectedModeKey === "goalrush") {
      setGoalRushReady();
    } else {
      selectedCharacterKey = characterSelect.value();
      spawnWithWeapon();
    }
  });

  backToModeBtn = createButton("Back");
  backToModeBtn.style("padding", "8px 12px");
  backToModeBtn.style("font-size", "14px");
  backToModeBtn.style("color", "white");
  backToModeBtn.style("background", "#223049");
  backToModeBtn.style("border", "1px solid #4b5f82");
  backToModeBtn.mousePressed(() => {
    infoOpen = false;
    subP.html("Select a mode to continue.");
    if (HAS_MODE_PARAM) {
  applySelectedMode();
  screenMode = "start";
  subP.html(selectedModeKey === "goalrush"
    ? "Choose team/loadout, then press Ready."
    : "Enter your name, choose loadout, then spawn.");
} else {
  screenMode = "mode";
}
updateMenuLayout();
showMenu(true);

  });

  infoBtn = createButton("Info");
  infoBtn.style("padding", "8px 10px");
  infoBtn.style("font-size", "14px");
  infoBtn.style("color", "white");
  infoBtn.style("background", "#223049");
  infoBtn.style("border", "1px solid #4b5f82");
  infoBtn.mousePressed(openInfoScreen);

  suggestionsBtn = createButton("Suggestions");
  suggestionsBtn.style("padding", "8px 10px");
  suggestionsBtn.style("font-size", "14px");
  suggestionsBtn.style("color", "white");
  suggestionsBtn.style("background", "#223049");
  suggestionsBtn.style("border", "1px solid #4b5f82");
  suggestionsBtn.mousePressed(() => {
    const url = SUGGESTIONS_URL;
    if (window.electronAPI && typeof window.electronAPI.openExternal === "function") {
      window.electronAPI.openExternal(url);
    } else {
      window.open(url, "_blank", "noopener,noreferrer");
    }
  });

  infoBtn.size(64, 34);
  suggestionsBtn.size(110, 34);

  infoCloseBtn = createButton("X");
  infoCloseBtn.style("padding", "6px 10px");
  infoCloseBtn.style("font-size", "16px");
  infoCloseBtn.style("font-weight", "700");
  infoCloseBtn.style("color", "white");
  infoCloseBtn.style("background", "#2a364d");
  infoCloseBtn.style("border", "1px solid #6f86ad");
  infoCloseBtn.style("border-radius", "6px");
  infoCloseBtn.mousePressed(closeInfoScreen);
  infoCloseBtn.hide();

  chatInput = createInput("");
  chatInput.attribute("maxlength", "120");
  chatInput.size(320);
  chatInput.hide();

  window.addEventListener("keydown", (e) => {
    if (e.code === "Tab") {
      e.preventDefault();
      tabHeld = true;
    }
  }, { passive: false });

  window.addEventListener("keyup", (e) => {
    if (e.code === "Tab") {
      e.preventDefault();
      tabHeld = false;
    }
  }, { passive: false });

  screenMode = "mode";
  updateMenuLayout();
  showMenu(true);

  if (VERSION_LOCKED) showVersionWarn();
}



function hashString32(str) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed) {
  let t = seed >>> 0;
  return function () {
    t += 0x6D2B79F5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

function seededRange(rng, minV, maxV) {
  return minV + rng() * (maxV - minV);
}

function explodeLauncherRound(b, x, y, fromGuest) {
  explosions.push({ x, y, t: millis() });

  // Damage me (self damage + enemy launcher damage)
  if (me && me.active && me.alive && !isSpawnProtected(me)) {
    const dMe = dist(me.x, me.y, x, y);
    if (dMe <= b.blastRadius) {
      markCombat();
      const dmgMe = round(map(dMe, 0, b.blastRadius, b.blastDamage, b.blastDamage * 0.45, true));
      const finalMe = round(dmgMe * getIncomingDamageMultiplier());
      me.hp = max(0, me.hp - finalMe);

      if (me.hp <= 0) {
        me.alive = false;
        me.active = false;
        me.deaths += 1;
        statRealDeaths += 1;
        me.deathSeq = (me.deathSeq || 0) + 1;
        me.killedBy = b.owner || "";
        me.lastDeathWeapon = "grenade_launcher";

        spawnDeathBurst(me.x, me.y);
        announceMyDeath(b.owner || "", "grenade");
        openDeathScreen();
      }
    }
  }

  // My launcher shot can damage guests (for lock/charge/hit stats)
  if (!fromGuest) {
    for (const g of getLiveGuests({ aliveOnly: true })) {
      if (!g || !g.active || !g.alive || isSpawnProtected(g)) continue;
      const d = dist(g.x, g.y, x, y);
      if (d <= b.blastRadius) {
        statShotsHit += 1;
        chargeAbilityFromDamage(b.blastDamage);
      }
    }
  }
}

function showVersionWarn() {
  versionWarnUntil = millis() + 3000;
}

function drawVersionWarnOverlay() {
  const active = millis() <= versionWarnUntil && screenMode !== "playing";

  // Hide DOM controls while warning is active so overlay is truly on top
  const elems = [
    titleP, subP, versionP,
    nameInput, characterLabelP, primaryLabelP, secondaryLabelP,
    characterSelect, primarySelect, secondarySelect, spawnBtn,
    infoBtn, suggestionsBtn
  ];

  if (active) {
    for (const el of elems) if (el && el.hide) el.hide();

    const panelW = 640;
    const panelH = 600;
    const panelX = width / 2 - panelW / 2;
    const panelY = height / 2 - panelH / 2;

    push();
    noStroke();
    fill(90, 0, 0, 190);
    rect(panelX, panelY, panelW, panelH, 14);

    textAlign(CENTER, CENTER);
    fill(255, 45, 45, 245);
    textSize(52);
    text("VERSION OLD", width / 2, panelY + panelH * 0.42);

    fill(255, 180, 180, 245);
    textSize(22);
    text("Check to see if there is a newer version.", width / 2, panelY + panelH * 0.53);
    pop();
  } else {
    // restore menu UI
    if (screenMode !== "playing") showMenu(true);
  }
}

function pointInFlameCone(px, py, ox, oy, ang, maxR, halfAng) {
  const dx = px - ox;
  const dy = py - oy;
  const d = sqrt(dx * dx + dy * dy);
  if (d > maxR) return false;

  const a = atan2(dy, dx);
  let da = a - ang;
  while (da > PI) da -= TWO_PI;
  while (da < -PI) da += TWO_PI;

  return abs(da) <= halfAng;
}

function canPlaceMedkit(x, y, placed) {
  // world bounds
  if (x < MEDKIT_SPAWN_MARGIN || x > WORLD_W - MEDKIT_SPAWN_MARGIN) return false;
  if (y < MEDKIT_SPAWN_MARGIN || y > WORLD_H - MEDKIT_SPAWN_MARGIN) return false;

  // avoid obstacles
  if (circleHitsObstacle(x, y, MEDKIT_RADIUS + 6)) return false;

  // avoid clustering with other medkits
  for (const p of placed) {
    if (dist(x, y, p.x, p.y) < MEDKIT_MIN_SEP) return false;
  }

  return true;
}

function buildMedkits() {
  medkits = [];
  const placed = [];

  // same room => same medkit layout for everyone
  const seed = hashString32(`${ROOM}|${MEDKIT_SEED_SALT}`);
  const rng = mulberry32(seed);

  for (let i = 0; i < MEDKIT_COUNT; i++) {
    let found = null;

    for (let tries = 0; tries < 800; tries++) {
      const x = seededRange(rng, MEDKIT_SPAWN_MARGIN, WORLD_W - MEDKIT_SPAWN_MARGIN);
      const y = seededRange(rng, MEDKIT_SPAWN_MARGIN, WORLD_H - MEDKIT_SPAWN_MARGIN);

      if (canPlaceMedkit(x, y, placed)) {
        found = { x, y };
        break;
      }
    }

    // deterministic fallback scan
    if (!found) {
      for (let gy = MEDKIT_SPAWN_MARGIN; gy <= WORLD_H - MEDKIT_SPAWN_MARGIN && !found; gy += 24) {
        for (let gx = MEDKIT_SPAWN_MARGIN; gx <= WORLD_W - MEDKIT_SPAWN_MARGIN; gx += 24) {
          if (canPlaceMedkit(gx, gy, placed)) {
            found = { x: gx, y: gy };
            break;
          }
        }
      }
    }

    if (!found) found = { x: WORLD_W / 2, y: WORLD_H / 2 };

    const id = "m" + (i + 1);
    medkits.push({ id, x: found.x, y: found.y });
    placed.push(found);

    if (medkitState[id] === undefined) medkitState[id] = 0;
  }
}

function goalRushTeamCounts() {
  let red = 0, blue = 0;
  const all = [me, ...getLiveGuests()];
  for (const p of all) {
    if (!p || !p.name) continue;
    if (p.team === "red") red++;
    if (p.team === "blue") blue++;
  }
  return { red, blue };
}

function canPickTeam(team) {
  const c = goalRushTeamCounts();
  if (team === "red") return c.red < TEAM_MAX || me.team === "red";
  if (team === "blue") return c.blue < TEAM_MAX || me.team === "blue";
  return false;
}

function setGoalRushReady() {
  const team = teamSelect.value();
  if (!canPickTeam(team)) {
    showCenterNotif(`${team.toUpperCase()} is full (max ${TEAM_MAX})`, 1200);
    return;
  }

  const raw = (nameInput.value() || "").trim();
  const safe = raw.length ? raw.slice(0, 16) : "Player" + floor(random(100, 999));

  me.name = safe;
  me.character = characterSelect.value();
  me.weapon = primarySelect.value();
  me.secondaryWeapon = secondarySelect.value();
  me.team = team;
  me.ready = true;
  readyState = true;

  showCenterNotif("Ready. Waiting for all players...", 1000);
}

function goalRushAllReady() {
  const all = [me, ...getLiveGuests()];
  if (all.length < 2) return false;

  let red = 0, blue = 0;
  for (const p of all) {
    if (!p || !p.name) return false;
    if (!p.ready) return false;
    if (p.team === "red") red++;
    if (p.team === "blue") blue++;
  }
  return red > 0 && blue > 0;
}

function beginGoalRushMatch() {
  goalRush.active = true;
  goalRush.winner = "";
  goalRush.scoreRed = 0;
  goalRush.scoreBlue = 0;
  goalRush.ball.x = WORLD_W / 2;
  goalRush.ball.y = WORLD_H / 2;
  goalRush.ball.vx = 0;
  goalRush.ball.vy = 0;

  me.ready = false;
  readyState = false;
  spawnWithWeapon(); // start normal playing state
}

function updateGoalRushBall() {
  if (!goalRush.active) return;

  // player push
  for (const p of [me, ...getLiveGuests({ aliveOnly: true })]) {
    if (!p || !p.active || !p.alive) continue;
    const d = dist(p.x, p.y, goalRush.ball.x, goalRush.ball.y);
    if (d < PLAYER_R + BALL_R + 2) {
      const a = atan2(goalRush.ball.y - p.y, goalRush.ball.x - p.x);
      goalRush.ball.vx += cos(a) * BALL_PUSH;
      goalRush.ball.vy += sin(a) * BALL_PUSH;
    }
  }

  goalRush.ball.x += goalRush.ball.vx;
  goalRush.ball.y += goalRush.ball.vy;
  goalRush.ball.vx *= BALL_FRICTION;
  goalRush.ball.vy *= BALL_FRICTION;

  // top/bottom bounce
  if (goalRush.ball.y < BALL_R) {
    goalRush.ball.y = BALL_R;
    goalRush.ball.vy *= -0.8;
  }
  if (goalRush.ball.y > WORLD_H - BALL_R) {
    goalRush.ball.y = WORLD_H - BALL_R;
    goalRush.ball.vy *= -0.8;
  }

  const goalTop = WORLD_H / 2 - GOAL_H / 2;
  const goalBot = WORLD_H / 2 + GOAL_H / 2;
  const inGoalY = goalRush.ball.y >= goalTop && goalRush.ball.y <= goalBot;

  if (inGoalY && goalRush.ball.x <= GOAL_W) {
    goalRush.scoreBlue += 1;
    resetGoalRushRound();
  } else if (inGoalY && goalRush.ball.x >= WORLD_W - GOAL_W) {
    goalRush.scoreRed += 1;
    resetGoalRushRound();
  }

  if (goalRush.scoreRed >= GOALS_TO_WIN || goalRush.scoreBlue >= GOALS_TO_WIN) {
    goalRush.winner = goalRush.scoreRed > goalRush.scoreBlue ? "RED" : "BLUE";
    goalRush.active = false;
    showCenterNotif(`${goalRush.winner} TEAM WINS`, 2000);
  }
}

function resetGoalRushRound() {
  goalRush.ball.x = WORLD_W / 2;
  goalRush.ball.y = WORLD_H / 2;
  goalRush.ball.vx = 0;
  goalRush.ball.vy = 0;
}

function drawGoalRushField() {
  // field tint
  noStroke();
  fill(22, 38, 30, 140);
  rect(0, 0, WORLD_W, WORLD_H);

  // side team zones
  fill(120, 28, 40, 90);
  rect(0, 0, WORLD_W * 0.22, WORLD_H);

  fill(30, 58, 130, 90);
  rect(WORLD_W * 0.78, 0, WORLD_W * 0.22, WORLD_H);

  // center line & circle
  stroke(185, 210, 220, 120);
  strokeWeight(2);
  line(WORLD_W / 2, 0, WORLD_W / 2, WORLD_H);
  noFill();
  circle(WORLD_W / 2, WORLD_H / 2, 200);

  // goals
  noStroke();
  fill(170, 50, 50, 185);
  rect(0, WORLD_H / 2 - GOAL_H / 2, GOAL_W, GOAL_H, 8);

  fill(50, 90, 190, 185);
  rect(WORLD_W - GOAL_W, WORLD_H / 2 - GOAL_H / 2, GOAL_W, GOAL_H, 8);

  // ball
  fill(255, 232, 120);
  circle(goalRush.ball.x, goalRush.ball.y, BALL_R * 2);
}


function updateRazeLockState() {
  if (!me || !me.razeUltActive || me.secondaryWeapon !== "raze_blaster") {
    razeLockPid = "";
    return;
  }
  if (!razeLockPid) return;

  const t = getGuestByPid(razeLockPid);
  if (!t || !t.active || !t.alive) {
    razeLockPid = "";
    return;
  }

  // If locked target has killed someone, drop lock
  if ((t.kills || 0) > (t._lockKillsAtAcquire || 0)) {
    razeLockPid = "";
  }
}

function isMedkitAvailable(id) {
  return millis() >= (medkitState[id] || 0);
}

function isIroncladShieldActive() {
  return me && me.character === "ironclad" && millis() < (me.abilityActiveUntil || 0);
}

function getIncomingDamageMultiplier() {
  return isIroncladShieldActive() ? 0.4 : 1.0; // 60% reduction
}

function activateCharacterAbility() {
  if (!me || !me.active || !me.alive) return;
  const now = millis();
  if (now < (me.abilityCooldownEnd || 0)) return;
  if (despawnRequestedAt > 0) return;

  if (me.character === "vantage") {
    me.abilityDurationMs = VANTAGE_RECON_DURATION_MS;
    me.abilityActiveUntil = now + VANTAGE_RECON_DURATION_MS;
    me.abilityCooldownEnd = now + VANTAGE_RECON_COOLDOWN_MS;
    me.abilityMsLeft = VANTAGE_RECON_DURATION_MS; // immediate sync for others
    return;
  }

  if (me.character === "ironclad") {
    me.abilityDurationMs = IRONCLAD_SHIELD_DURATION_MS;
    me.abilityActiveUntil = now + IRONCLAD_SHIELD_DURATION_MS;
    me.abilityCooldownEnd = now + IRONCLAD_SHIELD_COOLDOWN_MS;
    me.abilityMsLeft = IRONCLAD_SHIELD_DURATION_MS;
    return;
  }

  if (me.character === "raze") {
    startRazeUlt();
    return;
  }

  if (me.character === "pierce") {
    me.abilityDurationMs = PIERCE_ABILITY_DURATION_MS;
    me.abilityActiveUntil = now + PIERCE_ABILITY_DURATION_MS;
    me.abilityCooldownEnd = now + PIERCE_ABILITY_COOLDOWN_MS;
    me.abilityMsLeft = PIERCE_ABILITY_DURATION_MS;
    return;
  }
}

function getMeScreenPos() {
  return {
    x: me.x - camX + width / 2,
    y: me.y - camY + height / 2
  };
}

function isInCornerDangerZone(sx, sy) {
  const zones = [
    { x: 0, y: 0, w: CORNER_ZONE_W, h: CORNER_ZONE_H },                                  // top-left
    { x: width - CORNER_ZONE_W, y: 0, w: CORNER_ZONE_W, h: CORNER_ZONE_H },              // top-right
    { x: width - CORNER_ZONE_W, y: height - CORNER_ZONE_H, w: CORNER_ZONE_W, h: CORNER_ZONE_H } // bottom-right
  ];

  for (const z of zones) {
    if (sx >= z.x && sx <= z.x + z.w && sy >= z.y && sy <= z.y + z.h) return true;
  }
  return false;
}

function updateCornerDanger() {
  if (!me || screenMode !== "playing" || !me.active || !me.alive) {
    cornerDangerStartAt = 0;
    return;
  }

  const s = getMeScreenPos();
  const inside = isInCornerDangerZone(s.x, s.y);

  if (!inside) {
    cornerDangerStartAt = 0;
    return;
  }

  if (cornerDangerStartAt <= 0) cornerDangerStartAt = millis();

  const elapsed = millis() - cornerDangerStartAt;
  if (elapsed >= CORNER_KICK_MS) {
    cornerDangerStartAt = 0;
    forceAfkToSpawn(); // sends to spawn screen
    showCenterNotif("Returned to spawn", 1000);
  }
}

function drawCornerDangerOverlay() {
  if (cornerDangerStartAt <= 0) return;
  if (!me || screenMode !== "playing" || !me.active || !me.alive) return;

  const leftMs = max(0, CORNER_KICK_MS - (millis() - cornerDangerStartAt));
  const sec = (leftMs / 1000).toFixed(1);

  textAlign(CENTER, CENTER);
  noStroke();
  fill(220, 40, 40, 230);
  textSize(52);
  text("LEAVE AREA", width / 2, height / 2 - 18);

  fill(255, 80, 80, 230);
  textSize(38);
  text(sec, width / 2, height / 2 + 30);
}

function broadcastMedkitPickup(id, pickerPid) {
  me.medkitEventSeq = (me.medkitEventSeq || 0) + 1;
  me.medkitEvents.push({
    id: me.medkitEventSeq,
    medkitId: id,
    pickerPid: pickerPid,
    t: millis()
  });
  if (me.medkitEvents.length > 60) {
    me.medkitEvents.splice(0, me.medkitEvents.length - 60);
  }
}

function processGuestMedkitEvents() {
  for (const g of guests) {
    if (!g || !g.pid || !g.medkitEvents) continue;

    for (const ev of g.medkitEvents) {
      const key = g.pid + ":" + ev.id;
      if (medkitEventSeen[key]) continue;
      medkitEventSeen[key] = true;

      medkitState[ev.medkitId] = millis() + MEDKIT_RESPAWN_MS;
    }
  }
}

function requestDelayedDespawn() {
  if (!me || !me.active || !me.alive) return;
  if (despawnRequestedAt > 0) return;

  despawnRequestedAt = millis();
  despawnLifeSeq = lifeSeq;
  showCenterNotif("Despawn in 4.0s (vulnerable)", 1000);
}

function completeDelayedDespawn() {
  despawnRequestedAt = 0;

  me.alive = false;
  me.active = false;
  me.spawnProtected = false;
  me.spawnProtectedMsLeft = 0;
  me.spawnProtectedUntil = 0;

  me.shots = [];
  me.grenades = [];
  myBullets = [];
  guestBullets = [];
  myGrenades = [];
  guestGrenades = [];
  explosions = [];

  screenMode = "start"; // back to spawn/start menu
  infoOpen = false;
  subP.html("Enter your name, select a character, then click a weapon to spawn.");
  showMenu(true);
}

function isReconActive() {
  return me && me.character === "vantage" && millis() < (me.abilityActiveUntil || 0);
}

function broadcastCommand(cmd, payload = {}) {
  me.cmdSeq = (me.cmdSeq || 0) + 1;
  me.cmdEvents.push({
    id: me.cmdSeq,
    cmd,
    payload,
    t: millis(),
    from: me.pid
  });
  if (me.cmdEvents.length > 60) {
    me.cmdEvents.splice(0, me.cmdEvents.length - 60);
  }
}

function resetMyStatsLocalOnly() {
  me.kills = 0;
  me.deaths = 0;
  me.killedBy = "";
  me.lastDeathWeapon = "";

  statShotsFired = 0;
  statShotsHit = 0;
  statCurrentStreak = 0;
  statBestStreak = 0;
  statRealDeaths = 0; // reset Tab HUD deaths
}

function forceRespawnToDeathScreen() {
  if (!me) return;

  // make sure player is considered dead/inactive
  me.hp = 0;
  me.alive = false;
  me.active = false;

  // mark as command death so no kill/streak credit
  me.deaths = (me.deaths || 0) + 1;
  me.deathSeq = (me.deathSeq || 0) + 1;
  me.killedBy = "";
  me.lastDeathWeapon = "command_forcerespawn";

  // visuals/cleanup
  spawnDeathBurst(me.x || WORLD_W / 2, me.y || WORLD_H / 2);
  grenadeCharging = false;
  me.grenadeCharge = 0;
  myBullets = [];
  guestBullets = [];
  myGrenades = [];
  guestGrenades = [];
  explosions = [];

  openDeathScreen();
}

function runGameReset(triggerBroadcast) {
  resetMyStatsLocalOnly();
  if (triggerBroadcast) broadcastCommand("gamereset");
  pushLocalChatLine("Game stats reset.");
  showCenterNotif("Game stats reset", 1200);
}

function processGuestCommandEvents() {
  for (const g of guests || []) {
    if (!g || !g.pid || !g.cmdEvents) continue;

    for (const ev of g.cmdEvents) {
      if (!ev) continue;

      const key = g.pid + ":" + ev.id;
      if (commandEventSeen[key]) continue;
      commandEventSeen[key] = true;

      if (ev.cmd === "gamereset") {
        runGameReset(false);
        continue;
      }

      const p = ev.payload || {};

      if (ev.cmd === "kill") {
        if (p.targetPid === me.pid) applyForcedDeathToMe();
        continue;
      }

      if (ev.cmd === "damage") {
        if (p.targetPid === me.pid) applyDirectDamageToMe(p.amount || 0, ev.from || g.pid);
        continue;
      }

      if (ev.cmd === "heal") {
        if (p.targetPid === me.pid) applyDirectHealToMe(p.amount || 0);
        continue;
      }

      if (ev.cmd === "forcerespawn") {
        if (p.targetPid === me.pid) forceRespawnToDeathScreen();
        continue;
      }

      if (ev.cmd === "ability") {
        if (p.targetPid === me.pid) chargeAbilityNow();
        continue;
      }

      if (ev.cmd === "chatban") {
        if (p.targetPid === me.pid) setChatBannedLocal(true);
        continue;
      }
    }
  }
}


function isMeChatBanned() {
  return !!(me && me.chatBanned);
}

function setChatBannedLocal(on) {
  if (!me) return;
  me.chatBanned = !!on;
  if (on) pushLocalChatLine("you have been chat banned");
}

function canUseVantageRecon() {
  return me &&
    me.active &&
    me.alive &&
    me.character === "vantage" &&
    millis() >= (me.abilityCooldownEnd || 0);
}

function activateVantageRecon() {
  if (!canUseVantageRecon()) return;
  me.abilityActiveUntil = millis() + VANTAGE_RECON_DURATION_MS;
  me.abilityCooldownEnd = millis() + VANTAGE_RECON_COOLDOWN_MS;
}

function updateMedkits() {
  if (!me || !me.active || !me.alive) return;

  for (const m of medkits) {
    if (!isMedkitAvailable(m.id)) continue;

    if (dist(me.x, me.y, m.x, m.y) <= PLAYER_R + MEDKIT_RADIUS) {
      medkitState[m.id] = millis() + MEDKIT_RESPAWN_MS;
      me.hp = min(me.maxHp, me.hp + MEDKIT_HEAL);
      broadcastMedkitPickup(m.id, me.pid);
    }
  }
}

function drawMedkits() {
  for (const m of medkits) {
    if (!isMedkitAvailable(m.id)) continue;

    push();
    translate(m.x, m.y);

    noStroke();
    fill(230, 245, 255);
    rectMode(CENTER);
    rect(0, 0, 20, 20, 4);

    fill(220, 60, 60);
    rect(0, 0, 6, 14, 2);
    rect(0, 0, 14, 6, 2);

    pop();
  }
  rectMode(CORNER);
}

function markCombat() {
  lastCombatAt = millis();
}

function worldOffsetX() { return floor((width - WORLD_W) * 0.5); }
function worldOffsetY() { return floor((height - WORLD_H) * 0.5); }

function screenToWorld(sx, sy) {
  return {
    x: sx + camX - width / 2,
    y: sy + camY - height / 2
  };
}

function removeOverlappingObstacles() {
  const cleaned = [];
  for (const o of obstacles) {
    let overlap = false;
    for (const c of cleaned) {
      const ox = max(0, min(o.x + o.w, c.x + c.w) - max(o.x, c.x));
      const oy = max(0, min(o.y + o.h, c.y + c.h) - max(o.y, c.y));
      const area = ox * oy;
      if (area > 1200) { // substantial overlap
        overlap = true;
        break;
      }
    }
    if (!overlap) cleaned.push(o);
  }
  obstacles = cleaned;
}

function drawCharacterAbilityVfx(p) {
  if (!p) return;
  const now = millis();
  const isSelf = p.pid === me.pid;

  // Use synced countdown for remote players
  const left = isSelf
    ? max(0, (p.abilityActiveUntil || 0) - now)
    : max(0, Number(p.abilityMsLeft || 0));

  // Raze VFX active only while ult/gun is truly active
  const razeHasGun = p.secondaryWeapon === "raze_blaster";
  const razeHasAmmo = (p.secondaryAmmo || 0) > 0;
  const razeActive = !!p.razeUltActive || (razeHasGun && razeHasAmmo);

  const active = p.character === "raze" ? razeActive : left > 0;
  if (!active) return;

  const t = now;

  if (p.character === "vantage") {
    const duration = max(1, p.abilityDurationMs || VANTAGE_RECON_DURATION_MS);
    const elapsed = duration - constrain(left, 0, duration);

    const pulseDur = 800;
    const secondDelay = 320;
    const rMin = PLAYER_R * 1.8;
    const rMax = VIS_RADIUS * VANTAGE_RING_MULT;

    noFill();
    strokeWeight(2);

    for (const delay of [0, secondDelay]) {
      const e = elapsed - delay;
      if (e < 0 || e > pulseDur) continue;

      const k = constrain(e / pulseDur, 0, 1);
      const r = lerp(rMin, rMax, k);
      const a = lerp(180, 0, k);

      stroke(120, 235, 255, a);
      circle(p.x, p.y, r * 2);
    }
  }

  if (p.character === "raze") {
    const orbitCount = 6;
    const orbitR = PLAYER_R + 12;
    const spin = t * 0.006;

    noStroke();
    for (let i = 0; i < orbitCount; i++) {
      const a = spin + (TWO_PI * i) / orbitCount;
      const bx = p.x + cos(a) * orbitR;
      const by = p.y + sin(a) * orbitR;
      fill(255, 170, 90, 230);
      circle(bx, by, 6);
    }
  }

  if (p.character === "pierce") {
    const rr = PLAYER_R + 10;
    noFill();
    stroke(210, 180, 255, 230);
    strokeWeight(3);

    const gap = 0.24;
    for (let i = 0; i < 4; i++) {
      const base = i * HALF_PI + (t * 0.0012);
      arc(p.x, p.y, rr * 2, rr * 2, base + gap, base + HALF_PI - gap);
    }
  }
}



function updateCamera() {
  const tx = (me && me.active) ? me.x : WORLD_W / 2;
  const ty = (me && me.active) ? me.y : WORLD_H / 2;

  camX = lerp(camX, tx, CAMERA_LERP);
  camY = lerp(camY, ty, CAMERA_LERP);

  const halfW = width / 2;
  const halfH = height / 2;

  camX = constrain(camX, halfW, WORLD_W - halfW);
  camY = constrain(camY, halfH, WORLD_H - halfH);
}

function startRazeUlt() {
  if (me.razeUltActive) return;

  me.razeUltActive = true;

  // Save current secondary to restore later
  me.razePrevSecondaryWeapon = me.secondaryWeapon || "pistol";
  me.razePrevSecondaryAmmo = me.secondaryAmmo || 0;
  me.razePrevSecondaryMaxAmmo = me.secondaryMaxAmmo || (WEAPONS.pistol?.mag || 10);

  // Equip temporary weapon
  me.secondaryWeapon = "raze_blaster";
  me.secondaryMaxAmmo = 6;
  me.secondaryAmmo = 6;
  me.secondaryReloading = false;
  me.secondaryReloadStart = 0;
  me.secondaryReloadEnd = 0;

  // Auto-switch to it
  me.activeSlot = "secondary";
}

function endRazeUltAndStartCooldown() {
  if (!me.razeUltActive) return;

  me.razeUltActive = false;
  razeLockPid = "";

  // Restore old secondary
  me.secondaryWeapon = me.razePrevSecondaryWeapon || "pistol";
  me.secondaryMaxAmmo = me.razePrevSecondaryMaxAmmo || (WEAPONS.pistol?.mag || 10);
  me.secondaryAmmo = constrain(me.razePrevSecondaryAmmo || 0, 0, me.secondaryMaxAmmo);
  me.secondaryReloading = false;
  me.secondaryReloadStart = 0;
  me.secondaryReloadEnd = 0;

  // Start cooldown only after all 6 shots are used
  me.abilityCooldownEnd = millis() + RAZE_ABILITY_COOLDOWN_MS;
}


function openChat() {
  chatActive = true;
  chatInput.value("");
  chatInput.show();
  chatInput.position(14, height - 34);
  chatInput.elt.focus();
}

function closeChat(sendMsg) {
  if (sendMsg) {
    const raw = (chatInput.value() || "").trim();

    if (raw.length > 0) {
      // Chat banned players cannot send chat or commands
      if (isMeChatBanned()) {
        pushLocalChatLine("you have been chat banned");
      } else if (raw.startsWith("/")) {
        runLocalCommand(raw); // local command system
      } else {
        // normal network chat
        me.chatSeq = (me.chatSeq || 0) + 1;
        const from = me.name || "Player";
        const text = raw.slice(0, 120);

        const ev = {
          id: me.chatSeq,
          from,
          text,
          t: millis()
        };

        me.chatEvents.push(ev);
        if (me.chatEvents.length > 80) {
          me.chatEvents.splice(0, me.chatEvents.length - 80);
        }

        chatFeed.push({ text: from + ": " + text, t: millis() });
      }
    }
  }

  chatActive = false;
  chatInput.hide();
  chatInput.elt.blur();
}



function pushLocalChatLine(text) {
  chatFeed.push({ text: `(local) ${text}`, t: millis() });

}

function runLocalCommand(raw) {
  const trimmed = (raw || "").trim();
  const cmd = (trimmed.split(/\s+/)[0] || "").toLowerCase();

  // Chat banned players cannot run commands
  if (isMeChatBanned()) {
    pushLocalChatLine("you have been chat banned");
    return true;
  }

  if (cmd === "/help") {
    pushLocalChatLine("/gamereset");
    pushLocalChatLine("/kill");
    pushLocalChatLine("/damage");
    pushLocalChatLine("/heal");
    pushLocalChatLine("/forcerespawn");
    pushLocalChatLine("/ability");
    pushLocalChatLine("/chatban");
    pushLocalChatLine("/info");
    pushLocalChatLine("/help");
    return true;
  }

  if (cmd === "/info") {
    pushLocalChatLine("Movement: WASD");
    pushLocalChatLine("Aim: Mouse");
    pushLocalChatLine("Shoot: Left Click");
    pushLocalChatLine("Grenade: Hold/Release G");
    pushLocalChatLine("Reload: R");
    pushLocalChatLine("Swap Weapon: F");
    pushLocalChatLine("Ability: Space");
    pushLocalChatLine("Chat: T (Enter send, Esc close)");
    pushLocalChatLine("Match HUD: Hold Tab");
    pushLocalChatLine("Despawn: N");
    return true;
  }

  if (cmd === "/gamereset") {
    runGameReset(true);
    return true;
  }

  if (cmd === "/kill") {
    const name = trimmed.slice("/kill".length).trim();
    if (!name) {
      pushLocalChatLine("Usage: /kill [player name]");
      return true;
    }

    const target = findPlayerByNameExact(name);
    if (!target) {
      pushLocalChatLine("Player not found: " + name);
      return true;
    }

    if (target.pid === me.pid) applyForcedDeathToMe();
    broadcastCommand("kill", { targetPid: target.pid, targetName: target.name });
    pushLocalChatLine("Killed: " + target.name);
    return true;
  }

  if (cmd === "/damage" || cmd === "/heal") {
    const rest = trimmed.slice(cmd.length).trim();
    const lastSpace = rest.lastIndexOf(" ");
    if (lastSpace <= 0) {
      pushLocalChatLine("Usage: " + cmd + " [player name] [1-99]");
      return true;
    }

    const name = rest.slice(0, lastSpace).trim();
    const amount = Number(rest.slice(lastSpace + 1).trim());

    if (!Number.isInteger(amount) || amount < 1 || amount > 99) {
      pushLocalChatLine("Invalid amount. Use 1-99.");
      return true;
    }

    const target = findPlayerByNameExact(name);
    if (!target) {
      pushLocalChatLine("Player not found: " + name);
      return true;
    }

    if (cmd === "/damage") {
      if (target.pid === me.pid) applyDirectDamageToMe(amount, me.pid);
      broadcastCommand("damage", { targetPid: target.pid, targetName: target.name, amount });
      pushLocalChatLine("Damaged " + target.name + " for " + amount);
    } else {
      if (target.pid === me.pid) applyDirectHealToMe(amount);
      broadcastCommand("heal", { targetPid: target.pid, targetName: target.name, amount });
      pushLocalChatLine("Healed " + target.name + " for " + amount);
    }
    return true;
  }

  if (cmd === "/forcerespawn") {
    const name = trimmed.slice("/forcerespawn".length).trim();
    if (!name) {
      pushLocalChatLine("Usage: /forcerespawn [player name]");
      return true;
    }

    const target = findPlayerByNameExact(name);
    if (!target) {
      pushLocalChatLine("Player not found: " + name);
      return true;
    }

    if (target.pid === me.pid) forceRespawnToDeathScreen();
    broadcastCommand("forcerespawn", { targetPid: target.pid, targetName: target.name });
    pushLocalChatLine("Forced respawn: " + target.name);
    return true;
  }

  if (cmd === "/ability") {
    const name = trimmed.slice("/ability".length).trim();
    if (!name) {
      pushLocalChatLine("Usage: /ability [player name]");
      return true;
    }

    const target = findPlayerByNameExact(name);
    if (!target) {
      pushLocalChatLine("Player not found: " + name);
      return true;
    }

    if (target.pid === me.pid) chargeAbilityNow();
    broadcastCommand("ability", { targetPid: target.pid, targetName: target.name });
    pushLocalChatLine("Charged ability for: " + target.name);
    return true;
  }

  if (cmd === "/chatban") {
    const name = trimmed.slice("/chatban".length).trim();
    if (!name) {
      pushLocalChatLine("Usage: /chatban [player name]");
      return true;
    }

    const target = findPlayerByNameExact(name);
    if (!target) {
      pushLocalChatLine("Player not found: " + name);
      return true;
    }

    if (target.pid === me.pid) setChatBannedLocal(true);
    broadcastCommand("chatban", { targetPid: target.pid, targetName: target.name, banned: true });
    pushLocalChatLine("Chat banned: " + target.name);
    return true;
  }

  pushLocalChatLine("Unknown command: " + cmd);
  return true;
}

function steerBulletTowardPid(b) {
  if (!b || !b.homePid || !(b.homeTurnRate > 0)) return;

  let tx = null, ty = null;

  if (b.homePid === me.pid && me.active && me.alive) {
    tx = me.x; ty = me.y;
  } else {
    const g = getGuestByPid(b.homePid);
    if (g && g.active && g.alive) {
      tx = g.x; ty = g.y;
    }
  }

  if (tx === null) return; // target gone -> continue straight

  const speed = sqrt(b.vx * b.vx + b.vy * b.vy);
  if (speed <= 0.0001) return;

  const curA = atan2(b.vy, b.vx);
  const wantA = atan2(ty - b.y, tx - b.x);

  let da = wantA - curA;
  while (da > PI) da -= TWO_PI;
  while (da < -PI) da += TWO_PI;

  const turn = constrain(da, -b.homeTurnRate, b.homeTurnRate);
  const newA = curA + turn;

  b.vx = cos(newA) * speed;
  b.vy = sin(newA) * speed;
}


function updateCharacterButtonStyles() {
  for (const key in characterButtons) {
    const btn = characterButtons[key];
    const isSel = key === selectedCharacterKey;
    btn.style("border", isSel ? "3px solid #ffd166" : "2px solid #5b677a");
    btn.style("background", isSel ? "#1f2b3b" : "#151d29");
    btn.style("color", "#eaf2ff");
  }
}

function pickCharacter(key) {
  selectedCharacterKey = key;
  updateCharacterButtonStyles();
}

function getCharacterColor(p, isMe) {
  if (isMe) return "#19d38f";
  const key = p.character || "vantage";
  return (CHARACTERS[key] && CHARACTERS[key].color) ? CHARACTERS[key].color : "#4f9fff";
}

function processGuestChatEvents() {
  for (const g of guests) {
    if (!g || !g.pid || !g.chatEvents) continue;
    if (g.pid === me.pid) continue; // <- prevents own message duplicate

    for (const ev of g.chatEvents) {
      if (!ev) continue;
      const key = g.pid + ":" + ev.id;
      if (chatSeen[key]) continue;
      chatSeen[key] = true;

      const from = ev.from || g.name || "Player";
      const text = ev.text || "";
      chatFeed.push({ text: from + ": " + text, t: millis() });
    }
  }
}



function drawChatBox() {
  const now = millis();
  chatFeed = chatFeed.filter((m) => now - m.t < FEED_TTL_MS);

  const x = 14;
  const yBase = height - 52;
  const lineH = 20;

  textAlign(LEFT, TOP);
  textSize(14);

  // draw ALL messages in feed (newest at bottom)
  for (let i = 0; i < chatFeed.length; i++) {
    const row = chatFeed[i];
    const age = now - row.t;
    const a = map(age, 0, FEED_TTL_MS, 255, 0, true);

    fill(255, a);
    text(row.text, x, yBase - (chatFeed.length - 1 - i) * lineH);
  }
}



function draw() {
  background(23, 27, 35);

  if (!me) {
    updateCamera();
    push();
    translate(width / 2 - camX, height / 2 - camY);
    drawTerrain();
    drawMedkits();
    pop();
    return;
  }

  if (screenMode !== "playing" && selectedModeKey === "goalrush" && goalRushAllReady() && !goalRush.active) {
  beginGoalRushMatch();
  }

  me.lastSeen = millis();
  const nowEpoch = Date.now();
  me.lastSeenEpoch = nowEpoch;
  me.lastSeen = millis();

  // AFK kick
  if (screenMode === "playing" && me.active && me.alive) {
    const afkExpired = (nowEpoch - lastInputAt) >= AFK_KICK_MS;
    const graceOver = nowEpoch >= afkGraceUntil;
    if (graceOver && afkExpired) {
      forceAfkToSpawn();
      return;
    }
  }
  // Sync spawn protection for remote visuals
  if (me.active && me.alive) {
    const left = max(0, (me.spawnProtectedUntil || 0) - millis());
    me.spawnProtectedMsLeft = left;
    me.spawnProtected = left > 0;
  } else {
    me.spawnProtectedMsLeft = 0;
    me.spawnProtected = false;
  }

  // Sync ability timer for remote visuals
  if (me.character !== "raze") {
    const left = max(0, (me.abilityActiveUntil || 0) - millis());
    me.abilityMsLeft = left;
    if (left <= 0) me.abilityDurationMs = me.abilityDurationMs || 0;
  }

  // Grenade charge sync
  if (grenadeCharging && me.active && me.alive) {
    const held = constrain(millis() - grenadeChargeStart, 0, GRENADE_MAX_CHARGE_MS);
    me.grenadeCharge = held / GRENADE_MAX_CHARGE_MS;
  } else {
    me.grenadeCharge = 0;
  }

  // Gameplay input/update
  if (screenMode === "playing" && me.active && me.alive && !chatActive) {
    moveMe();
    updateRazeLockState();

    // Keep gun pointed at lock target while lock is active
    const lockT = getRazeLockTarget();
    if (lockT) {
      me.a = atan2(lockT.y - me.y, lockT.x - me.x);
    }

    shootIfNeeded();
    updateReloadState();
  }

  processGuestShotsForDamage();
  processGuestGrenades();
  processGuestDeathBursts();
  processGuestMedkitEvents();
  processGuestChatEvents();
  processGuestCommandEvents();

  updateBullets();
  updateGrenades();
  updateMedkits();
  updateRegen();
  updateKillCredits();

  // Delayed despawn
  if (despawnRequestedAt > 0) {
    if (despawnLifeSeq !== lifeSeq || !me.active || !me.alive) {
      despawnRequestedAt = 0;
      despawnLifeSeq = 0;
    } else {
      const elapsed = millis() - despawnRequestedAt;
      if (elapsed >= DESPAWN_DELAY_MS) {
        despawnRequestedAt = 0;
        despawnLifeSeq = 0;

        me.alive = false;
        me.active = false;
        me.spawnProtected = false;
        me.spawnProtectedMsLeft = 0;
        me.spawnProtectedUntil = 0;

        me.shots = [];
        me.grenades = [];
        myBullets = [];
        guestBullets = [];
        myGrenades = [];
        guestGrenades = [];
        explosions = [];

        screenMode = "start";
        infoOpen = false;
        subP.html("Enter your name, choose loadout, then spawn.");
        showMenu(true);
      }
    }
  }

  updateCamera();

  // World render
  push();
  translate(width / 2 - camX, height / 2 - camY);
  drawTerrain();
  if (selectedModeKey === "goalrush") drawGoalRushField();
  drawMedkits();
  drawGrenadesAndExplosions();
  drawDeathBursts();
  drawAimAssist();
  drawPlayers();
  drawBullets();
  drawVisibilityMask();
  drawGrenadeAimPreview();
  pop();

  // HUD render
  drawWeaponHudApexStyle();
  drawHealthAboveWeaponHud();
  drawMiniMap();
  drawLeaderboard();
  drawChatBox();
  drawCenterNotif();
  drawClassicHudTopCenter();
  drawVersionWarnOverlay();
  if (selectedModeKey === "goalrush") {
    fill(255);
    noStroke();
    textAlign(CENTER, TOP);
    textSize(24);
    text(`${goalRush.scoreRed} - ${goalRush.scoreBlue}`, width / 2, 10);
  }


  // Corner warning system (if you added it)
  if (typeof updateCornerDanger === "function") updateCornerDanger();
  if (typeof drawCornerDangerOverlay === "function") drawCornerDangerOverlay();

  // Despawn countdown text
  if (despawnRequestedAt > 0 && me.active && me.alive) {
    const leftMs = max(0, DESPAWN_DELAY_MS - (millis() - despawnRequestedAt));
    fill(255, 190, 120);
    noStroke();
    textAlign(CENTER, TOP);
    textSize(16);
    text("Despawning in " + (leftMs / 1000).toFixed(1) + "s", width / 2, 8);
  }

  if (screenMode === "playing" && (!me.active || !me.alive)) {
    openDeathScreen();
  }

  if (screenMode === "dead") {
    const elapsed = millis() - deathAt;
    const leftMs = max(0, RESPAWN_DELAY_MS - elapsed);
    const sec = (leftMs / 1000).toFixed(1);

    if (leftMs > 0) {
      subP.html("You died. Respawn available in " + sec + "s");
      if (spawnBtn) spawnBtn.attribute("disabled", "");
    } else {
      subP.html("You died. Press Spawn to respawn.");
      if (spawnBtn) spawnBtn.removeAttribute("disabled");
    }
  }

  // Menu/Info overlay (no fullscreen dark cover so map remains visible)
  if (screenMode !== "playing") {
    if (infoOpen) {
      drawInfoScreen();
    } else {
      fill(20, 25, 35, 145);
      stroke(90, 100, 125, 180);
      strokeWeight(2);
      const pw = 640, ph = 600;
      rect(width / 2 - pw / 2, height / 2 - ph / 2, pw, ph, 14);
    }
  }
}



function findPlayerByNameExact(nameRaw) {
  const target = (nameRaw || "").trim().toLowerCase();
  if (!target) return null;

  const meName = (me?.name || "").trim().toLowerCase();
  if (meName === target) return { pid: me.pid, name: me.name || "Player" };

  for (const g of guests || []) {
    if (!g || !g.pid) continue;
    const gn = (g.name || "").trim().toLowerCase();
    if (gn === target) return { pid: g.pid, name: g.name || "Player" };
  }
  return null;
}

function applyForcedDeathToMe() {
  if (!me || !me.active || !me.alive) return;

  me.hp = 0;
  me.alive = false;
  me.active = false;
  me.deaths += 1; // keep internal death sequencing stable
  me.deathSeq = (me.deathSeq || 0) + 1;

  me.killedBy = "";
  me.lastDeathWeapon = "command_kill";

  spawnDeathBurst(me.x, me.y);
  openDeathScreen();
}



function applyDirectDamageToMe(amount, attackerPid) {
  if (!me || !me.active || !me.alive) return;

  markCombat(); // prevents immediate regen

  const dmg = max(1, floor(amount));
  me.hp = max(0, me.hp - dmg);

  if (me.hp <= 0) {
    applyForcedDeathToMe(attackerPid);
  }
}


function applyDirectHealToMe(amount) {
  if (!me || !me.active || !me.alive) return;
  const heal = max(1, floor(amount));
  me.hp = min(me.maxHp || 100, me.hp + heal);
}

function processGuestDeathBursts() {
  for (const g of getLiveGuests()) {
    if (!g || !g.pid || !g.deathFx) continue;

    if (!deathFxTrack[g.pid]) {
      let maxId = 0;
      for (const fx of g.deathFx) if (fx && fx.id > maxId) maxId = fx.id;
      deathFxTrack[g.pid] = { lastId: maxId };
      continue;
    }

    const tr = deathFxTrack[g.pid];
    for (const fx of g.deathFx) {
      if (!fx || fx.id <= tr.lastId) continue;
      tr.lastId = max(tr.lastId, fx.id);
      remoteDeathBursts.push({ x: fx.x, y: fx.y, t: millis() });
    }
  }
}

function moveMe() {
  if (despawnRequestedAt > 0) return;

  let dx = 0, dy = 0;
  if (keyIsDown(87)) dy -= 1;
  if (keyIsDown(83)) dy += 1;
  if (keyIsDown(65)) dx -= 1;
  if (keyIsDown(68)) dx += 1;

  const speed = PLAYER_SPEED * (isAiming() ? ADS_SLOW_MULT : 1);

  if (dx !== 0 || dy !== 0) {
    markInputActivity(); // <- add this
    const m = sqrt(dx * dx + dy * dy);
    dx = (dx / m) * speed;
    dy = (dy / m) * speed;
  }

  const nx = constrain(me.x + dx, PLAYER_R, WORLD_W - PLAYER_R);
  if (!circleHitsObstacle(nx, me.y, PLAYER_R)) me.x = nx;

  const ny = constrain(me.y + dy, PLAYER_R, WORLD_H - PLAYER_R);
  if (!circleHitsObstacle(me.x, ny, PLAYER_R)) me.y = ny;

  const m = screenToWorld(mouseX, mouseY);
  me.a = atan2(m.y - me.y, m.x - me.x);
}


function spawnDeathBurst(x, y) {
  deathBursts.push({ x, y, t: millis() });

  me.deathFxSeq = (me.deathFxSeq || 0) + 1;
  me.deathFx.push({ id: me.deathFxSeq, x, y, t: millis() });
  if (me.deathFx.length > 30) me.deathFx.splice(0, me.deathFx.length - 30);
}


function drawDeathBursts() {
  const drawOne = (b) => {
    const age = millis() - b.t;
    const p = age / 320;
    const r1 = lerp(8, 42, p);
    const r2 = lerp(4, 24, p);
    const a = lerp(220, 0, p);

    noStroke();
    fill(255, 170, 60, a);
    circle(b.x, b.y, r1 * 2);
    fill(255, 230, 140, a * 0.8);
    circle(b.x, b.y, r2 * 2);
  };

  for (let i = deathBursts.length - 1; i >= 0; i--) {
    if (millis() - deathBursts[i].t > 320) deathBursts.splice(i, 1);
    else drawOne(deathBursts[i]);
  }

  for (let i = remoteDeathBursts.length - 1; i >= 0; i--) {
    if (millis() - remoteDeathBursts[i].t > 320) remoteDeathBursts.splice(i, 1);
    else drawOne(remoteDeathBursts[i]);
  }
}


function keyPressed() {
  markInputActivity();

  if (chatActive) {
    if (keyCode === ENTER) {
      closeChat(true);
      return false;
    }
    if (keyCode === ESCAPE) {
      closeChat(false);
      return false;
    }
    return;
  }

  if (key === "t" || key === "T") {
    openChat();
    return false;
  }

  if (keyCode === 32) {
    if (despawnRequestedAt > 0) return false;
    activateCharacterAbility();
    return false;
  }
  
  // Cancel grenade charge with B
  if ((key === "b" || key === "B") && grenadeCharging) {
    grenadeCharging = false;
    me.grenadeCharge = 0;
    showCenterNotif("Grenade canceled", 700);
    return false;
  }


  if ((key === "n" || key === "N") && me && me.active && me.alive) {
    requestDelayedDespawn();
    return false;
  }

  if ((key === "g" || key === "G") && me && me.active && me.alive) {
    if (despawnRequestedAt > 0) return false;
    if (!grenadeCharging) {
      grenadeCharging = true;
      grenadeChargeStart = millis();
    }
    return false;
  }

  if ((key === "r" || key === "R") && me && me.active && me.alive) {
    startReload();
    return false;
  }

  if ((key === "f" || key === "F") && me && me.active && me.alive) {
    me.activeSlot = (me.activeSlot === "primary") ? "secondary" : "primary";
    return false;
  }
}



function keyReleased() {
  markInputActivity();

  if (chatActive) return false;

  if (keyCode === TAB) {
    tabHeld = false;
    return false;
  }

  if (despawnRequestedAt > 0 && (key === "g" || key === "G")) {
    grenadeCharging = false;
    me.grenadeCharge = 0;
    return false;
  }

  if ((key === "g" || key === "G") && me && me.active && me.alive) {
    if (grenadeCharging) {
      const heldMs = millis() - grenadeChargeStart;
      grenadeCharging = false;
      throwGrenade(heldMs);
      me.grenadeCharge = 0;
    }
    return false;
  }
}




function drawAbilityCooldownBar(x, y, h) {
  if (!me || !me.active) return;

  const w = 12;
  const now = millis();

  const cdEnd = me.abilityCooldownEnd || 0;
  const activeEnd = me.abilityActiveUntil || 0;

  const fullCd =
    me.character === "ironclad" ? IRONCLAD_SHIELD_COOLDOWN_MS :
    me.character === "raze" ? RAZE_ABILITY_COOLDOWN_MS :
    me.character === "pierce" ? PIERCE_ABILITY_COOLDOWN_MS :
    VANTAGE_RECON_COOLDOWN_MS;

  let fillRatio = 1; // 0..1
  let fillCol = color(70, 220, 140); // ready (green)

  // Active state
  if (me.character === "raze") {
    const razeActive = !!me.razeUltActive || me.secondaryWeapon === "raze_blaster";
    if (razeActive) {
      // Goes down by 1/6 each shot
      const maxShots = max(1, WEAPONS.raze_blaster?.mag || 6);
      fillRatio = constrain((me.secondaryAmmo || 0) / maxShots, 0, 1);
      fillCol = color(90, 170, 255); // blue while active
    } else if (now < cdEnd) {
      const rem = cdEnd - now;
      fillRatio = constrain(1 - rem / max(1, fullCd), 0, 1);
      fillCol = color(255, 170, 70); // cooldown
    }
  } else {
    if (now < activeEnd) {
      // Active bar counts DOWN to 0
      const activeDur = max(1, me.abilityDurationMs || (
        me.character === "vantage" ? VANTAGE_RECON_DURATION_MS :
        me.character === "ironclad" ? IRONCLAD_SHIELD_DURATION_MS :
        PIERCE_ABILITY_DURATION_MS
      ));
      const remActive = activeEnd - now;
      fillRatio = constrain(remActive / activeDur, 0, 1);
      fillCol = color(90, 170, 255); // blue while active
    } else if (now < cdEnd) {
      // Cooldown fills up to ready
      const rem = cdEnd - now;
      fillRatio = constrain(1 - rem / max(1, fullCd), 0, 1);
      fillCol = color(255, 170, 70); // cooldown
    }
  }

  noStroke();
  fill(10, 14, 20, 210);
  rect(x, y, w, h, 6);

  fill(fillCol);
  const fh = h * fillRatio;
  rect(x, y + h - fh, w, fh, 6);
}

function getLiveGuests({ aliveOnly = false } = {}) {
  if (!guests || !Array.isArray(guests)) return [];

  const byPid = new Map();
  const nowEpoch = Date.now();

  for (let i = 0; i < guests.length; i++) {
    const g = guests[i];
    if (!g || !g.pid) continue;
    if (g.pid === me.pid) continue;
    if (aliveOnly && g.alive === false) continue;

    // AFK timeout hide
    const last = g.lastSeenEpoch || 0;
    if (last > 0 && (nowEpoch - last) > AFK_KICK_MS) continue;

    const prev = byPid.get(g.pid);
    if (!prev || (g.lastSeenEpoch || 0) > (prev.lastSeenEpoch || 0)) {
      byPid.set(g.pid, g);
    }
  }

  return Array.from(byPid.values());
}

function getCharacterCooldownMs(character) {
  if (character === "vantage") return VANTAGE_RECON_COOLDOWN_MS;
  if (character === "ironclad") return IRONCLAD_SHIELD_COOLDOWN_MS;
  if (character === "raze") return RAZE_ABILITY_COOLDOWN_MS;
  if (character === "pierce") return PIERCE_ABILITY_COOLDOWN_MS;
  return 0;
}

function buildObstaclesFFA() {
  obstacles = [];
  const margin = 80;
  const cols = 9;
  const rows = 6;
  const cellW = WORLD_W / (cols + 1);
  const cellH = WORLD_H / (rows + 1);

  for (let r = 1; r <= rows; r++) {
    for (let c = 1; c <= cols; c++) {
      const centerLaneX = (c === 5);
      const centerLaneY = (r === 3 || r === 4);
      if (centerLaneX && centerLaneY) continue;

      if ((r + c) % 2 === 0 || (c % 3 === 0 && r % 2 === 1)) {
        const w = (c % 2 === 0) ? 96 : 78;
        const h = (r % 2 === 0) ? 44 : 56;
        let x = c * cellW - w / 2;
        let y = r * cellH - h / 2;
        x = constrain(x, margin, WORLD_W - w - margin);
        y = constrain(y, margin, WORLD_H - h - margin);
        obstacles.push({ x, y, w, h });
      }
    }
  }

  obstacles.push({ x: 140, y: 180, w: 90, h: 42 });
  obstacles.push({ x: WORLD_W - 230, y: 180, w: 90, h: 42 });
  obstacles.push({ x: 140, y: WORLD_H - 222, w: 90, h: 42 });
  obstacles.push({ x: WORLD_W - 230, y: WORLD_H - 222, w: 90, h: 42 });
}

function buildObstaclesGoalRush() {
  obstacles = [];

  const midX = WORLD_W / 2;
  const midY = WORLD_H / 2;
  const laneGap = 190;

  // Midfield structures (forces lane play)
  obstacles.push({ x: midX - 220, y: midY - 28, w: 160, h: 56 });
  obstacles.push({ x: midX + 60, y: midY - 28, w: 160, h: 56 });

  // Top lane cover
  obstacles.push({ x: midX - 380, y: 230, w: 130, h: 52 });
  obstacles.push({ x: midX + 250, y: 230, w: 130, h: 52 });

  // Bottom lane cover
  obstacles.push({ x: midX - 380, y: WORLD_H - 282, w: 130, h: 52 });
  obstacles.push({ x: midX + 250, y: WORLD_H - 282, w: 130, h: 52 });

  // Red side defensive blocks
  obstacles.push({ x: 220, y: midY - laneGap, w: 120, h: 48 });
  obstacles.push({ x: 220, y: midY + laneGap - 48, w: 120, h: 48 });

  // Blue side defensive blocks
  obstacles.push({ x: WORLD_W - 340, y: midY - laneGap, w: 120, h: 48 });
  obstacles.push({ x: WORLD_W - 340, y: midY + laneGap - 48, w: 120, h: 48 });

  // Goal mouth blockers (leave center open for scoring)
  obstacles.push({ x: GOAL_W + 40, y: midY - GOAL_H / 2 - 70, w: 90, h: 44 });
  obstacles.push({ x: GOAL_W + 40, y: midY + GOAL_H / 2 + 26, w: 90, h: 44 });

  obstacles.push({ x: WORLD_W - GOAL_W - 130, y: midY - GOAL_H / 2 - 70, w: 90, h: 44 });
  obstacles.push({ x: WORLD_W - GOAL_W - 130, y: midY + GOAL_H / 2 + 26, w: 90, h: 44 });
}


function drawHealthAboveWeaponHud() {
  if (!me || !me.active) return;

  // Match drawWeaponHudApexStyle layout exactly
  const cardW = 240;
  const activeH = 66;
  const slimH = 28;
  const gap = 8;
  const pad = 14;

  const x = width - cardW - pad;
  const activeY = height - activeH - pad;
  const slimY = activeY - slimH - gap; // top of stacked weapon HUD

  // Health bar directly on top of stack
  const barH = 24;
  const y = slimY - barH - 4;

  noStroke();
  fill(12, 16, 24, 200);
  rect(x, y, cardW, barH, 8);

  const ratio = constrain((me.hp || 0) / (me.maxHp || 100), 0, 1);
  fill(ratio > 0.35 ? color(45, 223, 143) : color(255, 95, 95));
  rect(x + 6, y + 6, (cardW - 12) * ratio, barH - 12, 6);

  fill(20, 32, 66); // navy;
  textAlign(CENTER, CENTER);
  textSize(12);
  text(Math.round(me.hp) + " / " + me.maxHp, x + cardW / 2, y + barH / 2);
}


function drawMiniMap() {
  if (!me || !me.active) return;

  const mapW = 170;
  const mapH = 110;
  const x = 12;
  const y = 12;

  noStroke();
  fill(8, 12, 18, 190);
  rect(x, y, mapW, mapH, 8);

  const pad = 8;
  const ix = x + pad;
  const iy = y + pad;
  const iw = mapW - pad * 2;
  const ih = mapH - pad * 2;

  stroke(90, 105, 130);
  noFill();
  rect(ix, iy, iw, ih, 4);

  // Obstacles
  noStroke();
  fill(170, 130, 80, 220);
  for (const o of obstacles) {
    const ox = ix + (o.x / WORLD_W) * iw;
    const oy = iy + (o.y / WORLD_H) * ih;
    const ow = (o.w / WORLD_W) * iw;
    const oh = (o.h / WORLD_H) * ih;
    rect(ox, oy, ow, oh, 2);
  }

  // Self
  const px = ix + (me.x / WORLD_W) * iw;
  const py = iy + (me.y / WORLD_H) * ih;
  fill(26, 203, 141);
  circle(px, py, 7);

  // Recon: show all players, except invisible Vantage targets
  if (isReconActive()) {
    fill(255, 95, 95);
    for (const g of getLiveGuests()) {
      if (!g || !g.active || !g.alive) continue;
      if (typeof isVantageInvisibleToViewer === "function" && isVantageInvisibleToViewer(g, false)) continue;

      const gx = ix + (g.x / WORLD_W) * iw;
      const gy = iy + (g.y / WORLD_H) * ih;
      circle(gx, gy, 6);
    }
  }
}



function drawClassicHudTopCenter() {
  if (!tabHeld) return;

  let alive = (me.active && me.alive ? 1 : 0);
  for (const g of getLiveGuests({ aliveOnly: true })) {
    if (g.active === false) continue;
    alive++;
  }

  const w = 520;
  const h = 112;
  const x = width / 2 - w / 2;
  const y = 12;

  noStroke();
  fill(8, 12, 18, 205);
  rect(x, y, w, h, 10);

  fill(255);
  textAlign(LEFT, TOP);
  textSize(14);

  const hpText = (Math.round(me.hp * 10) / 10).toFixed(1);
  const charName = CHARACTERS[me.character]?.name || "Unknown";
  const acc = statShotsFired > 0 ? ((statShotsHit / statShotsFired) * 100).toFixed(1) + "%" : "0.0%";

  // Real K/D (command kills/deaths excluded by your existing tracking)
  const realKills = me.kills || 0;
  const realDeaths = statRealDeaths || 0;
  const kd = (realKills / Math.max(1, realDeaths)).toFixed(2);

  text(`Room: ${ROOM}`, x + 12, y + 10);
  text(`Alive: ${alive}`, x + 170, y + 10);
  text(`Character: ${charName}`, x + 280, y + 10);

  text(`HP: ${hpText}/${me.maxHp}`, x + 12, y + 36);
  text(`Kills: ${realKills}`, x + 170, y + 36);
  text(`Deaths: ${realDeaths}`, x + 280, y + 36);

  text(`K/D: ${kd}`, x + 12, y + 62);
  text(`Best Streak: ${statBestStreak}`, x + 170, y + 62);
  text(`Accuracy: ${acc}`, x + 280, y + 62);
}

function drawTerrain() {
  // world floor panel
  noStroke();
  fill(28, 34, 46);
  rect(0, 0, WORLD_W, WORLD_H);

  // grid across full world
  stroke(42, 52, 70);
  strokeWeight(1);
  for (let x = 0; x <= WORLD_W; x += 40) line(x, 0, x, WORLD_H);
  for (let y = 0; y <= WORLD_H; y += 40) line(0, y, WORLD_W, y);

  // world border
  stroke(80, 95, 120);
  noFill();
  rect(0, 0, WORLD_W, WORLD_H);

  // wooden obstacles
  noStroke();
  for (const o of obstacles) {
    fill(196, 146, 88);
    rect(o.x, o.y, o.w, o.h, 6);

    fill(224, 176, 112);
    rect(o.x + 3, o.y + 3, o.w - 6, 9, 4);

    fill(145, 100, 56);
    rect(o.x + 3, o.y + o.h - 11, o.w - 6, 8, 4);

    fill(167, 119, 70, 170);
    rect(o.x + o.w / 2 - 2, o.y + 6, 4, o.h - 12, 2);
  }
}

function isSpawnProtected(p) {
  if (!p) return false;

  if (p.pid === me.pid) {
    return (me.spawnProtectedUntil || 0) > millis();
  }

  return (p.spawnProtectedMsLeft || 0) > 0;
}

function announceMyDeath(killerPid, weapon) {
  let killer = null;
  for (let i = 0; i < guests.length; i++) {
    const p = guests[i];
    if (p && p.pid === killerPid) {
      killer = p;
      break;
    }
  }

  const killerName = (killer && killer.name) ? killer.name : "Player";
  const victimName = (me && me.name) ? me.name : "Player";

  pushKillFeed(killerName + " " + weaponVerb(weapon) + " " + victimName);
  showCenterNotif("Killed by " + killerName);
}



function weaponVerb(weapon) {
  if (weapon === "sniper") return "sniped";
  if (weapon === "shotgun") return "blasted";
  if (weapon === "smg") return "sprayed";
  if (weapon === "ar") return "eliminated";
  if (weapon === "grenade") return "blew up";
  return "eliminated";
}

function addKillEvent(killerName, victimName, weapon, killerPid, victimPid) {
  me.killEventSeq = (me.killEventSeq || 0) + 1;
  const ev = {
    id: me.killEventSeq,
    killerName,
    victimName,
    weapon,
    killerPid,
    victimPid,
    t: millis()
  };
  me.killEvents.push(ev);
  if (me.killEvents.length > 40) me.killEvents.splice(0, me.killEvents.length - 40);
}

function pushKillFeed(text) {
  chatFeed.push({ text: text, t: millis() });
}



function showCenterNotif(text, ms) {
  centerNotif = text;
  centerNotifUntil = millis() + (ms || 1600);
}


function updateKillFeedFromGuests() {
  const byPid = new Map();

  // Read from raw guests, not getLiveGuests()
  for (let i = 0; i < guests.length; i++) {
    const g = guests[i];
    if (!g || !g.pid) continue;
    if (g.pid === me.pid) continue;

    // keep latest copy per pid
    const prev = byPid.get(g.pid);
    if (!prev || (g.lastSeen || 0) > (prev.lastSeen || 0)) {
      byPid.set(g.pid, g);
    }
  }

  for (const g of byPid.values()) {
    if (!g.killEvents) continue;

    for (const ev of g.killEvents) {
      if (!ev) continue;
      const key = `${g.pid}:${ev.id}`;
      if (seenKillEvents[key]) continue;
      seenKillEvents[key] = true;

      const line = `${ev.killerName} ${weaponVerb(ev.weapon)} ${ev.victimName}`;
      pushKillFeed(line);

      if (ev.killerPid === me.pid) showCenterNotif(`Eliminated ${ev.victimName}`);
      if (ev.victimPid === me.pid) showCenterNotif(`Killed by ${ev.killerName}`);
    }
  }

  const now = millis();
}

function drawCenterNotif() {
  if (!centerNotif || millis() > centerNotifUntil) return;

  const w = 360;
  const h = 34;
  const x = width / 2 - w / 2;
  const y = height - 56;

  noStroke();
  fill(0, 180);
  rect(x, y, w, h, 8);

  fill(255);
  textAlign(CENTER, CENTER);
  textSize(20);
  text(centerNotif, width / 2, y + h / 2 + 1);
}


function shootIfNeeded() {
  if (isSpawnProtected(me)) return;
  if (!mouseIsPressed) return;
  if (despawnRequestedAt > 0) return;

  const slot = me.activeSlot || "primary";
  const weaponKey = (slot === "secondary") ? (me.secondaryWeapon || "pistol") : (me.weapon || "ar");
  const w = WEAPONS[weaponKey] || WEAPONS.ar;

  const reloading = (slot === "secondary") ? me.secondaryReloading : me.reloading;
  if (reloading) return;

  const ammo = (slot === "secondary") ? me.secondaryAmmo : me.ammo;
  if (ammo <= 0) {
    if (weaponKey === "raze_blaster") endRazeUltAndStartCooldown();
    else startReload();
    return;
  }

  if (millis() - lastShotAt < w.cooldown) return;
  lastShotAt = millis();
  markCombat();

  let baseAngle = me.a;

  // Raze lock aim: keep lock even through walls; bullets curve in flight
  if (weaponKey === "raze_blaster") {
    const locked = getRazeLockTarget();
    if (locked) {
      baseAngle = atan2(locked.y - me.y, locked.x - me.x);
      me.a = baseAngle;
    }
  }

  for (let i = 0; i < w.pellets; i++) {
    const off = w.spread === 0 ? 0 : random(-w.spread, w.spread);
    fireProjectile(baseAngle + off, weaponKey);
  }

  if (slot === "secondary") {
    me.secondaryAmmo -= 1;
    if (me.secondaryAmmo <= 0) {
      if (weaponKey === "raze_blaster") endRazeUltAndStartCooldown();
      else startReload();
    }
  } else {
    me.ammo -= 1;
    if (me.ammo <= 0) startReload();
  }

  if (me.shots.length > 120) me.shots.splice(0, me.shots.length - 120);
}

function fireProjectile(angle, weaponKey) {
  const w = WEAPONS[weaponKey] || WEAPONS.ar;
  if (typeof me.shotSeq !== "number") me.shotSeq = 0;

  const lockTarget = (weaponKey === "raze_blaster") ? getRazeLockTarget() : null;
  const isLauncher = weaponKey === "grenade_launcher";
  const isFlame = weaponKey === "flamethrower";

  // flamethrower emits 2 light particles per shot for smoothness
  const flameCount = isFlame ? 4 : 1;

  for (let n = 0; n < flameCount; n++) {
    me.shotSeq += 1;
    const a = isFlame ? angle + random(-w.spread, w.spread) : angle;

    const shot = {
      id: me.shotSeq,
      owner: me.pid,
      x: me.x + cos(a) * (PLAYER_R + 6),
      y: me.y + sin(a) * (PLAYER_R + 6),
      a,
      weapon: weaponKey,
      damage: w.damage,
      speed: w.speed,
      range: w.range,
      wallPierce: (me.character === "pierce" && millis() < (me.abilityActiveUntil || 0)),
      homePid: lockTarget ? lockTarget.pid : "",
      homeTurnRate: lockTarget ? RAZE_LOCK_TURN_RATE : 0,

      explosive: isLauncher,
      blastRadius: isLauncher ? 95 : 0,
      blastDamage: isLauncher ? 75 : 0,

      isFlame,
      ttlMs: isFlame ? FLAME_PARTICLE_LIFE_MS : 0,
      flameR: isFlame ? FLAME_PARTICLE_R : 0,

      t: millis()
    };

    me.shots.push(shot);
    myBullets.push(makeBulletFromShot(shot));
  }

  statShotsFired += 1;
}


function getRayHitPoint(x, y, ang, maxDist) {
  const x2 = x + cos(ang) * maxDist;
  const y2 = y + sin(ang) * maxDist;

  let bestT = 1;

  // obstacles
  for (const o of obstacles) {
    const t = segmentRectHitT(x, y, x2, y2, o);
    if (t !== null && t < bestT) bestT = t;
  }

  // world border
  const worldRect = { x: 0, y: 0, w: WORLD_W, h: WORLD_H };
  const bt = segmentRectHitT(x, y, x2, y2, worldRect);
  if (bt !== null && bt < bestT) bestT = bt;

  return {
    x: x + (x2 - x) * bestT,
    y: y + (y2 - y) * bestT
  };
}

function segmentRectHitT(x1, y1, x2, y2, r) {
  let best = null;
  const l = r.x, rr = r.x + r.w, t = r.y, b = r.y + r.h;
  const edges = [
    [l, t, rr, t],
    [rr, t, rr, b],
    [rr, b, l, b],
    [l, b, l, t]
  ];

  for (const e of edges) {
    const tt = segmentSegmentT(x1, y1, x2, y2, e[0], e[1], e[2], e[3]);
    if (tt !== null && (best === null || tt < best)) best = tt;
  }

  return best;
}

function segmentSegmentT(x1, y1, x2, y2, x3, y3, x4, y4) {
  const den = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4);
  if (abs(den) < 1e-9) return null;

  const t = ((x1 - x3) * (y3 - y4) - (y1 - y3) * (x3 - x4)) / den;
  const u = ((x1 - x3) * (y1 - y2) - (y1 - y3) * (x1 - x2)) / den;

  if (t >= 0 && t <= 1 && u >= 0 && u <= 1) return t;
  return null;
}

function drawVisibilityMask() {
  if (!me || !me.active || !me.alive || screenMode !== "playing") return;
  if (isReconActive() || isPierceActive()) return;

  fogLayer.clear();
  fogLayer.noStroke();
  fogLayer.fill(0, 0, 0, VIS_DARK_ALPHA);
  fogLayer.rect(0, 0, WORLD_W, WORLD_H);

  const weaponKey = getActiveWeaponKey();
  const weapon = WEAPONS[weaponKey] || WEAPONS.ar;
  const aiming = isAiming();

  let sightRadius = VIS_RADIUS;
  if (
    aiming &&
    weaponKey !== "shotgun" &&
    weaponKey !== "sawedoff" &&
    weaponKey !== "flamethrower"
  ) {
    sightRadius = weapon.range;
  }



  const hitObstacleIds = new Set();
  const points = [];

  for (let i = 0; i < VIS_RAYS; i++) {
    const ang = (TWO_PI * i) / VIS_RAYS;
    const hit = getVisibilityRayHit(me.x, me.y, ang, sightRadius);
    points.push(hit);
    if (hit.obstacleIndex >= 0) hitObstacleIds.add(hit.obstacleIndex);
  }

  fogLayer.erase();
  fogLayer.beginShape();
  for (const p of points) fogLayer.vertex(p.x, p.y);
  fogLayer.endShape(CLOSE);

  for (const idx of hitObstacleIds) {
    const o = obstacles[idx];
    fogLayer.rect(o.x - 1, o.y - 1, o.w + 2, o.h + 2, 6);
  }

  fogLayer.noErase();
  image(fogLayer, 0, 0);
}

function getPelletAngles(baseAngle, weaponKey) {
  const w = WEAPONS[weaponKey] || WEAPONS.ar;

  if (weaponKey !== "shotgun" || w.pellets <= 1) {
    return [baseAngle];
  }

  const angles = [];
  const n = w.pellets;
  for (let i = 0; i < n; i++) {
    const t = (n === 1) ? 0.5 : i / (n - 1);   // 0..1
    const off = lerp(-w.spread, w.spread, t);  // fixed pattern
    angles.push(baseAngle + off);
  }
  return angles;
}

function drawGrenadeAimPreview() {
  if (!me || !me.active || !me.alive || !grenadeCharging) return;

  // hide preview while grenade is on cooldown
  if (millis() < (me.grenadeCooldownEnd || 0)) return;

  const heldMs = constrain(millis() - grenadeChargeStart, 0, GRENADE_MAX_CHARGE_MS);
  const power = heldMs / GRENADE_MAX_CHARGE_MS;

  const throwDist = lerp(GRENADE_MIN_THROW, GRENADE_RANGE, power);
  const a = me.a || 0;

  const sx = me.x + cos(a) * (PLAYER_R + 8);
  const sy = me.y + sin(a) * (PLAYER_R + 8);

  let ex = sx + cos(a) * throwDist;
  let ey = sy + sin(a) * throwDist;

  ex = constrain(ex, 0, WORLD_W);
  ey = constrain(ey, 0, WORLD_H);

  stroke(120, 220, 120, 220);
  strokeWeight(2);
  line(sx, sy, ex, ey);

  noStroke();
  fill(120, 220, 120, 220);
  circle(ex, ey, 14);

  fill(255);
  textAlign(CENTER);
  textSize(12);
  text(floor(power * 100) + "%", ex, ey - 12);
}


function throwGrenade(heldMs = 0) {
  if (millis() - lastGrenadeAt < GRENADE_COOLDOWN_MS) return;
  lastGrenadeAt = millis();

  me.grenadeCooldownStart = millis();
  me.grenadeCooldownEnd = me.grenadeCooldownStart + GRENADE_COOLDOWN_MS;

  const clamped = constrain(heldMs, 0, GRENADE_MAX_CHARGE_MS);
  const power = clamped / GRENADE_MAX_CHARGE_MS;

  const throwDist = lerp(GRENADE_MIN_THROW, GRENADE_RANGE, power);
  const throwSpeed = lerp(1.2, GRENADE_SPEED, power);

  me.grenadeSeq = (me.grenadeSeq || 0) + 1;
  const a = me.a || 0;

  const gLocal = {
    id: me.grenadeSeq,
    owner: me.pid,
    x: me.x + cos(a) * (PLAYER_R + 8),
    y: me.y + sin(a) * (PLAYER_R + 8),
    vx: cos(a) * throwSpeed,
    vy: sin(a) * throwSpeed,
    remain: throwDist,
    explodeAt: millis() + GRENADE_FUSE_MS
  };

  // Shared packet: do NOT send absolute explodeAt (clock mismatch)
  me.grenades.push({
    id: gLocal.id,
    owner: gLocal.owner,
    x: gLocal.x,
    y: gLocal.y,
    vx: gLocal.vx,
    vy: gLocal.vy,
    remain: gLocal.remain,
    fuseMs: GRENADE_FUSE_MS
  });

  if (me.grenades.length > 40) {
    me.grenades.splice(0, me.grenades.length - 40);
  }

  myGrenades.push({ ...gLocal });
}



function processGuestShotsForDamage() {
  if (!me.active || !me.alive) return;

  for (const g of getLiveGuests({ aliveOnly: true })) {
    if (!g.shots) continue;
    const sid = g.pid;

    if (!shooterTrack[sid]) {
      let maxId = 0;
      for (const s of g.shots) if (s && s.id > maxId) maxId = s.id;
      shooterTrack[sid] = { lastId: maxId };
      continue;
    }

    const tr = shooterTrack[sid];
    for (const s of g.shots) {
      if (!s || s.id <= tr.lastId) continue;
      tr.lastId = max(tr.lastId, s.id);
      guestBullets.push(makeBulletFromShot(s));
    }
  }
}

function processGuestGrenades() {
  for (const g of getLiveGuests()) {
    if (!g || !g.grenades) continue;
    const sid = g.pid;
    if (!sid || sid === me.pid) continue;

    if (!grenadeTrack[sid]) {
      let maxId = 0;
      for (const gr of g.grenades) if (gr && gr.id > maxId) maxId = gr.id;
      grenadeTrack[sid] = { lastId: maxId };
      continue;
    }

    const tr = grenadeTrack[sid];
    for (const gr of g.grenades) {
      if (!gr || gr.id <= tr.lastId) continue;
      tr.lastId = max(tr.lastId, gr.id);

      // Build local runtime grenade with local explodeAt
      guestGrenades.push({
        id: gr.id,
        owner: gr.owner || sid,
        x: gr.x,
        y: gr.y,
        vx: gr.vx,
        vy: gr.vy,
        remain: gr.remain,
        explodeAt: millis() + (gr.fuseMs || GRENADE_FUSE_MS)
      });
    }
  }
}



function makeBulletFromShot(shot) {
  const speed = shot.speed || 10;
  const range = shot.range || 800;

  return {
    x: shot.x,
    y: shot.y,
    a: shot.a || 0,
    vx: cos(shot.a) * speed,
    vy: sin(shot.a) * speed,
    remain: range,
    travel: 0,
    damage: shot.damage || 10,
    owner: shot.owner || "",
    weapon: shot.weapon || "ar",
    wallPierce: !!shot.wallPierce,
    homePid: shot.homePid || "",
    homeTurnRate: Number(shot.homeTurnRate || 0),

    explosive: !!shot.explosive,
    blastRadius: shot.blastRadius || 0,
    blastDamage: shot.blastDamage || 0,

    isFlame: !!shot.isFlame,
    flameR: shot.flameR || 0,
    bornAt: millis(),
    ttlMs: shot.ttlMs || 0
  };
}





function updateBullets() {
  const now = millis();
  const liveGuests = getLiveGuests({ aliveOnly: true });

  // My bullets
  for (let i = myBullets.length - 1; i >= 0; i--) {
    const b = myBullets[i];
    const px = b.x, py = b.y;

    if (!b.isFlame) steerBulletTowardPid(b);

    b.x += b.vx;
    b.y += b.vy;

    const stepDist = sqrt(b.vx * b.vx + b.vy * b.vy);
    b.remain -= stepDist;
    b.travel = (b.travel || 0) + stepDist;

    const hitWall = b.wallPierce ? false : segmentHitsObstacle(px, py, b.x, b.y);

    // Flame particles: pass through players, stop on wall/range/life
    if (b.isFlame) {
      const done = hitWall || b.remain <= 0 || (now - b.bornAt) > (b.ttlMs || 0) || outOfBounds(b.x, b.y);
      if (done) myBullets.splice(i, 1);
      continue;
    }

    let hitPlayer = false;
    for (const g of liveGuests) {
      if (pointToSegmentDistance(g.x, g.y, px, py, b.x, b.y) <= PLAYER_R + BULLET_R) {
        hitPlayer = true;
        statShotsHit += 1;

        if (b.weapon === "raze_blaster" && g && g.pid) {
          razeLockPid = g.pid;
          g._lockKillsAtAcquire = g.kills || 0;
        }

        if (!b.explosive && g.active && g.alive && !isSpawnProtected(g)) {
          let dmg = b.damage || 10;
          if (b.weapon === "sniper") {
            const maxR = WEAPONS.sniper.range || 1300;
            const t = constrain((b.travel || 0) / maxR, 0, 1);
            if (t <= 0.5) dmg = round(lerp(50, 150, t / 0.5));
            else dmg = round(lerp(150, 300, (t - 0.5) / 0.5));
          }
          chargeAbilityFromDamage(dmg);
        }
        break;
      }
    }

    const shouldRemove = (b.remain <= 0 || hitWall || hitPlayer || outOfBounds(b.x, b.y));
    if (shouldRemove) {
      if (b.explosive) explodeLauncherRound(b, b.x, b.y, false);
      myBullets.splice(i, 1);
    }
  }

  // Guest bullets
  for (let i = guestBullets.length - 1; i >= 0; i--) {
    const b = guestBullets[i];
    const px = b.x, py = b.y;

    if (!b.isFlame) steerBulletTowardPid(b);

    b.x += b.vx;
    b.y += b.vy;

    const stepDist = sqrt(b.vx * b.vx + b.vy * b.vy);
    b.remain -= stepDist;
    b.travel = (b.travel || 0) + stepDist;

    const hitWall = b.wallPierce ? false : segmentHitsObstacle(px, py, b.x, b.y);

    // Flame particles: pass through players, damage me on tick while touching fire
    if (b.isFlame) {
      if (me.active && me.alive && !isSpawnProtected(me)) {
        const hitR = PLAYER_R + (b.flameR || FLAME_PARTICLE_R);
        if (pointToSegmentDistance(me.x, me.y, px, py, b.x, b.y) <= hitR) {
          const key = b.owner || "unknown";
          const last = flameTickMeByOwner[key] || 0;
          if (now - last >= FLAME_TICK_MS) {
            flameTickMeByOwner[key] = now;
            markCombat();

            const finalDmg = FLAME_DAMAGE * getIncomingDamageMultiplier();
            me.hp = max(0, me.hp - finalDmg);

            if (me.hp <= 0) {
              me.alive = false;
              me.active = false;
              me.deaths += 1;
              statRealDeaths += 1;
              me.deathSeq = (me.deathSeq || 0) + 1;
              me.killedBy = b.owner || "";
              me.lastDeathWeapon = "flamethrower";
              spawnDeathBurst(me.x, me.y);
              announceMyDeath(b.owner || "", "flamethrower");
              openDeathScreen();
            }
          }
        }
      }

      const done = hitWall || b.remain <= 0 || (now - b.bornAt) > (b.ttlMs || 0) || outOfBounds(b.x, b.y);
      if (done) guestBullets.splice(i, 1);
      continue;
    }

    let hitMe = false;
    if (!b.explosive && me.active && me.alive) {
      if (pointToSegmentDistance(me.x, me.y, px, py, b.x, b.y) <= PLAYER_R + BULLET_R) {
        hitMe = true;
        if (!isSpawnProtected(me)) {
          markCombat();

          let dmg = b.damage || 10;
          if (b.weapon === "sniper") {
            const maxR = WEAPONS.sniper.range || 1300;
            const t = constrain((b.travel || 0) / maxR, 0, 1);
            if (t <= 0.5) dmg = round(lerp(50, 150, t / 0.5));
            else dmg = round(lerp(150, 300, (t - 0.5) / 0.5));
          }

          const finalDmg = round(dmg * getIncomingDamageMultiplier());
          me.hp = max(0, me.hp - finalDmg);

          if (me.hp <= 0) {
            me.alive = false;
            me.active = false;
            me.deaths += 1;
            statRealDeaths += 1;
            me.deathSeq = (me.deathSeq || 0) + 1;
            me.killedBy = b.owner || "";
            me.lastDeathWeapon = b.weapon || "ar";
            spawnDeathBurst(me.x, me.y);
            announceMyDeath(b.owner || "", b.weapon || "ar");
            openDeathScreen();
          }
        }
      }
    }

    const shouldRemove = (b.remain <= 0 || hitWall || hitMe || outOfBounds(b.x, b.y));
    if (shouldRemove) {
      if (b.explosive) explodeLauncherRound(b, b.x, b.y, true);
      guestBullets.splice(i, 1);
    }
  }
}


function markInputActivity() {
  lastInputAt = Date.now();
}


function forceAfkToSpawn() {
  cornerDangerStartAt = 0;
  afkGraceUntil = 0;
  me.alive = false;
  me.active = false;
  me.spawnProtected = false;
  me.spawnProtectedMsLeft = 0;
  me.spawnProtectedUntil = 0;

  me.shots = [];
  me.grenades = [];
  myBullets = [];
  guestBullets = [];
  myGrenades = [];
  guestGrenades = [];
  explosions = [];

  screenMode = "start";
  infoOpen = false;
  subP.html("Enter your name, select a character, then click a weapon to spawn.");
  showMenu(true);
}

function isGuestAfkTimedOut(g) {
  const t = g.lastSeenEpoch || 0;
  if (!t) return false;
  return (Date.now() - t) > AFK_KICK_MS;
}

function updateGrenades() {
  const now = millis();
  const step = min(deltaTime, 33) / 16.6667; // frame-rate independent

  // My grenades
  for (let i = myGrenades.length - 1; i >= 0; i--) {
    const g = myGrenades[i];
    const dx = g.vx * step;
    const dy = g.vy * step;

    g.x += dx;
    g.y += dy;
    g.remain -= sqrt(dx * dx + dy * dy);

    if (now >= g.explodeAt || g.remain <= 0 || outOfBounds(g.x, g.y)) {
      explosions.push({ x: g.x, y: g.y, t: now });

      if (me.active && me.alive && !isSpawnProtected(me)) {
        const d = dist(me.x, me.y, g.x, g.y);
        if (d <= GRENADE_BLAST_RADIUS) {
          markCombat();
          const dmg = round(map(d, 0, GRENADE_BLAST_RADIUS, 100, 50, true));
          const finalDmg = round(dmg * getIncomingDamageMultiplier());
          me.hp = max(0, me.hp - finalDmg);

          if (me.hp <= 0) {
            me.alive = false;
            me.active = false;
            me.deaths += 1;
            statRealDeaths += 1;
            me.deathSeq = (me.deathSeq || 0) + 1;
            me.killedBy = g.owner || me.pid;
            me.lastDeathWeapon = "grenade";

            spawnDeathBurst(me.x, me.y);
            announceMyDeath(g.owner || me.pid, "grenade");
            openDeathScreen();
          }
        }
      }

      myGrenades.splice(i, 1);
    }
  }

  // Guest grenades
  for (let i = guestGrenades.length - 1; i >= 0; i--) {
    const g = guestGrenades[i];
    const dx = g.vx * step;
    const dy = g.vy * step;

    g.x += dx;
    g.y += dy;
    g.remain -= sqrt(dx * dx + dy * dy);

    let exploded = false;
    if (now >= g.explodeAt || g.remain <= 0 || outOfBounds(g.x, g.y)) {
      exploded = true;
      explosions.push({ x: g.x, y: g.y, t: now });

      if (me.active && me.alive && !isSpawnProtected(me)) {
        const d = dist(me.x, me.y, g.x, g.y);
        if (d <= GRENADE_BLAST_RADIUS) {
          markCombat();
          const dmg = round(map(d, 0, GRENADE_BLAST_RADIUS, 100, 50, true));
          const finalDmg = round(dmg * getIncomingDamageMultiplier());
          me.hp = max(0, me.hp - finalDmg);

          if (me.hp <= 0) {
            me.alive = false;
            me.active = false;
            me.deaths += 1;
            statRealDeaths += 1;
            me.deathSeq = (me.deathSeq || 0) + 1;
            me.killedBy = g.owner || "";
            me.lastDeathWeapon = "grenade";

            spawnDeathBurst(me.x, me.y);
            announceMyDeath(g.owner || "", "grenade");
            openDeathScreen();
          }
        }
      }
    }

    if (exploded) guestGrenades.splice(i, 1);
  }

  for (let i = explosions.length - 1; i >= 0; i--) {
    if (now - explosions[i].t > 260) explosions.splice(i, 1);
  }
}

function updateKillCredits() {
  for (const g of guests) {
    if (!g || !g.pid || g.pid === me.pid) continue;

    const seq = g.deathSeq || 0;

    if (deathTrack[g.pid] === undefined) {
      deathTrack[g.pid] = seq;
      continue;
    }

    if (seq > deathTrack[g.pid]) {
      const weapon = g.lastDeathWeapon || "ar"; // declare first

      if (weapon === "command_kill" || weapon === "command_forcerespawn") {
        deathTrack[g.pid] = seq;
        continue;
      }

      const killerPid = g.killedBy || "";
      const victimName = g.name || "Player";

      let killer = null;
      if (killerPid === me.pid) killer = me;
      else killer = guests.find((p) => p && p.pid === killerPid);

      const killerName = (killer && killer.name) ? killer.name : "Player";
      const line = killerName + " " + weaponVerb(weapon) + " " + victimName;
      pushKillFeed(line);

      if (killerPid === me.pid) {
        me.kills = (me.kills || 0) + 1;
        statCurrentStreak += 1;
        if (statCurrentStreak > statBestStreak) statBestStreak = statCurrentStreak;
        showCenterNotif("Eliminated " + victimName);
      }

      if (g.pid === me.pid) {
        showCenterNotif("Killed by " + killerName);
      }

      deathTrack[g.pid] = seq;
    }
  }
}

function chargeAbilityNow() {
  if (!me) return;
  me.abilityCooldownEnd = 0; // instantly ready
  pushLocalChatLine("Ability charged.");
}

function drawGrenadesAndExplosions() {
  noStroke();

  fill(90, 220, 90);
  for (const g of myGrenades) circle(g.x, g.y, 10);

  fill(220, 120, 70);
  for (const g of guestGrenades) circle(g.x, g.y, 10);

  for (const e of explosions) {
    const age = millis() - e.t;
    const r = map(age, 0, 260, 18, GRENADE_BLAST_RADIUS * 1.1, true);
    fill(255, 170, 70, map(age, 0, 260, 180, 0, true));
    circle(e.x, e.y, r * 2);
  }
}

function circleHitsObstacle(cx, cy, r) {
  for (const o of obstacles) {
    const nx = constrain(cx, o.x, o.x + o.w);
    const ny = constrain(cy, o.y, o.y + o.h);
    if (dist(cx, cy, nx, ny) < r) return true;
  }
  return false;
}

function segmentHitsObstacle(x1, y1, x2, y2) {
  for (const o of obstacles) {
    if (segmentIntersectsRect(x1, y1, x2, y2, o)) return true;
  }
  return false;
}

function segmentIntersectsRect(x1, y1, x2, y2, r) {
  if (pointInRect(x1, y1, r) || pointInRect(x2, y2, r)) return true;
  const l = r.x, rr = r.x + r.w, t = r.y, b = r.y + r.h;
  return (
    lineLine(x1, y1, x2, y2, l, t, rr, t) ||
    lineLine(x1, y1, x2, y2, rr, t, rr, b) ||
    lineLine(x1, y1, x2, y2, rr, b, l, b) ||
    lineLine(x1, y1, x2, y2, l, b, l, t)
  );
}

function pointInRect(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

function lineLine(x1, y1, x2, y2, x3, y3, x4, y4) {
  const den = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4);
  if (den === 0) return false;
  const t = ((x1 - x3) * (y3 - y4) - (y1 - y3) * (x3 - x4)) / den;
  const u = ((x1 - x3) * (y1 - y2) - (y1 - y3) * (x1 - x2)) / den;
  return t >= 0 && t <= 1 && u >= 0 && u <= 1;
}

function pointToSegmentDistance(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const ls = dx * dx + dy * dy;
  if (ls === 0) return dist(px, py, x1, y1);
  let t = ((px - x1) * dx + (py - y1) * dy) / ls;
  t = constrain(t, 0, 1);
  const cx = x1 + t * dx;
  const cy = y1 + t * dy;
  return dist(px, py, cx, cy);
}

function outOfBounds(x, y) {
  return x < -40 || x > WORLD_W + 40 || y < -40 || y > WORLD_H + 40;
}


function drawPlayers() {
  for (const p of getLiveGuests({ aliveOnly: true })) {
    if (p.active === false) continue;

    const hidden = isVantageInvisibleToViewer(p, false);

    if (hidden) {
      // draw only ability VFX (rings), not body/name/hp
      drawCharacterAbilityVfx(p);
      continue;
    }

    drawPlayer(p, false);
  }

  if (me.active && me.alive) {
    drawPlayer(me, true);
  }
}


function drawGrenadeCooldownBar(x, y, startMs, endMs) {
  const w = 56;
  const h = 6;

  const total = max(1, endMs - startMs);
  const rem = constrain((endMs - millis()) / total, 0, 1);
  const done = 1 - rem;

  noStroke();
  fill(30, 30, 30, 180);
  rect(x - w / 2, y, w, h, 3);

  fill(90, 170, 255);
  rect(x - w / 2, y, w * done, h, 3);
}

function drawPlayer(p, isMe) {
  const abilityActive = isAbilityActiveForPlayer(p);

  push();
  translate(p.x, p.y);
  rotate(p.a || 0);

  let bodyCol = getCharacterColor(p, isMe);
  if (abilityActive && p.character === "vantage") bodyCol = "#7ee8ff";
  if (abilityActive && p.character === "raze") bodyCol = "#ff9b6b";
  if (abilityActive && p.character === "pierce") bodyCol = "#d6b3ff";

  noStroke();
  fill(bodyCol);
  circle(0, 0, PLAYER_R * 2);

  let shownWeapon = p.weapon || "ar";
  if ((p.activeSlot || "primary") === "secondary") {
    shownWeapon = p.secondaryWeapon || "pistol";
  }
  drawWeaponModel(shownWeapon, p.character || "vantage", abilityActive);
  pop();

  // Character-specific active VFX
  drawCharacterAbilityVfx(p);

  if (isSpawnProtected(p)) {
    noFill();
    stroke(120, 220, 255);
    strokeWeight(2);
    circle(p.x, p.y, PLAYER_R * 2 + 10);
  }

  if (p.character === "ironclad" && abilityActive) {
    noFill();
    stroke(90, 170, 255);
    strokeWeight(3);
    circle(p.x, p.y, PLAYER_R * 2 + 18);
  }

  noStroke();
  fill(255);
  textAlign(CENTER);
  textSize(13);
  text((p.name || "Player"), p.x, p.y - 50);

  drawHealthBar(p.x, p.y - 24, p.hp, p.maxHp);

  if (isMe) {
    if ((me.activeSlot || "primary") === "secondary") {
      drawAmmoBar(p.x, p.y - 34, {
        ammo: me.secondaryAmmo,
        maxAmmo: me.secondaryMaxAmmo,
        reloading: me.secondaryReloading,
        reloadStart: me.secondaryReloadStart,
        reloadEnd: me.secondaryReloadEnd
      });
    } else {
      drawAmmoBar(p.x, p.y - 34, me);
    }

    const now = millis();
    const cdEnd = p.grenadeCooldownEnd || 0;
    const cdStart = p.grenadeCooldownStart || 0;
    if (now < cdEnd) drawGrenadeCooldownBar(p.x, p.y + 16, cdStart, cdEnd);
    else drawGrenadeChargeBar(p.x, p.y + 16, p.grenadeCharge || 0, true);
  }
}


function isAbilityActiveForPlayer(p) {
  if (!p) return false;

  // Raze uses weapon-state ult
  if (p.character === "raze") {
    return !!p.razeUltActive || p.secondaryWeapon === "raze_blaster";
  }

  // Local player: safe to use local millis clock
  if (p.pid === me.pid) {
    return millis() < (p.abilityActiveUntil || 0);
  }

  // Remote player: use synced countdown value
  return (p.abilityMsLeft || 0) > 0;
}

function drawWeaponModel(weapon, character, abilityActive) {
  noStroke();

  if (weapon === "raze_blaster") {
    fill(40);
    rect(6, -4, 24, 8, 2);
    fill(255, 120, 70);
    rect(18, -2, 16, 4, 2);
    fill(255, 180, 90);
    rect(10, -7, 10, 3, 1);
    fill(35);
    rect(12, 3, 5, 9, 1);
    return;
  }

  if (weapon === "grenade_launcher") {
    fill(55);
    rect(5, -5, 24, 10, 3);   // tube
    fill(35);
    rect(10, 4, 6, 8, 2);     // grip
    fill(170);
    rect(20, -2, 8, 4, 2);    // chamber hint
  } else if (weapon === "uzi") {
    fill(55);
    rect(8, -3, 13, 6, 2);    // short body
    fill(35);
    rect(10, 2, 4, 9, 1);     // grip
    fill(80);
    rect(5, -2, 4, 4, 1);     // rear block
  } else if (weapon === "flamethrower") {
    fill(55); rect(6, -4, 20, 8, 2);
    fill(35); rect(8, 3, 5, 8, 1);
    fill(120, 120, 120); rect(20, -2, 8, 4, 2);
  } else if (weapon === "sawedoff") {
    fill(55); rect(8, -4, 14, 8, 2);         // short body
    fill(120, 85, 50); rect(4, 1, 8, 5, 2);  // short wooden grip
    fill(35); rect(9, 3, 3, 7, 1);           // handle
  } else if (weapon === "shotgun") {
    fill(55); rect(6, -4, 20, 8, 2);
    fill(90); rect(2, 3, 14, 4, 2);
    fill(130, 90, 55); rect(-2, 1, 8, 5, 2);
  } else if (weapon === "smg") {
    fill(50); rect(6, -3, 16, 6, 2);
    fill(70); rect(2, -4, 8, 8, 2);
    fill(35); rect(5, 3, 4, 8, 1);
  } else if (weapon === "sniper") {
    fill(45); rect(6, -2, 30, 4, 2);
    fill(70); rect(1, -4, 10, 8, 2);
    fill(20); rect(10, -7, 10, 3, 1);
  } else if (weapon === "pistol") {
    fill(60); rect(8, -3, 12, 6, 2);
    fill(40); rect(10, 2, 4, 9, 1);
  } else {
    fill(55); rect(6, -3, 22, 6, 2);
    fill(80); rect(1, -4, 10, 8, 2);
    fill(35); rect(6, 3, 4, 7, 1);
  }

  if (!abilityActive) return;

  if (character === "vantage") {
    fill(120, 235, 255);
    rect(10, -8, 9, 3, 1);
    rect(21, -10, 2, 6, 1);
  }

  if (character === "raze") {
    fill(255, 140, 80);
    rect(20, -2, 8, 4, 2);
    fill(255, 200, 100);
    rect(13, -7, 7, 2, 1);
  }

  if (character === "pierce") {
    fill(225, 205, 255);
    rect(22, -1, 12, 2, 1);
    triangle(34, -3, 40, 0, 34, 3);
  }
}




function drawHealthBar(x, y, hp, maxHp) {
  const w = 48, h = 6;
  noStroke();
  fill(50);
  rect(x - w / 2, y, w, h, 3);
  const r = constrain((hp || 0) / (maxHp || 100), 0, 1);
  fill(r > 0.35 ? "#2ddf8f" : "#ff5f5f");
  rect(x - w / 2, y, w * r, h, 3);
}

function drawBullets() {
  noStroke();

  for (const b of myBullets) {
    if (b.isFlame) {
      const age = millis() - b.bornAt;
      const t = constrain(age / max(1, b.ttlMs), 0, 1);
      const r = lerp(b.flameR || FLAME_PARTICLE_R, 6, t);
      fill(165, 28, 12, lerp(180, 40, t));
      circle(b.x, b.y, r * 2);
      continue;
    }
    fill(255, 230, 120);
    circle(b.x, b.y, BULLET_R * 2);
  }

  for (const b of guestBullets) {
    if (b.isFlame) {
      const age = millis() - b.bornAt;
      const t = constrain(age / max(1, b.ttlMs), 0, 1);
      const r = lerp(b.flameR || FLAME_PARTICLE_R, 6, t);
      fill(120, 18, 10, lerp(165, 35, t));
      circle(b.x, b.y, r * 2);
      continue;
    }
    fill(255, 150, 90);
    circle(b.x, b.y, BULLET_R * 2);
  }
}

function drawHud() {
  fill(255);
  noStroke();
  textAlign(LEFT);
  textSize(14);

  text(`Room: ${ROOM}`, 12, 20);

  let alive = (me.active && me.alive ? 1 : 0);
  for (const g of getLiveGuests({ aliveOnly: true })) {
    if (g.active === false) continue;
    alive++;
  }
  text(`Alive Players: ${alive}`, 12, 40);

  const hpText = (Math.round(me.hp * 10) / 10).toFixed(1);
  text(`HP: ${hpText}/${me.maxHp}`, 12, 60);

  text(`Deaths: ${me.deaths}`, 12, 80);
  text(`Kills: ${me.kills || 0}`, 12, 100);
  text(`Weapon: ${(WEAPONS[me.weapon] || WEAPONS.ar).label}`, 12, 120);

  if (screenMode === "playing") {
    text("WASD move, mouse aim, hold click to fire, G = grenade", 12, height - 14);
  }
}


function drawLeaderboard() {
  const rows = [];
  if (me.name) rows.push({ name: me.name, kills: me.kills || 0, isMe: true });

  for (const g of getLiveGuests()) {
    if (!g.name) continue;
    rows.push({ name: g.name, kills: g.kills || 0, isMe: false });
  }

  rows.sort((a, b) => b.kills - a.kills || a.name.localeCompare(b.name));

  const x = width - 230;
  const y = 12;
  const rowH = 20;
  const h = 30 + rows.length * rowH;

  noStroke();
  fill(8, 12, 18, 185);
  rect(x, y, 218, h, 8);

  fill(255);
  textAlign(LEFT);
  textSize(14);
  text("Leaderboard", x + 10, y + 19);

  for (let i = 0; i < rows.length; i++) {
    const r = rows[i];
    fill(r.isMe ? "#8fffd1" : 240);
    text(`${i + 1}. ${r.name}`, x + 10, y + 38 + i * rowH);
    textAlign(RIGHT);
    text(String(r.kills), x + 206, y + 38 + i * rowH);
    textAlign(LEFT);
  }
}

function getSafeSpawnPoint() {
  if (selectedModeKey === "goalrush") {
    const team = (me && me.team) ? me.team : (teamSelect ? teamSelect.value() : "red");
    const midY = WORLD_H / 2;

    if (team === "blue") {
      return {
        x: random(WORLD_W * 0.72, WORLD_W - 120),
        y: random(midY - 220, midY + 220)
      };
    }

    return {
      x: random(120, WORLD_W * 0.28),
      y: random(midY - 220, midY + 220)
    };
  }

  // FFA original behavior
  const candidates = [];
  const samples = 260;
  const edgePad = 40;

  for (let i = 0; i < samples; i++) {
    const x = random(edgePad, WORLD_W - edgePad);
    const y = random(edgePad, WORLD_H - edgePad);
    if (circleHitsObstacle(x, y, PLAYER_R + 2)) continue;
    candidates.push({ x, y });
  }

  if (candidates.length === 0) return { x: WORLD_W / 2, y: WORLD_H / 2 };
  return candidates[floor(random(candidates.length))];
}


 function spawnWithWeapon() {
  if (VERSION_LOCKED) {
    showVersionWarn();
    return;
  }

  if (screenMode === "mode") return;

  if (screenMode === "dead") {
    const elapsed = millis() - deathAt;
    if (elapsed < RESPAWN_DELAY_MS) return;
    despawnRequestedAt = 0;
  }

  lifeSeq += 1;
  despawnRequestedAt = 0;
  despawnLifeSeq = 0;
  razeLockPid = "";

  const raw = (nameInput.value() || "").trim();
  const safe = raw.length ? raw.slice(0, 16) : "Player" + floor(random(100, 999));
  localStorage.setItem("shooter_player_name", safe);

  const selectedChar = characterSelect ? characterSelect.value() : "vantage";
  const primaryKey = primarySelect ? primarySelect.value() : "ar";
  const secondaryKey = secondarySelect ? secondarySelect.value() : "pistol";

  me.name = safe;
  me.character = selectedChar;
  me.weapon = primaryKey;
  me.activeSlot = "primary";

  // Goal Rush team assignment
  if (selectedModeKey === "goalrush") {
    me.team = teamSelect ? teamSelect.value() : (me.team || "red");
    me.ready = false;
    readyState = false;
  }

  const sp = getSafeSpawnPoint();
  const primary = WEAPONS[primaryKey] || WEAPONS.ar;
  const secondary = WEAPONS[secondaryKey] || WEAPONS.pistol;

  me.secondaryWeapon = secondaryKey;
  me.secondaryMaxAmmo = secondary.mag;
  me.secondaryAmmo = secondary.mag;
  me.secondaryReloading = false;
  me.secondaryReloadStart = 0;
  me.secondaryReloadEnd = 0;

  me.razeUltActive = false;
  me.razePrevSecondaryWeapon = secondaryKey;
  me.razePrevSecondaryAmmo = secondary.mag;
  me.razePrevSecondaryMaxAmmo = secondary.mag;

  me.abilityActiveUntil = 0;
  me.abilityCooldownEnd = millis() + getCharacterCooldownMs(me.character);

  me.x = sp.x;
  me.y = sp.y;
  me.hp = me.maxHp;
  me.alive = true;
  me.active = true;
  me.a = 0;
  me.killedBy = "";
  me.lastDeathWeapon = "";
  me.shots = [];
  me.grenades = [];
  me.grenadeCharge = 0;

  me.spawnProtectedUntil = millis() + SPAWN_PROTECT_MS;
  me.spawnProtected = true;
  me.spawnProtectedMsLeft = SPAWN_PROTECT_MS;

  me.maxAmmo = primary.mag;
  me.ammo = primary.mag;
  me.reloading = false;
  me.reloadStart = 0;
  me.reloadEnd = 0;

  grenadeCharging = false;
  myBullets = [];
  guestBullets = [];
  myGrenades = [];
  guestGrenades = [];
  explosions = [];
  shooterTrack = {};
  grenadeTrack = {};
  lastShotAt = 0;
  lastGrenadeAt = 0;
  lastCombatAt = millis();
  markInputActivity();
  afkGraceUntil = Date.now() + AFK_SPAWN_GRACE_MS;
  cornerDangerStartAt = 0;

  screenMode = "playing";
  showMenu(false);
}



function drawGrenadeChargeBar(x, y, charge, isMe) {
  if (charge <= 0) return;

  const w = 56;
  const h = 6;
  const r = constrain(charge, 0, 1);

  noStroke();
  fill(30, 30, 30, 180);
  rect(x - w / 2, y, w, h, 3);

  if (r >= 1) fill(255, 220, 70);       // max power
  else fill(isMe ? 120 : 255, 180, 90); // charging
  rect(x - w / 2, y, w * r, h, 3);
}

function getActiveWeaponKey() {
  return (me.activeSlot === "secondary")
    ? (me.secondaryWeapon || "pistol")
    : (me.weapon || "ar");
}

function openDeathScreen() {
  if (selectedModeKey === "goalrush") {
    statCurrentStreak = 0;
    razeLockPid = "";
    me.active = false;
    me.alive = false;
    me.ready = false;
    readyState = false;
    despawnRequestedAt = 0;

    screenMode = "dead"; // keep in spawn/death flow, not mode select
    subP.html("You were eliminated. Press Ready to respawn.");
    showMenu(true);
    return;
  }

  if (screenMode !== "dead") deathAt = millis();
  statCurrentStreak = 0;
  razeLockPid = "";
  screenMode = "dead";
  subP.html("You died. Respawn available in 5.0s");
  showMenu(true);
  despawnRequestedAt = 0;
}




function openInfoScreen() {
  infoOpen = true;
  showMenu(true); // refresh visibility state
}

function closeInfoScreen() {
  infoOpen = false;
  showMenu(true); // return to start/death menu
}

function drawInfoScreen() {
  const pw = 900, ph = 560;
  const x = width / 2 - pw / 2;
  const y = height / 2 - ph / 2;

  const fmtS = (ms) => `${Math.round(ms / 1000)}s`;

  fill(20, 25, 35, 245);
  stroke(90, 100, 125);
  strokeWeight(2);
  rect(x, y, pw, ph, 14);

  noStroke();
  fill(255);
  textAlign(LEFT, TOP);
  textSize(34);
  text("Game Info", x + 24, y + 20);

  const col1x = x + 24;
  const col2x = x + pw / 2 + 20;
  const colW = pw / 2 - 44;

  // Left column: controls
  let yy = y + 82;
  fill(255);
  textSize(22);
  text("Controls", col1x, yy);
  yy += 34;

  fill(215, 225, 242);
  textSize(15);
  text("W / A / S / D  - Move", col1x, yy); yy += 23;
  text("Mouse            - Aim", col1x, yy); yy += 23;
  text("Left Click        - Shoot", col1x, yy); yy += 23;
  text("R                  - Reload", col1x, yy); yy += 23;
  text("F                  - Swap weapon", col1x, yy); yy += 23;
  text("G              - Charge + throw grenade", col1x, yy); yy += 23;
  text("B                  -Cancel Grenade", col1x, yy); yy += 23;
  text("Shift              - ADS / slow aim movement", col1x, yy); yy += 23;
  text("Space            - Character ability", col1x, yy); yy += 23;
  text("T                   - Open chat", col1x, yy); yy += 23;
  text("Enter             - Send chat", col1x, yy); yy += 23;
  text("Esc               - Close chat", col1x, yy); yy += 23;
  text("Tab (hold)      - Show match HUD", col1x, yy); yy += 23;
  text("N                    - Despawn (4s vulnerable delay)", col1x, yy); yy += 23;

  // Right column: abilities
  yy = y + 82;
  fill(255);
  textSize(22);
  text("Character Abilities", col2x, yy);
  yy += 34;

  fill(110, 230, 255);
  textSize(18);
  text("Vantage", col2x, yy); yy += 22;
  fill(215, 225, 242);
  textSize(15);
  text(
    `Recon pulse: reveals map vision for ${fmtS(VANTAGE_RECON_DURATION_MS)}.\nWhile active, Vantage is invisible to other players.\nCooldown: ${fmtS(VANTAGE_RECON_COOLDOWN_MS)}.`,
    col2x, yy, colW
  );
  yy += 68;

  fill(165, 180, 205);
  textSize(18);
  text("Ironclad", col2x, yy); yy += 22;
  fill(215, 225, 242);
  textSize(15);
  text(
    `Shield: takes 60% less damage for ${fmtS(IRONCLAD_SHIELD_DURATION_MS)}.\nCooldown: ${fmtS(IRONCLAD_SHIELD_COOLDOWN_MS)}.`,
    col2x, yy, colW
  );
  yy += 50;

  fill(255, 145, 100);
  textSize(18);
  text("Raze", col2x, yy); yy += 22;
  fill(215, 225, 242);
  textSize(15);
  text(
    `Ult: pistol becomes Raze Blaster (6 shots).\n40 damage, no reload.\nOn hit, Raze can lock a target and shots curve toward them.\nLock ends if target dies, gets a kill, or ult ends.\nCooldown: ${fmtS(RAZE_ABILITY_COOLDOWN_MS)}.`,
    col2x, yy, colW
  );
  yy += 108;

  fill(215, 175, 255);
  textSize(18);
  text("Pierce", col2x, yy); yy += 22;
  fill(215, 225, 242);
  textSize(15);
  text(
    `Phase sight: removes shadows and bullets pierce walls for ${fmtS(PIERCE_ABILITY_DURATION_MS)}.\nCooldown: ${fmtS(PIERCE_ABILITY_COOLDOWN_MS)}.`,
    col2x, yy, colW
  );
}



function showMenu(show) {
  const onMode = show && screenMode === "mode" && !infoOpen;
  const onSpawn = show && (screenMode === "start" || screenMode === "dead") && !infoOpen;
  const showTeam = onSpawn && selectedModeKey === "goalrush";

  if (titleP) (show && !infoOpen ? titleP.show() : titleP.hide());
  if (subP) {
    if (onMode) subP.html("Select a mode to continue.");
    else if (onSpawn && selectedModeKey === "goalrush") subP.html("Choose team/loadout, then press Ready.");
    else if (onSpawn) subP.html("Enter your name, choose loadout, then spawn.");
    (show && !infoOpen ? subP.show() : subP.hide());
  }
  if (versionP) (show && !infoOpen ? versionP.show() : versionP.hide());

  // spawn/setup controls
  if (nameInput) onSpawn ? nameInput.show() : nameInput.hide();
  if (characterLabelP) onSpawn ? characterLabelP.show() : characterLabelP.hide();
  if (primaryLabelP) onSpawn ? primaryLabelP.show() : primaryLabelP.hide();
  if (secondaryLabelP) onSpawn ? secondaryLabelP.show() : secondaryLabelP.hide();
  if (characterSelect) onSpawn ? characterSelect.show() : characterSelect.hide();
  if (primarySelect) onSpawn ? primarySelect.show() : primarySelect.hide();
  if (secondarySelect) onSpawn ? secondarySelect.show() : secondarySelect.hide();

  // Goal Rush team controls
  if (teamLabelP) showTeam ? teamLabelP.show() : teamLabelP.hide();
  if (teamSelect) showTeam ? teamSelect.show() : teamSelect.hide();

  if (spawnBtn) {
    if (selectedModeKey === "goalrush") spawnBtn.html("Ready");
    else spawnBtn.html("SPAWN");
    onSpawn ? spawnBtn.show() : spawnBtn.hide();
  }

  // mode controls
  if (modeLabelP) onMode ? modeLabelP.show() : modeLabelP.hide();
  if (modeSelect) onMode ? modeSelect.show() : modeSelect.hide();
  if (modeContinueBtn) onMode ? modeContinueBtn.show() : modeContinueBtn.hide();

  // back/info/suggestions
  if (backToModeBtn) onSpawn ? backToModeBtn.show() : backToModeBtn.hide();
  if (infoBtn) (show && !infoOpen ? infoBtn.show() : infoBtn.hide());
  if (suggestionsBtn) (show && !infoOpen ? suggestionsBtn.show() : suggestionsBtn.hide());

  if (show && infoOpen) infoCloseBtn.show();
  else infoCloseBtn.hide();

  // old controls hidden
  for (const k in characterButtons) if (characterButtons[k]) characterButtons[k].hide();
  for (const k in weaponButtons) if (weaponButtons[k]) weaponButtons[k].hide();
  if (weaponLabelP) weaponLabelP.hide();
}

function updateMenuLayout() {
  const panelW = 640;
  const panelH = 640;
  const left = width / 2 - panelW / 2;
  const top = height / 2 - panelH / 2;

  const innerX = left + 24;
  const innerW = panelW - 48;

  if (titleP) titleP.position(innerX, top + 22);
  if (subP) subP.position(innerX, top + 88);
  if (versionP) versionP.position(innerX, top + panelH - 28);

  const btnY = top + 30;
  const gapBtns = 8;
  const rightPad = 24;

  const backW = 64;
  const infoW = 64;
  const suggestionsW = 110;
  const btnH = 34;

  if (backToModeBtn) backToModeBtn.size(backW, btnH);
  if (infoBtn) infoBtn.size(infoW, btnH);
  if (suggestionsBtn) suggestionsBtn.size(suggestionsW, btnH);

  const suggestionsX = left + panelW - rightPad - suggestionsW;
  const infoX = suggestionsX - gapBtns - infoW;
  const backX = infoX - gapBtns - backW;

  if (suggestionsBtn) suggestionsBtn.position(suggestionsX, btnY);
  if (infoBtn) infoBtn.position(infoX, btnY);
  if (backToModeBtn && (screenMode === "start" || screenMode === "dead")) {
    backToModeBtn.position(backX, btnY);
  }

  if (infoCloseBtn) infoCloseBtn.position(left + panelW - 54, top + 16);

  if (screenMode === "mode") {
    if (modeLabelP) modeLabelP.position(innerX, top + 230);
    if (modeSelect) {
      modeSelect.position(innerX, top + 258);
      modeSelect.size(innerW, 46);
    }
    if (modeContinueBtn) {
      modeContinueBtn.position(innerX, top + 334);
      modeContinueBtn.size(innerW, 58);
    }
    return;
  }

  if (nameInput) {
    nameInput.position(innerX, top + 140);
    nameInput.size(innerW, 42);
  }

  if (characterLabelP) characterLabelP.position(innerX, top + 230);
  if (characterSelect) {
    characterSelect.position(innerX, top + 258);
    characterSelect.size(innerW, 46);
  }

  if (primaryLabelP) primaryLabelP.position(innerX, top + 324);
  if (primarySelect) {
    primarySelect.position(innerX, top + 352);
    primarySelect.size(innerW, 46);
  }

  if (secondaryLabelP) secondaryLabelP.position(innerX, top + 418);
  if (secondarySelect) {
    secondarySelect.position(innerX, top + 446);
    secondarySelect.size(innerW, 46);
  }

  if (teamLabelP) teamLabelP.position(innerX, top + 500);
  if (teamSelect) {
    teamSelect.position(innerX, top + 528);
    teamSelect.size(innerW, 46);
  }

  if (spawnBtn) {
    spawnBtn.position(innerX, top + 586);
    spawnBtn.size(innerW, 50);
  }
}

function buildObstacles() {
  if (selectedModeKey === "goalrush") buildObstaclesGoalRush();
  else buildObstaclesFFA();
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  if (selectedModeKey === "goalrush") {
    buildObstaclesGoalRush();
  } else {
    buildObstaclesFFA();
  }
  updateMenuLayout();

  if (chatActive && chatInput) {
    chatInput.position(14, height - 34);
  }
}

function startReload() {
  const slot = me.activeSlot || "primary";

  if (slot === "secondary") {
    // Raze ability weapon cannot reload
    if (me.secondaryWeapon === "raze_blaster") return;

    const w = WEAPONS[me.secondaryWeapon || "pistol"] || WEAPONS.pistol;
    if (me.secondaryReloading) return;
    if (me.secondaryAmmo >= me.secondaryMaxAmmo) return;
    me.secondaryReloading = true;
    me.secondaryReloadStart = millis();
    me.secondaryReloadEnd = me.secondaryReloadStart + w.reloadMs;
    return;
  }

  const w = WEAPONS[me.weapon] || WEAPONS.ar;
  if (me.reloading) return;
  if (me.ammo >= me.maxAmmo) return;
  me.reloading = true;
  me.reloadStart = millis();
  me.reloadEnd = me.reloadStart + w.reloadMs;
}



function updateReloadState() {
  if (me.reloading && millis() >= me.reloadEnd) {
    me.reloading = false;
    me.ammo = me.maxAmmo;
    me.reloadStart = 0;
    me.reloadEnd = 0;
  }

  if (me.secondaryReloading && millis() >= me.secondaryReloadEnd) {
    me.secondaryReloading = false;
    me.secondaryAmmo = me.secondaryMaxAmmo;
    me.secondaryReloadStart = 0;
    me.secondaryReloadEnd = 0;
  }
}


function drawAmmoBar(x, y, p) {
  const w = 48, h = 6;
  noStroke();
  fill(40);
  rect(x - w / 2, y, w, h, 3);

  if (p.reloading) {
    const total = max(1, (p.reloadEnd || 0) - (p.reloadStart || 0));
    const prog = constrain((millis() - (p.reloadStart || 0)) / total, 0, 1);
    fill(90, 170, 255);
    rect(x - w / 2, y, w * prog, h, 3);
  } else {
    const ratio = constrain((p.ammo || 0) / max(1, p.maxAmmo || 1), 0, 1);
    fill(255, 210, 90);
    rect(x - w / 2, y, w * ratio, h, 3);
  }
}

function updateRegen() {
  if (!me || !me.active || !me.alive) return;
  if (me.reloading) return; // optional: remove this line if you want regen during reload
  if (me.hp >= me.maxHp) return;

  if (millis() - lastCombatAt < REGEN_DELAY_MS) return;

  me.hp = min(me.maxHp, me.hp + REGEN_PER_SEC * (deltaTime / 1000));
}

function isAiming() {
  return keyIsDown(SHIFT);
}

function drawAimAssist() {
  if (!me || !me.active || !me.alive || !isAiming()) return;

  const weaponKey = getActiveWeaponKey();
  const weapon = WEAPONS[weaponKey] || WEAPONS.ar;

  const startX = me.x + cos(me.a) * (PLAYER_R + 6);
  const startY = me.y + sin(me.a) * (PLAYER_R + 6);

  const pierceActive = (me.character === "pierce" && millis() < (me.abilityActiveUntil || 0));

  let end;
  if (pierceActive) {
    // Ignore obstacles while Pierce ability is active
    end = {
      x: startX + cos(me.a) * weapon.range,
      y: startY + sin(me.a) * weapon.range
    };
  } else {
    end = getAimEndPoint(startX, startY, me.a, weapon.range);
  }

  stroke(255, 70, 70, 210);
  strokeWeight(2);
  line(startX, startY, end.x, end.y);
}



function getAimEndPoint(x, y, ang, maxRange) {
  const x2 = x + cos(ang) * maxRange;
  const y2 = y + sin(ang) * maxRange;

  let bestT = 1;
  for (const o of obstacles) {
    const t = segmentRectHitT(x, y, x2, y2, o);
    if (t !== null && t < bestT) bestT = t;
  }

  return {
    x: x + (x2 - x) * bestT,
    y: y + (y2 - y) * bestT
  };
}

function segmentSegmentT(x1, y1, x2, y2, x3, y3, x4, y4) {
  const den = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4);
  if (abs(den) < 1e-9) return null;

  const t = ((x1 - x3) * (y3 - y4) - (y1 - y3) * (x3 - x4)) / den;
  const u = ((x1 - x3) * (y1 - y2) - (y1 - y3) * (x1 - x2)) / den;

  if (t >= 0 && t <= 1 && u >= 0 && u <= 1) return t;
  return null;
}

function getVisibilityRayHit(x, y, ang, maxDist) {
  const x2 = x + cos(ang) * maxDist;
  const y2 = y + sin(ang) * maxDist;

  // nearest obstacle hit
  let bestObsT = 1;
  let bestObsIndex = -1;

  for (let i = 0; i < obstacles.length; i++) {
    const t = segmentRectHitT(x, y, x2, y2, obstacles[i]);
    if (t !== null && t < bestObsT) {
      bestObsT = t;
      bestObsIndex = i;
    }
  }

  // nearest world border hit
  const worldRect = { x: 0, y: 0, w: WORLD_W, h: WORLD_H };
  let borderT = segmentRectHitT(x, y, x2, y2, worldRect);
  if (borderT === null) borderT = 1;

  const finalT = min(bestObsT, borderT);

  return {
    x: x + (x2 - x) * finalT,
    y: y + (y2 - y) * finalT,
    obstacleIndex: (bestObsIndex !== -1 && bestObsT <= borderT) ? bestObsIndex : -1
  };
}

function getLoadoutView() {
  const activeSlot = me.activeSlot || "primary";
  const pKey = me.weapon || "ar";
  const sKey = me.secondaryWeapon || "pistol";

  return {
    activeSlot,
    primary: {
      key: pKey,
      label: WEAPONS[pKey]?.label || "AR",
      ammo: me.ammo || 0,
      maxAmmo: me.maxAmmo || 0,
      reloading: !!me.reloading,
      reloadStart: me.reloadStart || 0,
      reloadEnd: me.reloadEnd || 0
    },
    secondary: {
      key: sKey,
      label: WEAPONS[sKey]?.label || "Pistol",
      ammo: me.secondaryAmmo || 0,
      maxAmmo: me.secondaryMaxAmmo || 0,
      reloading: !!me.secondaryReloading,
      reloadStart: me.secondaryReloadStart || 0,
      reloadEnd: me.secondaryReloadEnd || 0
    }
  };
}

function drawWeaponIcon(key, x, y, w, h) {
  push();
  translate(x, y);
  noStroke();
  fill(230);

  if (key === "shotgun") {
    rect(8, h * 0.45, w * 0.62, 8, 2);
    rect(10, h * 0.58, w * 0.42, 5, 2);
  } else if (key === "smg") {
    rect(10, h * 0.46, w * 0.46, 7, 2);
    rect(10, h * 0.56, w * 0.14, 11, 2);
  } else if (key === "uzi") {
    rect(12, h * 0.48, w * 0.30, 6, 2);
    rect(14, h * 0.56, w * 0.10, 10, 2);
  } else if (key === "grenade_launcher") {
    rect(8, h * 0.46, w * 0.56, 8, 2);
    fill(180);
    rect(24, h * 0.40, w * 0.14, 4, 1);
    fill(230);
  } else if (key === "sawedoff") {
    rect(12, h * 0.48, w * 0.34, 7, 2);  // short barrel
    rect(10, h * 0.58, w * 0.16, 5, 2);  // grip/stock
  } else if (key === "sniper") {
    rect(6, h * 0.48, w * 0.72, 5, 2);
    rect(16, h * 0.40, w * 0.24, 4, 1);
  } else if (key === "pistol") {
    rect(16, h * 0.48, w * 0.24, 6, 2);
    rect(20, h * 0.56, w * 0.08, 9, 2);
  } else if (key === "flamethrower") {
    rect(8, h * 0.46, w * 0.52, 8, 2);
    rect(10, h * 0.58, w * 0.14, 10, 2);
  } else {
    rect(10, h * 0.46, w * 0.54, 7, 2);
    rect(16, h * 0.56, w * 0.12, 10, 2);
  }
  
  pop();
}


function drawWeaponCard(slot, x, y, w, h, isActive) {
  if (!slot) return;

  const hUse = isActive ? h : 28;
  noStroke();
  fill(isActive ? color(18, 24, 34, 230) : color(12, 16, 24, 190));
  rect(x, y, w, hUse, 10);

  stroke(isActive ? color(255, 170, 70) : color(80, 90, 110));
  strokeWeight(isActive ? 2 : 1);
  noFill();
  rect(x, y, w, hUse, 10);

  noStroke();
  fill(255);
  textAlign(LEFT, TOP);
  textSize(12);
  text(slot.label.toUpperCase(), x + 10, y + 8);

  if (!isActive) return; // slim inactive card: name only

  drawWeaponIcon(slot.key, x + 10, y + 18, 78, 34);

  if (slot.reloading) {
    const total = max(1, slot.reloadEnd - slot.reloadStart);
    const prog = constrain((millis() - slot.reloadStart) / total, 0, 1);
    fill(140);
    textSize(11);
    text("RELOADING", x + 94, y + 26);
    fill(45);
    rect(x + 94, y + 42, w - 106, 8, 4);
    fill(90, 170, 255);
    rect(x + 94, y + 42, (w - 106) * prog, 8, 4);
  } else {
    textAlign(RIGHT, TOP);
    textSize(26);
    text(slot.ammo, x + w - 12, y + 16);
    fill(170);
    textSize(12);
    text("/ " + slot.maxAmmo, x + w - 12, y + 42);
  }
}

function drawWeaponHudApexStyle() {
  if (!me || !me.active) return;

  const loadout = getLoadoutView();
  const cardW = 240;
  const cardH = 66;
  const gap = 8;

  const x = width - cardW - 14;
  const activeLargeY = height - cardH - 14;
  const inactiveSlimY = activeLargeY - 28 - gap;

  // ability cooldown bar on left of weapon HUD stack
  const stackTop = inactiveSlimY;
  const stackH = (activeLargeY + cardH) - inactiveSlimY;
  drawAbilityCooldownBar(x - 20, stackTop, stackH);

  if (loadout.activeSlot === "primary") {
    drawWeaponCard(loadout.secondary, x, inactiveSlimY, cardW, cardH, false);
    drawWeaponCard(loadout.primary, x, activeLargeY, cardW, cardH, true);
  } else {
    drawWeaponCard(loadout.primary, x, inactiveSlimY, cardW, cardH, false);
    drawWeaponCard(loadout.secondary, x, activeLargeY, cardW, cardH, true);
  }
}

