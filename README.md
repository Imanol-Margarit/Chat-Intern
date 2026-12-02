# Xat intern en temps real

Aplicació de xat intern per a empreses amb **React + Vite** al frontend, **Express + Socket.io + MongoDB** al backend.

## Funcionalitats

- Registre i inici de sessió (contrasenyes xifrades amb bcrypt, sessió amb JWT).
- El token de sessió es guarda a `localStorage`; el context `AuthContext` gestiona la sessió global.
- Xat general en temps real i **xats privats** entre dos usuaris.
- Historial de converses emmagatzemat a MongoDB.
- Missatges **vists / no vists** als xats privats (✓ enviat, ✓✓ vist) i comptadors de no llegits.
- Llista d'usuaris amb indicador de connectat/desconnectat.
- **Dashboard d'administrador** (ampliació): estadístiques, usuaris més actius, llista d'usuaris i gestió de rols.

## Estructura

```
chat-intern/
├── server/                 Backend (Express + Socket.io + Mongoose)
│   ├── src/
│   │   ├── index.js        Arrencada del servidor, CORS i rutes
│   │   ├── socket.js       Esdeveniments en temps real (missatges, lectura, connectats)
│   │   ├── config/db.js    Connexió a MongoDB
│   │   ├── models/         User.js, Message.js
│   │   ├── routes/         auth, users, messages, admin
│   │   ├── middleware/     requireAuth, requireAdmin
│   │   └── lib/            JWT i control de presència
│   └── .env.example
└── client/                 Frontend (React + Vite)
    ├── src/
    │   ├── App.jsx         Rutes (React Router)
    │   ├── context/AuthContext.jsx   Context API: sessió global
    │   ├── chat/chatReducer.js       useReducer: estat dels missatges
    │   ├── components/     Login, Register, Xat, MessageList, MessageInput, Users, Dashboard
    │   ├── api.js          Crides fetch al backend
    │   └── socket.js       Connexió Socket.io
    └── .env.example
```

## Hooks i patrons utilitzats

| Hook / eina | On s'utilitza |
|---|---|
| `useState` | Formularis, usuaris, xat seleccionat, estat de connexió |
| `useEffect` | Càrrega d'usuaris i historial, connexió Socket.io, recuperació de sessió |
| `useContext` | `useAuth()` per accedir a la sessió des de qualsevol component |
| `useRef` | Instància del socket, darrer xat seleccionat (handlers), scroll automàtic, focus de l'input |
| `useReducer` | `chatReducer`: missatges, no llegits, usuaris connectats, rebuts de lectura |
| React Router | `/login`, `/register`, `/` (xat, protegit), `/admin` (només administradors) |

## Requisits

- Node.js 18 o superior
- MongoDB en local (`mongodb://127.0.0.1:27017`) o un clúster a MongoDB Atlas

## Instal·lació i execució

### 1. Backend

```bash
cd server
cp .env.example .env      # edita MONGODB_URI i JWT_SECRET
npm install
npm run dev               # o npm start
```

El servidor escolta a `http://localhost:4000`.

### 2. Frontend

```bash
cd client
cp .env.example .env      # opcional en desenvolupament
npm install
npm run dev
```

Obre `http://localhost:5173`.

### Primer ús

- El **primer usuari registrat és administrador** automàticament. Els següents usuaris són usuaris normals.
- Des del Dashboard (`/admin`) un administrador pot fer admin o treure el rol a altres usuaris.

## API REST

| Mètode | Ruta | Descripció |
|---|---|---|
| POST | `/api/auth/register` | Registre (`name`, `email`, `password`) |
| POST | `/api/auth/login` | Inici de sessió (`email`, `password`) |
| GET | `/api/auth/me` | Usuari de la sessió actual |
| GET | `/api/users` | Llista d'usuaris (excepte jo) |
| GET | `/api/messages?with=general\|<userId>` | Historial (últims 100 missatges) |
| GET | `/api/messages/unread` | Comptadors de no llegits |
| GET | `/api/admin/stats` | Estadístiques (només admin) |
| GET | `/api/admin/users` | Usuaris amb estat connectat (només admin) |
| PATCH | `/api/admin/users/:id/role` | Canvia el rol `user` / `admin` (només admin) |

Totes les rutes excepte `register`, `login` i `health` requereixen la capçalera `Authorization: Bearer <token>`.

## Esdeveniments Socket.io

| Direcció | Esdeveniment | Payload |
|---|---|---|
| Client → servidor | `message:send` | `{ to: null \| userId, text }` (amb ack) |
| Client → servidor | `messages:read` | `{ with: 'general' \| userId }` |
| Servidor → client | `message:new` | Missatge formatat |
| Servidor → client | `messages:read` | `{ by: userId }` (l'altre ha llegit els teus missatges) |
| Servidor → client | `users:online` | Array d'ids connectats |

El token es passa en el handshake: `io(url, { auth: { token } })`.

## Notes de disseny

- **Missatges privats**: `to` conté l'id del destinatari; als missatges del xat general `to` és `null`.
- **Vist**: només es mostra als xats privats (✓✓ quan el destinatari els ha obert). Al xat general no hi ha rebuts de lectura individuals.
- **No llegits**: es calculen al servidor (`readBy`) i s'actualitzen en temps real al client.
- **Múltiples pestanyes**: cada usuari entra a la sala `user:<id>`, així que els missatges arriben a totes les seves pestanyes.

## Possibles millores

- Indicador "està escrivint".
- Paginació de l'historial (carregar més missatges en pujar).
- Refresh tokens i expiració de sessió més fina.
- Pujada de fitxers i emojis.
- Eliminar usuaris des del dashboard.
