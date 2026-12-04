# Free Demo Deployment (MongoDB Atlas + Render)

The whole app runs as **one free Render web service**: Render builds the React frontend, and the Express backend serves both the website and the API from the same URL. The database is a **free MongoDB Atlas** cluster.

| Part | Host | Free tier |
|---|---|---|
| Database | MongoDB Atlas | M0 cluster (512 MB), no card needed |
| Website + API | Render | Free web service (sleeps after 15 min idle) |

No CORS setup, no frontend environment variables, no second host. On first start against an empty database, the app **loads the demo data automatically** (logins, 3 restaurants, menus and 4 tables each), so there is nothing to seed by hand.

Total time: about 10–15 minutes.

---

## 1. MongoDB Atlas (database)

1. Sign up at https://www.mongodb.com/cloud/atlas/register.
2. Create a cluster and choose **M0 Free**. Pick any provider and a region near you.
3. **Security → Database Access → Add New Database User**. Choose password auth, user name e.g. `qrapp`, click **Autogenerate Secure Password** and copy it. Role: *Read and write to any database*.
4. **Security → Network Access → Add IP Address → Allow access from anywhere** (`0.0.0.0/0`). Render's free tier has no fixed IP, so this is required.
5. **Database → Connect → Drivers**. Copy the connection string, put your password in place of `<db_password>`, and add the database name `qr_restaurant` after `.net/`:
   ```
   mongodb+srv://qrapp:<password>@cluster0.xxxxx.mongodb.net/qr_restaurant?retryWrites=true&w=majority
   ```
   Keep this string private — it is your only secret.

## 2. Render (website + API)

1. Sign up at https://render.com with your GitHub account and allow it to access this repository.
2. **New → Blueprint**, select this repository. Render reads [`render.yaml`](render.yaml) and proposes one free service, `qr-restaurant`.
3. It asks for **`MONGO_URI`**: paste the Atlas string from step 1. (`JWT_SECRET` is generated automatically.)
4. Click **Apply / Deploy**. The first build takes about 3–5 minutes.
5. Open the service URL, e.g. `https://qr-restaurant.onrender.com`. You should see the Master Admin login page. `https://<your-url>/health` returns `{"ok":true}`.

That's it. Log in with the demo accounts listed in the [README](README.md#test-logins).

*Without the blueprint:* **New → Web Service** → this repo, Runtime **Node**, Instance type **Free**, then:

| Setting | Value |
|---|---|
| Build Command | `cd frontend && npm ci --include=dev && npm run build && cd ../backend && npm ci --omit=dev` |
| Start Command | `cd backend && node server.js` |
| Health Check Path | `/health` |
| Environment | `MONGO_URI` = your Atlas string, `JWT_SECRET` = any long random string, `NODE_VERSION` = `20` |

---

## Notes for a demo

- **Cold starts:** a free Render service sleeps after 15 minutes without traffic, and the first visit then takes about 30–60 seconds. Open the site a minute before you present.
- **QR codes:** table QR codes use the address the Shop Admin page was opened on, so open the QR Code page on the deployed URL (not localhost) before printing or showing them.
- **Resetting the demo:** delete the `qr_restaurant` database in Atlas (*Browse Collections → Drop database*) and restart the Render service (*Manual Deploy → Restart*); the demo data is loaded again. Or run `node seed.js` locally with `MONGO_URI` pointing at Atlas.
- **Turning off demo data:** set `SEED_DEMO=false` in Render's environment.
- **Updates:** every push to `main` redeploys automatically.
- **Docker:** `backend/Dockerfile` and `frontend/Dockerfile` (Nginx) are still available if you prefer to host the two parts separately.
