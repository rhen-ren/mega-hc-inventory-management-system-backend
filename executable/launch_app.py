import webview
import requests

window = webview.create_window('SunValleyMegaHC', '"http://localhost:8000"')


def test_connection():
    try:
        response = requests.get("http://localhost:8000", timeout=3)
        response.raise_for_status()
    except requests.exceptions.ConnectionError:
        result = window.create_confirmation_dialog("Connection Error", "Cant connect to the server!\nMake sure the server is running; Then restart the app")
        if result:
            window.load_url("http://localhost:8000")
            window.destroy()
webview.start(test_connection)

