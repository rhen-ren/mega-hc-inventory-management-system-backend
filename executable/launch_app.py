import webview
import requests

window = webview.create_window('SunValleyMegaHC', 'http://127.0.0.1:8000/static/login/login.html')


def test_connection():
    try:
        response = requests.get("http://127.0.0.1:8000/static/login/login.html", timeout=3)
        response.raise_for_status()
    except requests.exceptions.ConnectionError:
        result = window.create_confirmation_dialog("Connection Error", "Cant connect to the server!\nMake sure the server is running; Then restart the app")
        if result:
            window.load_url("http://127.0.0.1:8000/static/login/login.html")
            window.destroy()
webview.start(test_connection)

