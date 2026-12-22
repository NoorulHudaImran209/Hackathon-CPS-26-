"""Run once from the project root: python get_mediapipe.py"""
import pathlib, urllib.request

NPM = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/"
MODELS = "https://storage.googleapis.com/mediapipe-models/"
out = pathlib.Path("vendor/mediapipe")
(out / "wasm").mkdir(parents=True, exist_ok=True)

files = {"vision_bundle.mjs": NPM + "vision_bundle.mjs"}
for name in ["vision_wasm_internal", "vision_wasm_nosimd_internal"]:
    for ext in [".js", ".wasm"]:
        files["wasm/" + name + ext] = NPM + "wasm/" + name + ext
for task, model in [("gesture_recognizer", "gesture_recognizer"), ("pose_landmarker", "pose_landmarker_lite")]:
    files[model + ".task"] = f"{MODELS}{task}/{model}/float16/1/{model}.task"

for name, url in files.items():
    print("Downloading", name)
    urllib.request.urlretrieve(url, out / name)
print("Done")
