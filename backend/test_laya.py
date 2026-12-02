
import thx01

print("Loading Laya Indic...")
agent = thx01.load("LatentAILabs/laya-indic")

complaint = (
    "There is a major water pipeline leakage near "
    "Jayanagar 4th Block, Bengaluru. Water has been "
    "flowing onto the road for two days."
)

schema = {
    "domain": {
        "type": "choice",
        "instructions": (
            "Classify this Bengaluru civic complaint "
            "into the most appropriate primary domain."
        ),
        "criteria": {
            "Core Infrastructure & Public Works":
                "Water supply, pipelines, roads, streetlights and public infrastructure.",
            "Emergency, Safety & Accountability":
                "Immediate public safety risks, hazards and civic accountability.",
            "Sanitation, Environment & Parks":
                "Waste management, sewage, drainage, pollution and parks.",
            "Social Infrastructure & Public Health":
                "Public health, hospitals and community facilities.",
            "Transportation & Traffic":
                "Traffic management, public transport and road congestion.",
            "Urban Planning & Real Estate":
                "Land use, building violations, zoning and encroachment."
        }
    }
}

print("\nRunning classification...")
result = agent.system_one(complaint, schema)

print("\nComplaint:")
print(complaint)

print("\nLaya output:")
print(result)
