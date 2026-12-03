"""Кинотеатр «Меридиан»: приложение в отдельном окне.
Один раз установить: python -m pip install pywebview
Запуск: python app.py
"""
from pathlib import Path

import webview

page = Path(__file__).resolve().parent / "index.html"
webview.create_window("Кинотеатр «Меридиан»", str(page), width=1200, height=800, min_size=(900, 600))
# private_mode=False и постоянный порт нужны, чтобы корзина и билеты сохранялись
webview.start(private_mode=False, http_server=True, http_port=8765)
