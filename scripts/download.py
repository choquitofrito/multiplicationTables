import os
import requests

# Configuration
ACCESS_KEY = "cge6GCDd4-HwyNJazM_V0AEjwyXCRui71ICt7W1-jZo"  # Replace with your Unsplash API Key
QUERY = "soccer"
IMAGE_COUNT = 10
SAVE_FOLDER = "soccer_images"

# Create folder if it doesn't exist
os.makedirs(SAVE_FOLDER, exist_ok=True)

# Fetch images from Unsplash
url = f"https://api.unsplash.com/search/photos?query={QUERY}&per_page={IMAGE_COUNT}&client_id={ACCESS_KEY}"
response = requests.get(url).json()

# Download images
for idx, photo in enumerate(response["results"]):
    image_url = photo["urls"]["full"]
    image_data = requests.get(image_url).content
    file_path = os.path.join(SAVE_FOLDER, f"soccer_{idx+1}.jpg")

    with open(file_path, "wb") as f:
        f.write(image_data)
    
    print(f"Downloaded: {file_path}")

print("All images downloaded successfully!")
