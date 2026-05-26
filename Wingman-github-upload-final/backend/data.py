"""Curated, mock destination & place dataset for Wingman AI MVP.
All costs in INR. Travel-time minutes between consecutive places is rough.
"""

DESTINATIONS = [
    {
        "id": "goa",
        "name": "Goa",
        "country": "India",
        "tagline": "Beaches, parties, sunsets",
        "image": "https://images.unsplash.com/photo-1682502922918-fed575428e3c?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2Njd8MHwxfHNlYXJjaHwxfHxhZXN0aGV0aWMlMjB0cm9waWNhbCUyMGJlYWNoJTIwc3Vuc2V0fGVufDB8fHx8MTc3ODY3OTg4OHww&ixlib=rb-4.1.0&q=85",
        "tags": ["beach", "nightlife", "food"],
    },
    {
        "id": "manali",
        "name": "Manali",
        "country": "India",
        "tagline": "Snow, mountains, cafés",
        "image": "https://images.unsplash.com/photo-1772171754163-d80b50cc3cec?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2NzB8MHwxfHNlYXJjaHwyfHxmcmllbmRzJTIwdHJhdmVsbGluZyUyMG1vdW50YWluJTIwbGFuZHNjYXBlfGVufDB8fHx8MTc3ODY3OTg4OHww&ixlib=rb-4.1.0&q=85",
        "tags": ["nature", "adventure", "chill"],
    },
    {
        "id": "jaipur",
        "name": "Jaipur",
        "country": "India",
        "tagline": "Forts, food, royal vibes",
        "image": "https://images.unsplash.com/photo-1599661046289-e31897846e41?w=800&q=80",
        "tags": ["history", "food", "shopping"],
    },
    {
        "id": "tokyo",
        "name": "Tokyo",
        "country": "Japan",
        "tagline": "Neon nights, ramen, anime",
        "image": "https://images.unsplash.com/photo-1645343182679-bf59289a9c89?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA1ODh8MHwxfHNlYXJjaHwxfHx0b2t5byUyMG5pZ2h0JTIwc3RyZWV0fGVufDB8fHx8MTc3ODY3OTg5OHww&ixlib=rb-4.1.0&q=85",
        "tags": ["nightlife", "food", "shopping"],
    },
    {
        "id": "paris",
        "name": "Paris",
        "country": "France",
        "tagline": "Cafés, art, river walks",
        "image": "https://images.unsplash.com/photo-1640431335139-e764119c4ddd?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2NzV8MHwxfHNlYXJjaHwxfHxwYXJpcyUyMGNhZmUlMjBhZXN0aGV0aWN8ZW58MHx8fHwxNzc4Njc5ODk4fDA&ixlib=rb-4.1.0&q=85",
        "tags": ["history", "food", "shopping"],
    },
    {
        "id": "bali",
        "name": "Bali",
        "country": "Indonesia",
        "tagline": "Rice fields, surf, temples",
        "image": "https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=800&q=80",
        "tags": ["beach", "nature", "chill"],
    },
]


# Place pool per destination. cost_cab/public/walk are typical INR per visit (transport + entry).
PLACES = {
    "goa": [
        {"id": "g1", "name": "Baga Beach", "category": "beach", "tags": ["beach", "nightlife"], "popularity": 92, "time_spent_hr": 3, "best_time": "Evening", "real_pop": True, "cost_cab": 350, "cost_public": 80, "cost_walk": 0, "description": "Lively beach with shacks, water sports and sunset crowds."},
        {"id": "g2", "name": "Fort Aguada", "category": "history", "tags": ["history", "nature"], "popularity": 78, "time_spent_hr": 2, "best_time": "Morning", "real_pop": True, "cost_cab": 450, "cost_public": 100, "cost_walk": 0, "description": "17th-century Portuguese fort with panoramic Arabian Sea views."},
        {"id": "g3", "name": "Anjuna Flea Market", "category": "shopping", "tags": ["shopping", "food"], "popularity": 85, "time_spent_hr": 2, "best_time": "Afternoon", "real_pop": True, "cost_cab": 300, "cost_public": 60, "cost_walk": 0, "description": "Wednesday market famous for hippie clothes, jewellery and crepes."},
        {"id": "g4", "name": "Curlies Beach Shack", "category": "food", "tags": ["food", "nightlife"], "popularity": 88, "time_spent_hr": 2, "best_time": "Night", "real_pop": True, "cost_cab": 400, "cost_public": 90, "cost_walk": 0, "description": "Iconic Anjuna shack known for seafood and beachside parties."},
        {"id": "g5", "name": "Dudhsagar Falls", "category": "nature", "tags": ["nature", "adventure"], "popularity": 90, "time_spent_hr": 5, "best_time": "Morning", "real_pop": True, "cost_cab": 2500, "cost_public": 500, "cost_walk": 0, "description": "Four-tiered waterfall reachable by jeep through Mollem reserve."},
        {"id": "g6", "name": "Chapora Fort", "category": "history", "tags": ["history", "nature"], "popularity": 80, "time_spent_hr": 1, "best_time": "Sunset", "real_pop": False, "cost_cab": 350, "cost_public": 70, "cost_walk": 0, "description": "Hilltop fort featured in 'Dil Chahta Hai' — best at sunset."},
        {"id": "g7", "name": "Tito's Lane", "category": "nightlife", "tags": ["nightlife", "food"], "popularity": 82, "time_spent_hr": 3, "best_time": "Night", "real_pop": True, "cost_cab": 400, "cost_public": 90, "cost_walk": 0, "description": "Baga's main party strip with clubs lined back to back."},
        {"id": "g8", "name": "Spice Plantation Tour", "category": "nature", "tags": ["nature", "food"], "popularity": 70, "time_spent_hr": 3, "best_time": "Morning", "real_pop": False, "cost_cab": 800, "cost_public": 150, "cost_walk": 0, "description": "Walking tour through cardamom, vanilla and pepper plants with feni tasting."},
    ],
    "manali": [
        {"id": "m1", "name": "Solang Valley", "category": "adventure", "tags": ["adventure", "nature"], "popularity": 95, "time_spent_hr": 4, "best_time": "Morning", "real_pop": True, "cost_cab": 1200, "cost_public": 200, "cost_walk": 0, "description": "Snow valley with paragliding, zorbing and skiing in winter."},
        {"id": "m2", "name": "Hadimba Temple", "category": "history", "tags": ["history", "nature"], "popularity": 80, "time_spent_hr": 1, "best_time": "Morning", "real_pop": True, "cost_cab": 250, "cost_public": 40, "cost_walk": 0, "description": "Ancient wooden temple in a cedar forest."},
        {"id": "m3", "name": "Old Manali Cafés", "category": "food", "tags": ["food", "chill"], "popularity": 90, "time_spent_hr": 3, "best_time": "Afternoon", "real_pop": True, "cost_cab": 200, "cost_public": 30, "cost_walk": 0, "description": "Lazy cafés along the Manaslu river — Café 1947, Drifters', Lazy Dog."},
        {"id": "m4", "name": "Rohtang Pass", "category": "nature", "tags": ["nature", "adventure"], "popularity": 88, "time_spent_hr": 6, "best_time": "Morning", "real_pop": True, "cost_cab": 3500, "cost_public": 600, "cost_walk": 0, "description": "High mountain pass — permit required, snowy 6 months a year."},
        {"id": "m5", "name": "Mall Road", "category": "shopping", "tags": ["shopping", "food"], "popularity": 75, "time_spent_hr": 2, "best_time": "Evening", "real_pop": False, "cost_cab": 150, "cost_public": 20, "cost_walk": 0, "description": "Main shopping street for Kullu shawls, woollens and momos."},
        {"id": "m6", "name": "Jogini Waterfall Trek", "category": "adventure", "tags": ["adventure", "nature"], "popularity": 78, "time_spent_hr": 3, "best_time": "Morning", "real_pop": True, "cost_cab": 300, "cost_public": 50, "cost_walk": 0, "description": "Short 1.5km trek from Vashisht to a sacred waterfall."},
        {"id": "m7", "name": "Vashisht Hot Springs", "category": "chill", "tags": ["chill", "history"], "popularity": 72, "time_spent_hr": 1, "best_time": "Evening", "real_pop": True, "cost_cab": 250, "cost_public": 40, "cost_walk": 0, "description": "Natural sulphur hot baths inside an ancient temple complex."},
    ],
    "jaipur": [
        {"id": "j1", "name": "Amber Fort", "category": "history", "tags": ["history"], "popularity": 95, "time_spent_hr": 3, "best_time": "Morning", "real_pop": True, "cost_cab": 500, "cost_public": 80, "cost_walk": 0, "description": "Hilltop Rajput fort with mirror palace and elephant rides."},
        {"id": "j2", "name": "Hawa Mahal", "category": "history", "tags": ["history"], "popularity": 90, "time_spent_hr": 1, "best_time": "Morning", "real_pop": True, "cost_cab": 200, "cost_public": 30, "cost_walk": 0, "description": "The iconic 953-window pink façade."},
        {"id": "j3", "name": "Tapri Central", "category": "food", "tags": ["food", "chill"], "popularity": 88, "time_spent_hr": 2, "best_time": "Evening", "real_pop": True, "cost_cab": 250, "cost_public": 40, "cost_walk": 0, "description": "Rooftop tea café with 80+ chai variants — Gen-Z favourite."},
        {"id": "j4", "name": "Johari Bazaar", "category": "shopping", "tags": ["shopping"], "popularity": 80, "time_spent_hr": 2, "best_time": "Afternoon", "real_pop": True, "cost_cab": 180, "cost_public": 30, "cost_walk": 0, "description": "Famous for Kundan & Meenakari jewellery."},
        {"id": "j5", "name": "Nahargarh Fort Sunset", "category": "history", "tags": ["history", "nature"], "popularity": 92, "time_spent_hr": 2, "best_time": "Sunset", "real_pop": True, "cost_cab": 450, "cost_public": 80, "cost_walk": 0, "description": "Best panoramic sunset view over the Pink City."},
        {"id": "j6", "name": "Chokhi Dhani", "category": "food", "tags": ["food", "history"], "popularity": 78, "time_spent_hr": 3, "best_time": "Night", "real_pop": False, "cost_cab": 700, "cost_public": 120, "cost_walk": 0, "description": "Rajasthani village-style buffet with folk performances."},
        {"id": "j7", "name": "City Palace", "category": "history", "tags": ["history"], "popularity": 85, "time_spent_hr": 2, "best_time": "Morning", "real_pop": True, "cost_cab": 200, "cost_public": 30, "cost_walk": 0, "description": "Royal residence-museum with armoury and textile galleries."},
    ],
    "tokyo": [
        {"id": "t1", "name": "Shibuya Crossing", "category": "nightlife", "tags": ["nightlife", "shopping"], "popularity": 98, "time_spent_hr": 1, "best_time": "Night", "real_pop": True, "cost_cab": 800, "cost_public": 200, "cost_walk": 0, "description": "World's busiest pedestrian crossing — best from Starbucks 2F."},
        {"id": "t2", "name": "Senso-ji Temple", "category": "history", "tags": ["history"], "popularity": 92, "time_spent_hr": 2, "best_time": "Morning", "real_pop": True, "cost_cab": 1200, "cost_public": 250, "cost_walk": 0, "description": "Tokyo's oldest temple in Asakusa — visit early to beat crowds."},
        {"id": "t3", "name": "Tsukiji Outer Market", "category": "food", "tags": ["food"], "popularity": 90, "time_spent_hr": 2, "best_time": "Morning", "real_pop": True, "cost_cab": 900, "cost_public": 200, "cost_walk": 0, "description": "Fresh sushi, tamagoyaki and street food stalls."},
        {"id": "t4", "name": "Akihabara", "category": "shopping", "tags": ["shopping", "nightlife"], "popularity": 88, "time_spent_hr": 3, "best_time": "Afternoon", "real_pop": True, "cost_cab": 1100, "cost_public": 220, "cost_walk": 0, "description": "Anime, manga and electronics paradise."},
        {"id": "t5", "name": "Shinjuku Golden Gai", "category": "nightlife", "tags": ["nightlife", "food"], "popularity": 86, "time_spent_hr": 3, "best_time": "Night", "real_pop": True, "cost_cab": 1000, "cost_public": 220, "cost_walk": 0, "description": "Maze of 200+ tiny bars — each seats just 6-8 people."},
        {"id": "t6", "name": "TeamLab Planets", "category": "history", "tags": ["history", "chill"], "popularity": 94, "time_spent_hr": 2, "best_time": "Afternoon", "real_pop": True, "cost_cab": 1500, "cost_public": 300, "cost_walk": 0, "description": "Immersive digital art museum — book online in advance."},
        {"id": "t7", "name": "Meiji Shrine", "category": "nature", "tags": ["nature", "history"], "popularity": 80, "time_spent_hr": 2, "best_time": "Morning", "real_pop": False, "cost_cab": 1000, "cost_public": 200, "cost_walk": 0, "description": "Forested shrine — escape the Shibuya rush."},
    ],
    "paris": [
        {"id": "p1", "name": "Eiffel Tower (Champ de Mars)", "category": "history", "tags": ["history"], "popularity": 98, "time_spent_hr": 2, "best_time": "Sunset", "real_pop": True, "cost_cab": 1500, "cost_public": 200, "cost_walk": 0, "description": "View from the lawn at sunset is better than the climb."},
        {"id": "p2", "name": "Louvre Museum", "category": "history", "tags": ["history"], "popularity": 95, "time_spent_hr": 4, "best_time": "Morning", "real_pop": True, "cost_cab": 1300, "cost_public": 200, "cost_walk": 0, "description": "Book skip-the-line tickets — head to Mona Lisa first."},
        {"id": "p3", "name": "Montmartre & Sacré-Cœur", "category": "history", "tags": ["history", "food"], "popularity": 88, "time_spent_hr": 3, "best_time": "Afternoon", "real_pop": True, "cost_cab": 1400, "cost_public": 200, "cost_walk": 0, "description": "Artist's hilltop quarter with the white-domed basilica."},
        {"id": "p4", "name": "Le Marais Cafés", "category": "food", "tags": ["food", "shopping"], "popularity": 85, "time_spent_hr": 2, "best_time": "Afternoon", "real_pop": True, "cost_cab": 1000, "cost_public": 200, "cost_walk": 0, "description": "Trendy historic district — falafel at L'As du Fallafel."},
        {"id": "p5", "name": "Seine River Cruise", "category": "chill", "tags": ["chill"], "popularity": 80, "time_spent_hr": 1, "best_time": "Evening", "real_pop": False, "cost_cab": 1200, "cost_public": 200, "cost_walk": 0, "description": "1-hour boat ride past all the icons — go at dusk."},
        {"id": "p6", "name": "Père Lachaise Cemetery", "category": "history", "tags": ["history"], "popularity": 72, "time_spent_hr": 2, "best_time": "Morning", "real_pop": False, "cost_cab": 1100, "cost_public": 200, "cost_walk": 0, "description": "Jim Morrison, Oscar Wilde and Édith Piaf all rest here."},
    ],
    "bali": [
        {"id": "b1", "name": "Tegallalang Rice Terraces", "category": "nature", "tags": ["nature"], "popularity": 92, "time_spent_hr": 2, "best_time": "Morning", "real_pop": True, "cost_cab": 700, "cost_public": 150, "cost_walk": 0, "description": "Iconic stepped paddies near Ubud."},
        {"id": "b2", "name": "Uluwatu Temple", "category": "history", "tags": ["history", "nature"], "popularity": 90, "time_spent_hr": 2, "best_time": "Sunset", "real_pop": True, "cost_cab": 1200, "cost_public": 250, "cost_walk": 0, "description": "Clifftop temple with Kecak fire dance at sunset."},
        {"id": "b3", "name": "Kuta Beach", "category": "beach", "tags": ["beach", "nightlife"], "popularity": 85, "time_spent_hr": 3, "best_time": "Afternoon", "real_pop": True, "cost_cab": 800, "cost_public": 180, "cost_walk": 0, "description": "Surfer's beach with party shacks."},
        {"id": "b4", "name": "Ubud Monkey Forest", "category": "nature", "tags": ["nature"], "popularity": 80, "time_spent_hr": 2, "best_time": "Morning", "real_pop": True, "cost_cab": 500, "cost_public": 120, "cost_walk": 0, "description": "Sacred sanctuary with 700+ macaques — guard your snacks."},
        {"id": "b5", "name": "Mt. Batur Sunrise Trek", "category": "adventure", "tags": ["adventure", "nature"], "popularity": 95, "time_spent_hr": 6, "best_time": "Morning", "real_pop": True, "cost_cab": 2500, "cost_public": 500, "cost_walk": 0, "description": "2am start, summit by sunrise — life-changing view."},
        {"id": "b6", "name": "Seminyak Beach Clubs", "category": "nightlife", "tags": ["nightlife", "beach"], "popularity": 88, "time_spent_hr": 4, "best_time": "Evening", "real_pop": True, "cost_cab": 900, "cost_public": 200, "cost_walk": 0, "description": "Potato Head, La Brisa — sunset cocktails on the sand."},
    ],
}


EMERGENCY_INFO = {
    "in": {"police": "112", "ambulance": "108", "women": "1091", "tourist": "1363"},
    "default": {"police": "112", "ambulance": "112", "tourist": "—"},
}
