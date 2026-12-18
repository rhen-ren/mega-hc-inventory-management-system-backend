# Mega HC Inventory Management System Backend

A FastAPI backend for managing inventory, suppliers, users, and related records. SQLAlchemy creates the application tables when the API starts.

## Requirements

- Python 3.12 or newer
- A database (SQLite is used by default; other SQLAlchemy-supported databases need their driver installed)

### Libraries

Installing the project with `python -m pip install -e .` installs the backend dependencies declared in `pyproject.toml`:

- FastAPI (with its standard extras, including Uvicorn)
- SQLAlchemy
- Pydantic and `pydantic-settings`
- `python-dotenv` for `.env` configuration
- `pwdlib` with Argon2 for password hashing
- `itsdangerous` for signed session cookies

For a PostgreSQL database, install the Psycopg driver as shown below. The packaged desktop launcher already bundles its dependencies. To run its Python source (`executable/launch_app.py`) directly, also install `pywebview` and `requests`.

## Setup and start (Windows PowerShell)

From the repository folder:

```powershell
py -3.12 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
python -m pip install -e .
Copy-Item .env.example .env
```

Open `.env` and replace `SECRET_KEY` with a private, randomly generated value. For example, generate one with:

```powershell
python -c "import secrets; print(secrets.token_urlsafe(32))"
```

The API is available at <http://127.0.0.1:8000>; interactive API documentation is at <http://127.0.0.1:8000/docs>.

## Try the packaged app

Download the latest packaged application from [Download Launcher v2](https://github.com/rhen-ren/mega-hc-inventory-management-system-backend/releases/tag/launcherv2).  
Alternatively, if you've already cloned the repository, run dist\launch_app.exe to open the packaged desktop launcher.
In this checkout, executable\ contains the launcher's Python source (launch_app.py); the packaged .exe is in dist\.
The launcher opens the hosted application and does not start the local API or use your local database.
The executable is unsigned, so Windows may show a security or SmartScreen warning. Only run it if you trust its source.

### Windows SmartScreen Warning

Windows may display a **Microsoft Defender SmartScreen** warning when opening the packaged application because the executable is unsigned and has no established reputation.

If you trust the source of the application, you may need to:

1. Click **More info** on the SmartScreen warning.
2. Click **Run anyway** to proceed.

Only proceed if you downloaded the executable from the official GitHub Releases page.

### What the Launcher Does

The packaged application uses PyWebView to open the hosted inventory management system in a desktop window.

- Connects to the hosted application rather than running a local backend.
- Does not require a local database setup.
- Does not start a local FastAPI server.
- Requires a supported web rendering engine (Microsoft Edge WebView2 on Windows).

The launcher acts only as a desktop interface for accessing the hosted system.

## Default Login Credentials

Use the following credentials to access the currently hosted application:

- **Email:** `john.doe@email.com`
- **Password:** `password`

## Configure a database

Set `DATABASE_URL` in your `.env`. If omitted, the app uses the SQLite file `sunvalleymegahc.db` in the repository folder. The database server and database must already exist for non-SQLite databases; the app creates its tables at startup.

Examples:

```dotenv
# SQLite (default)
DATABASE_URL=sqlite:///sunvalleymegahc.db

# PostgreSQL (install its driver first: python -m pip install "psycopg[binary]")
# DATABASE_URL=postgresql+psycopg://username:password@localhost:5432/inventory
```

Use the connection URL format and driver required by your database. URL-encode special characters in usernames or passwords. Keep credentials and your `SECRET_KEY` out of source control.

## Static pages

The API serves static pages from `src/static` under `/static`.

## Frontend and CORS

The current backend allows browser requests from `https://mega-hc-inventory-management-system-backend.fastapicloud.dev`. If you use a different frontend origin, update the `allow_origins` list in `src/main.py` to include that exact origin (scheme, host, and port). The API uses credentialed session cookies with `https_only=True`; a frontend using sessions must be served over HTTPS. Do not disable secure cookies in production.
