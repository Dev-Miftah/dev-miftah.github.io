"""Shared font resolution for the asset generators.

Inter is fetched on first use rather than committed — it is a build-time
dependency of the image scripts, not part of the site bundle.
"""
import os
import urllib.request

URL = "https://github.com/google/fonts/raw/main/ofl/inter/Inter%5Bopsz,wght%5D.ttf"
PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "fonts", "Inter.ttf")


def inter() -> str:
    if not os.path.exists(PATH):
        os.makedirs(os.path.dirname(PATH), exist_ok=True)
        print("fetching Inter…")
        urllib.request.urlretrieve(URL, PATH)
    return PATH
