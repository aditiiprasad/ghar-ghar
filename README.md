# ghar ghar

A small 3D life sim that happens to be my portfolio. Walk around my house, water the plants, watch TV, call friends over
for a party, and find my projects framed on the study wall.

Built with Next.js, React Three Fiber and zustand. The rooms, furniture and people are modelled in code: there are no 3D model files.

![The front lawn](docs/screenshots/lawn.jpg)

## Contents

[Screenshots](#screenshots) · [Features](#features) · [Controls](#controls) · [Install](#install) · [System design](#system-design) · [Folder structure](#folder-structure) · [Changing content](#changing-content) · [Contributing](#contributing) · [Deployment](#deployment) · [Credits](#credits)

## Screenshots

| | |
|---|---|
| ![Front door](docs/screenshots/door.jpg) The front door | ![Living room](docs/screenshots/living-room.jpg) Living room |
| ![Bedroom](docs/screenshots/bedroom.jpg) Bedroom | ![Study](docs/screenshots/study.jpg) Study |
| ![Skills cupboard](docs/screenshots/skills.jpg) Skills, falling out of a cupboard | ![Project](docs/screenshots/project.jpg) A project, up close |
| ![Television](docs/screenshots/tv.jpg) Live weather on channel 7 | ![Party](docs/screenshots/party.jpg) Party |
| ![Staircase](docs/screenshots/staircase.jpg) Stairs, open to the gallery and the garden | ![First floor](docs/screenshots/first-floor.jpg) An empty floor, looking for ideas |
| ![Rooftop](docs/screenshots/rooftop.jpg) Rooftop | |
| ![Tulsi puja](docs/screenshots/tulsi.jpg) Tulsi puja | <img src="docs/screenshots/phone.jpg" alt="On a phone" width="220"> On a phone |

## Features

**The house**
- Front lawn, side garden, living room, kitchen, washroom, photo gallery, staircase, bedroom, study, pool and a mystery yard
- Two empty floors with balconies above it, each with a board where visitors can suggest furniture, decoration or a design, and a rooftop
- Working doors, curtains, light switches and mirrors, and a day that turns into night
- Food, energy, freshness and fun to look after, a wardrobe, things to collect and achievements

**The portfolio**
- Projects as framed pictures, skills in a cupboard, books on the shelves
- A laptop and a phone with LinkedIn, GitHub, LeetCode, Medium, a terminal, a resume and more
- A mailbox that delivers anonymous letters by email

**Things to do**
- Two televisions with one remote: YouTube channels, live weather and three games
- A games console, a radio, an easel to paint on, carrom, a bar and a parrot with opinions
- Party mode: ring the gang from the phone, the bar or the landline
- Water the plants, run the motor, do the tulsi puja, sit in the WagonR

Works on desktop and touch screens. Lowers its own resolution on slower devices.

## Controls

| | Desktop | Touch |
|---|---|---|
| Walk / run | WASD or arrows, Shift | left stick, push further to run |
| Look / zoom | drag, wheel | drag, pinch |
| Use / jump | E, Space | hand button, arrow |
| Phone / map / pause | P, M, Esc | on-screen buttons |

## Install

Needs [Node.js](https://nodejs.org) 20.9 or newer and a browser with WebGL 2.

```bash
git clone https://github.com/aditiiprasad/ghar-ghar.git
cd ghar-ghar
npm install
npm run dev
```

Then open http://localhost:3210.

| Command | What it does |
|---|---|
| `npm run dev` | development server on port 3210 |
| `npm run typecheck` | checks the types |
| `npm run build` | production build |
| `npm start` | serves the production build on port 3210 |

### Turning on the mailbox (optional)

Without this the mailbox says it is closed and refuses to send. Everything else works.

1. Make a [Resend](https://resend.com) account and an API key.
2. `cp .env.example .env.local`, fill in the values and restart.

| Variable | What |
|---|---|
| `RESEND_API_KEY` | the Resend key |
| `LETTER_TO_EMAIL` | where letters go |
| `LETTER_FROM_EMAIL` | optional sender, on a domain verified in Resend |

Without a verified domain, Resend only delivers to the address the account was made with. Git ignores `.env.local`.

## System design

The page has two halves that never call each other. The 3D world draws the house, the HTML interface draws everything on top of it, and they meet in the stores.

```mermaid
flowchart LR
  Config["src/config<br/>content and floor plan"]
  subgraph Browser
    Input["systems/input<br/>keys, mouse, touch"]
    Runtime["store/runtime<br/>per-frame values"]
    Stores["zustand stores<br/>game, home, radio, party..."]
    Systems["systems<br/>interactions, activities, audio, TV"]
    World["src/world<br/>3D, React Three Fiber"]
    UI["src/ui<br/>HTML: HUD, phone, laptop, panels"]
    Local[("localStorage")]
  end
  API["app/api/letter<br/>the only server code"]
  Resend["Resend"]
  Public["Public services<br/>GitHub, Open-Meteo, Apple Music,<br/>YouTube, Internet Archive"]

  Config --> World
  Config --> UI
  Input --> Runtime --> World
  World --> Systems
  UI --> Systems
  Systems --> Stores
  Stores --> World
  Stores --> UI
  Stores <--> Local
  UI --> Public
  Systems --> Public
  UI --> API --> Resend
```

- **Two kinds of state.** Positions, camera and stick input change every frame, so they live in a plain object (`src/store/runtime.ts`) and never re-render React. Everything the interface shows lives in zustand.
- **The floor plan is data.** `src/config/house.ts` lists rooms, walls, doors and windows. Walls, floors, collisions and the minimap are all built from it. The first and second floor reuse the ground floor's plan (`upperWalls`), and one set of rooms serves both.
- **One way to use things.** Every object registers with `useInteractable`. The nearest one in reach shows its label, and E or the hand button runs it.
- **Few draw calls.** `Batch` merges the still meshes of a room, and rooms out of sight are not drawn.
- **One sound at a time.** Radio, TV, party and puja take turns on a shared stage (`src/systems/audio/stage.ts`).
- **No database.** Progress and settings stay in the visitor's browser. Letters are emailed and not stored.
- **The mailbox is guarded.** It checks the origin, length, links and typing time, and allows 3 letters per 10 minutes per address. That count is in memory per server instance, so it slows casual spam rather than a determined attacker.

## Folder structure

```
docs/screenshots     pictures for this README
public
  audio              two short voice clips
  photos             photos, paintings and project pictures
src
  app                Next.js page, styles and the letter API
  config             all the content: edit here first
  store              state
  systems            input, collisions, interactions, activities, audio, TV
  ui                 HTML only
    apps             pages shared by the phone and the laptop
    hud              status, map, touch controls
    laptop  phone    the two devices
    panels           windows: kitchen, bar, library, wardrobe...
  world              3D only
    character        body, clothes, faces, poses, movement
    decor            televisions, pictures, clocks, bookcases
    house            walls, floors, curtains, switches
    lib              shapes, materials, textures, Batch
    outdoors         grass, plants, street, neighbours
    party            the guests
    rooms            one file per room, with a folder where a room is big
```

## Changing content

Everything personal is in `src/config`:

| File | What |
|---|---|
| `profile.ts` | bio, links, experience, awards, photos |
| `projects.ts` | the framed projects in the study |
| `social.ts` | what the LinkedIn, GitHub, LeetCode and Medium apps show |
| `books.ts` | the library; `hidden: true` takes a book off the shelf |
| `memories.ts`, `drinks.ts` | photos and paintings on the walls, the bar menu |
| `songs.ts` | the radio playlists (Apple Music track ids) |
| `friends.ts` | the gang who come to the party |
| `plants.ts` | every plant that can be watered |
| `outfits.ts`, `foods.ts`, `collectibles.ts`, `achievements.ts` | game content |
| `fun.ts` | thoughts, jokes, what Mithu the parrot says |
| `house.ts` | the floor plan |

## Contributing

Found a bug or have an idea? Open an issue first, so we can agree on it before you write code.

1. Fork the repository and make a branch: `git checkout -b fix-the-kettle`
2. Make the change. Keep 3D in `src/world`, HTML in `src/ui` and content in `src/config`.
3. Run `npm run typecheck` and `npm run build`, and try it at desktop and phone size.
4. Open a pull request that says what changed, with a screenshot if it can be seen.

Please don't commit keys, copyrighted music or video, or photos of people who haven't agreed to it.

**Where things go**

- **An object you can use:** draw it in a file in `src/world/rooms` and call `useInteractable({ id, label, at, action })`.
- **A room:** add it to `rooms`, `walls` and `visibleFrom` in `house.ts`, then create a module and list it in `src/world/rooms/index.ts`.
- **An app:** draw its icon in `src/ui/apps/Brand.tsx`, then list it in `src/ui/phone/Phone.tsx` or `src/ui/laptop/Laptop.tsx`.
- **A TV channel:** add an entry to `channels` in `src/systems/tv/screen.ts`. The order there is the channel order; `restart` and `pad` make it a game.
- **Anything that moves** must sit outside `Batch`.

## Deployment

It is a standard Next.js app, so any Node host or [Vercel](https://vercel.com) can run it with the default settings.
Set the mailbox variables in the host's settings, never in the repository.

## Credits

- Songs are 30-second Apple Music previews, and videos are official YouTube embeds. Neither is stored here.
- Gayatri Mantra, Raga Yaman, by SUVRATSUT, streamed from the Internet Archive, CC BY-ND 3.0.
- Weather from [Open-Meteo](https://open-meteo.com).
- The welcome tune and the two voice clips were made for this site.
- The Slack app is a prop and connects to nothing.

There is no licence yet, so please ask before reusing the code. The photos, paintings and writing are personal and not for reuse.
