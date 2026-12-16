import threading
import requests
import webview

URL = "https://mega-hc-inventory-management-system-backend.fastapicloud.dev/static/login/login.html"

window = webview.create_window("SunValleyMegaHC", URL, resizable=True, min_size=(1366, 768))


def check_connection():
    try:
        response = requests.get(URL, timeout=10)
        response.raise_for_status()
    except requests.exceptions.RequestException:
        retry = window.create_confirmation_dialog(
            "Connection Error",
            "Can't connect to the server!\nClick OK to retry or Cancel to close.",
        )
        if retry:
            window.load_url(URL)
        else:
            window.destroy()


def on_start():
    window.maximize()
    threading.Thread(target=check_connection, daemon=True).start()


webview.start(on_start)