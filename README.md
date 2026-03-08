# Online p5.js Shooter

## Run locally

```bash
cd online-shooter
npm install
npm start
```

Open: `http://localhost:3000`

## Invite friends

Friends must open the same room URL, for example:

`http://YOUR-IP:3000/?room=party1`

Everyone with the same `room` value joins the same match.

## Controls

- `WASD`: move
- Mouse: aim
- Hold left mouse button or `Space`: fire

## Host online

To play over the internet, deploy this folder to a host that supports Node.js WebSockets (for example Railway/Render/Fly.io) and share the deployed URL with the same `?room=...` value.
